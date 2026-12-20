import { useState } from "react";
import { Check, Lock } from "lucide-react";
import { useTranslation } from "react-i18next";
import { authService } from "@/services/auth.service";
import { getApiError, isNetworkError } from "@/lib/api-error";
import { ButtonLink } from '@/components/ui/actions'
import { Form } from '@/components/ui/forms'
import { Flex } from '@/components/ui/layout'
import { AuthShell, BtnPrimary, ErrorMsg, PasswordField, TextLink } from "./_authui";

export default function NewPasswordPage() {
  const { t } = useTranslation("auth");
  const { t: tVal } = useTranslation("validation");
  const [newPass, setNewPass] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [expired, setExpired] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (newPass !== confirm) {
      setError(tVal("password.mismatch"));
      return;
    }
    setError("");
    setLoading(true);
    try {
      await authService.resetPassword(newPass);
      setDone(true);
    } catch (err) {
      if (isNetworkError(err)) {
        setError(t("login.networkError"));
      } else {
        setError(getApiError(err, t("resetPassword.grantExpired")));
        setExpired(true);
      }
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <AuthShell>
        <Flex as="section" direction="column" align="center" gap={5} className="text-center">
          <Flex align="center" justify="center" className="w-16 h-16 rounded-2xl bg-action-primary-soft border border-action-primary-soft-border">
            <Check size={28} className="text-action-primary" strokeWidth={2.5} />
          </Flex>
          <header>
            <h2 className="text-xl sm:text-2xl font-bold text-fg-primary mb-2">
              {t("resetPassword.successTitle")}
            </h2>
            <p className="text-sm text-fg-secondary leading-relaxed">
              {t("resetPassword.successBody")}
            </p>
          </header>
          <ButtonLink to="/login" variant="primary" size="wide">
            {t("resetPassword.loginNow")}
          </ButtonLink>
        </Flex>
      </AuthShell>
    );
  }

  return (
    <AuthShell backTo="/forgot-password" backLabel={t("resetPassword.backLabel")}>
      <Form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
        <header className="text-center mb-1">
          <h1 className="text-xl sm:text-2xl font-bold text-fg-primary mb-1.5">
            {t("resetPassword.newPasswordTitle")}
          </h1>
          <p className="text-sm text-fg-muted leading-relaxed">
            {t("resetPassword.newPasswordSubtitle")}
          </p>
        </header>
        <PasswordField
          label={t("resetPassword.newPassword")}
          placeholder={t("resetPassword.newPasswordPlaceholder")}
          value={newPass}
          onChange={setNewPass}
          icon={Lock}
        />
        <PasswordField
          label={t("resetPassword.confirmPassword")}
          value={confirm}
          onChange={setConfirm}
          icon={Lock}
        />
        {error && <ErrorMsg message={error} />}
        {expired ? (
          <TextLink to="/forgot-password">{t("resetPassword.startOver")}</TextLink>
        ) : (
          <BtnPrimary type="submit" disabled={loading}>
            {loading ? t("resetPassword.submitting") : t("resetPassword.submit")}
          </BtnPrimary>
        )}
      </Form>
    </AuthShell>
  );
}
