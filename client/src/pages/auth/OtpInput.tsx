import { ClipboardEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { TextLink } from "./_authui";

export const OTP_LENGTH = 6;
const OTP_SLOTS = ['otp-slot-1', 'otp-slot-2', 'otp-slot-3', 'otp-slot-4', 'otp-slot-5', 'otp-slot-6'] as const;
const RESEND_SECONDS = 60;

export function OtpInput({ value, onChange }: Readonly<{ value: string[]; onChange: (value: string[]) => void }>) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  function handleChange(index: number, input: string) {
    const digit = input.replace(/\D/g, "").slice(-1);
    const next = [...value]; next[index] = digit; onChange(next);
    if (digit && index < OTP_LENGTH - 1) refs.current[index + 1]?.focus();
  }
  function handleKeyDown(index: number, event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Backspace") {
      if (value[index]) { const next = [...value]; next[index] = ""; onChange(next); }
      else if (index > 0) refs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) refs.current[index - 1]?.focus();
    else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) refs.current[index + 1]?.focus();
  }
  function handlePaste(event: Readonly<ClipboardEvent<HTMLInputElement>>) {
    event.preventDefault();
    const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    const next = new Array(OTP_LENGTH).fill("");
    for (let index = 0; index < digits.length; index += 1) next[index] = digits[index];
    onChange(next); refs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
  }
  return (
    <div className="flex gap-2.5 justify-center">
      {OTP_SLOTS.map((slotKey, index) => (
        <input
          key={slotKey}
          ref={(element) => { refs.current[index] = element; }}
          aria-label={`OTP digit ${index + 1}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[index] ?? ""}
          onChange={(event) => handleChange(index, event.target.value)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.currentTarget.select()}
          className={cn(
            "h-[52px] w-11 rounded-xl border-[1.5px] bg-surface-sunken text-center text-lg font-bold text-fg-primary caret-action-accent outline-hidden transition-all duration-150 focus:border-action-accent focus:bg-action-accent-soft",
            value[index] ? "border-line-accent-subtle" : "border-line-default"
          )}
        />
      ))}
    </div>
  );
}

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
