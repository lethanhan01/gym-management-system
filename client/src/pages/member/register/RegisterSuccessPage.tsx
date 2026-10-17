import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import gym from "@/assets/gym-bg-optimized.jpg";
import roGymLogo from "@/assets/rogym_logo.svg";
import { BtnPrimary } from "@/pages/auth/_authui";

/* ── Animated check ring ── */
function CheckIcon() {
  return (
    <div className="relative flex items-center justify-center size-22">
      <div className="absolute inset-0 rounded-full animate-ping bg-action-primary-soft" />
      <div className="absolute size-18 rounded-full bg-action-primary-soft-border/50" />
      <div className="relative flex items-center justify-center size-14 rounded-full bg-action-primary">
        <Check size={26} className="text-action-primary-fg" strokeWidth={2.2} aria-hidden="true" />
      </div>
    </div>
  );
}

export default function RegisterSuccessPage() {
  const navigate = useNavigate();
  const { t } = useTranslation("auth");

  useEffect(() => { window.scrollTo(0, 0); }, []);

  const steps = [
    t("registerSuccess.step1"),
    t("registerSuccess.step2"),
  ];

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-surface-base">
      {/* Blurred background */}
      <div className="absolute inset-0">
        <img
          src={gym}
          alt=""
          className="absolute w-full h-full object-cover object-center blur-[10px] brightness-[0.28] saturate-[0.55] scale-[1.06]"
        />
        <div className="absolute inset-0 bg-radial-[ellipse_70%_70%_at_50%_40%] from-action-primary-soft/10 to-transparent" />
        <div className="absolute inset-0 bg-surface-overlay" />
      </div>

      {/* Card */}
      <div className="relative z-10 w-full mx-4 max-w-[420px]">
        {/* Logo */}
        <div className="flex items-center justify-center gap-2.5 mb-7">
          <img src={roGymLogo} alt="ROGYM" className="w-11 h-11 object-contain" />
          <span className="font-brand text-3xl tracking-widest text-fg-primary drop-shadow-[0_2px_16px_var(--color-action-primary-soft-border)]">ROGYM</span>
        </div>

        {/* Glass card */}
        <div className="rounded-2xl p-8 flex flex-col gap-6 backdrop-blur-2xl bg-surface-card/80 border border-line-subtle shadow-2xl">
          {/* Check icon */}
          <div className="flex justify-center pt-2">
            <CheckIcon />
          </div>

          {/* Heading */}
          <div className="text-center">
            <div className="mb-2 text-xs font-bold uppercase tracking-[0.28em] text-action-accent font-body">
              {t("registerSuccess.eyebrow")}
            </div>
            <h1 className="font-heading text-2xl font-bold text-fg-primary leading-tight mb-2">
              {t("registerSuccess.title")}
            </h1>
            <p className="font-body text-sm text-fg-secondary leading-relaxed">
              {t("registerSuccess.body")}
            </p>
          </div>

          {/* Info box */}
          <div className="rounded-xl px-4 py-3.5 flex flex-col gap-2 bg-action-primary-soft border border-action-primary-soft-border">
            {steps.map((text) => (
              <div key={text} className="flex items-start gap-2.5">
                <div className="flex items-center justify-center rounded-full shrink-0 mt-0.5 size-4 bg-action-accent-soft text-action-accent">
                  <Check size={10} strokeWidth={2.4} aria-hidden="true" />
                </div>
                <span className="font-body text-xs text-fg-secondary leading-normal">
                  {text}
                </span>
              </div>
            ))}
          </div>

          {/* Primary CTA */}
          <BtnPrimary onClick={() => navigate("/member/subscription/setup")}>
            <span>{t("registerSuccess.cta")}</span>
            <ArrowRight size={15} strokeWidth={2} />
          </BtnPrimary>
        </div>
      </div>

    </div>
  );
}
