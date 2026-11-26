import { useState } from "react";
import { ArrowLeft, Mail, MailCheck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { authService } from "@/services/auth.service";
import { getApiError, isNetworkError } from "@/lib/api-error";
import { ButtonLink } from '@/components/ui/actions'
import { Form } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

import { AuthShell, BtnPrimary, TextLink, Field, ErrorMsg } from "./_authui";

function ForgotView({ onSent }: Readonly<{ onSent: (email: string) => void }>) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { t } = useTranslation("auth");
  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await authService.forgotPassword(email);
      onSent(email.trim().toLowerCase());
    } catch (err) {
      if (isNetworkError(err)) {
        setError(t("login.networkError"));
      } else {
        setError(getApiError(err, t("forgotPassword.emailNotFound")));
      }
    } finally {
      setLoading(false);
    }
  }
  return (
    <Form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <ButtonLink
        to="/login"
        variant="text-muted"
        className="inline-flex items-center gap-1 text-xs text-fg-muted hover:text-fg-primary transition-colors"
      >
        <ArrowLeft size={14} strokeWidth={2} />
        <Text size="xs" className="text-inherit">{t("forgotPassword.backToLogin")}</Text>
      </ButtonLink>
      <header className="text-center my-2">
        <Flex align="center" justify="center" className="w-14 h-14 rounded-2xl mx-auto mb-4 bg-action-accent-soft border border-line-accent-subtle">
          <Mail size={24} className="text-action-accent" strokeWidth={1.5} />
        </Flex>
        <h1 className="text-xl sm:text-2xl font-bold text-fg-primary mb-2">
          {t("forgotPassword.title")}
        </h1>
        <p className="text-sm text-fg-muted leading-relaxed">
          {t("forgotPassword.subtitle")}
        </p>
      </header>
      <Field
        label={t("forgotPassword.email")}
        type="email"
        placeholder={t("forgotPassword.emailPlaceholder")}
        value={email}
        onChange={setEmail}
        icon={Mail}
      />
      {error && <ErrorMsg message={error} />}
      <BtnPrimary type="submit" disabled={loading}>
        {loading ? t("forgotPassword.submitting") : t("forgotPassword.submit")}
      </BtnPrimary>
    </Form>
  );
}

function SentView({ email }: Readonly<{ email: string }>) {
  const navigate = useNavigate();
  const { t } = useTranslation("auth");
  return (
    <Flex as="section" direction="column" align="center" gap={5} className="text-center">
      <Flex align="center" justify="center" className="w-16 h-16 rounded-2xl bg-action-primary-soft border border-action-primary-soft-border">
        <MailCheck size={28} className="text-action-primary" strokeWidth={1.7} />
      </Flex>
      <header>
        <h2 className="text-xl sm:text-2xl font-bold text-fg-primary mb-2">
          {t("forgotPassword.sentTitle")}
        </h2>
        <p className="text-sm text-fg-secondary leading-relaxed">
          {t("forgotPassword.sentBody")}
        </p>
      </header>
      <BtnPrimary onClick={() => navigate("/reset-password", { state: { email } })}>
        {t("forgotPassword.enterOtp")}
      </BtnPrimary>
      <p className="text-xs text-fg-muted">
        {t("forgotPassword.backToLoginQ")}{" "}
        <TextLink to="/login">{t("forgotPassword.loginLink")}</TextLink>
      </p>
    </Flex>
  );
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState<string>();
  return (
    <AuthShell>
      {email ? <SentView email={email} /> : <ForgotView onSent={setEmail} />}
    </AuthShell>
  );
}
