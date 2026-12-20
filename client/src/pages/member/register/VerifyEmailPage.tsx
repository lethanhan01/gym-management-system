import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Mail } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Form } from '@/components/ui/forms'
import { Box, Flex, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { AuthShell, BtnPrimary, ErrorMsg } from "@/pages/auth/_authui";
import { OtpInput, OTP_LENGTH, ResendOtpButton } from "@/pages/auth/OtpInput";
import { authService } from "@/services/auth.service";

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { email?: string } | null;
  const email = state?.email ?? "";
  const { t } = useTranslation("auth");
  const [digits, setDigits] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const otp = digits.join("");
  const isFull = otp.length === OTP_LENGTH;

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!isFull) return;
    setError(""); setLoading(true);
    try {
      await authService.verifyEmail(email, otp);
      navigate(`/login?email=${encodeURIComponent(email)}`, { replace: true });
    } catch (err) {
      const status = (err as { response?: { status?: number } }).response?.status;
      if (status === 410) {
        setError(t("verifyEmail.otpExpired"));
      } else if (status === 404) {
        setError(t("verifyEmail.emailNotFound"));
      } else if (status === 429) {
        setError(t("verifyEmail.tooManyAttempts"));
      } else {
        setError(t("verifyEmail.invalidOtp"));
      }
      setDigits(Array(OTP_LENGTH).fill(""));
    } finally { setLoading(false); }
  }
  async function handleResend() { try { await authService.resendVerification(email); } catch { /* Preserve the existing quiet resend behaviour. */ } }

  return (
    <AuthShell backTo="/member/register" backLabel={t("verifyEmail.backLabel")}>
      <Form onSubmit={handleSubmit} noValidate aria-label={t("verifyEmail.title", "Xác thực email")} className="flex flex-col gap-6">
        <VStack align="center" gap={3} className="text-center">
          <Flex align="center" justify="center" className="w-14 h-14 rounded-2xl bg-action-accent-soft border border-line-accent-subtle">
            <Mail size={24} className="text-action-accent" strokeWidth={1.5} />
          </Flex>
          <Box>
            <Heading as="h1" size="lg" className="text-xl md:text-2xl leading-tight mb-1.5">
              {t("verifyEmail.title")}
            </Heading>
            <Text as="p" size="sm" tone="muted" className="leading-relaxed">
              {t("verifyEmail.subtitle")}
            </Text>
            {email ? (
              <Text as="p" size="sm" weight="semibold" tone="accent" className="mt-0.5">
                {email}
              </Text>
            ) : null}
          </Box>
        </VStack>
        <OtpInput value={digits} onChange={setDigits} />
        {error ? <ErrorMsg message={error} /> : null}
        <BtnPrimary type="submit" disabled={!isFull || loading}>{loading ? t("verifyEmail.submitting") : t("verifyEmail.submit")}</BtnPrimary>
        <HStack justify="center" gap={1} className="gap-1.5">
          <Text as="span" size="xs" tone="dim">{t("verifyEmail.noCode")} </Text>
          <ResendOtpButton onResend={handleResend} />
        </HStack>
      </Form>
    </AuthShell>
  );
}
