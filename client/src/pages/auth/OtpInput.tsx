import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { TextLink } from "./_authui";

export { OtpInput } from '@/components/ui/forms';

export const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

export function ResendOtpButton({ onResend }: Readonly<{ onResend: () => Promise<void> | void }>) {
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const { t } = useTranslation("auth");
  useEffect(() => {
    if (seconds <= 0) {
      return;
    }
    const id = window.setTimeout(() => setSeconds((current) => current - 1), 1000);
    return () => window.clearTimeout(id);
  }, [seconds]);
  async function handleClick() { await onResend(); setSeconds(RESEND_SECONDS); }
  if (seconds > 0) return <span className="text-xs text-fg-muted">{t("verifyEmail.resendCountdown")} <span className="font-semibold text-action-accent">{seconds}s</span></span>;
  return <TextLink onClick={() => { void handleClick(); }}>{t("verifyEmail.resendBtn")}</TextLink>;
}
