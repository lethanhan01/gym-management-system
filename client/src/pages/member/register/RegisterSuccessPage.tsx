import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { useTranslation } from "react-i18next";
import gym from "@/assets/gym-bg-optimized.jpg";
import roGymLogo from "@/assets/rogym_logo.svg";
import { Card, Image } from '@/components/ui/data-display'
import { Box, Container, HStack, VStack } from '@/components/ui/layout'
import { Heading, Text } from '@/components/ui/typography'
import { BtnPrimary } from "@/pages/auth/_authui";

/* ── Animated check ring ── */
function CheckIcon() {
  return (
    <Box className="relative flex items-center justify-center size-22">
      <Box className="absolute inset-0 rounded-full animate-ping bg-action-primary-soft" />
      <Box className="absolute size-18 rounded-full bg-action-primary-soft-border/50" />
      <Box className="relative flex items-center justify-center size-14 rounded-full bg-action-primary">
        <Check size={26} className="text-action-primary-fg" strokeWidth={2.2} aria-hidden="true" />
      </Box>
    </Box>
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
    <Box as="main" className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-surface-base">
      {/* Blurred background */}
      <Box className="absolute inset-0 pointer-events-none">
        <Image
          src={gym}
          alt=""
          fit="cover"
          containerClassName="absolute inset-0 w-full h-full"
          className="w-full h-full object-cover object-center blur-[10px] brightness-[0.28] saturate-[0.55] scale-[1.06]"
        />
        <Box className="absolute inset-0 bg-radial-[ellipse_70%_70%_at_50%_40%] from-action-primary-soft/10 to-transparent" />
        <Box className="absolute inset-0 bg-surface-overlay" />
      </Box>

      {/* Card */}
      <Container size="sm" className="relative z-10 w-full mx-4 max-w-md">
        {/* Logo */}
        <HStack justify="center" gap={2} className="mb-7 gap-2.5">
          <Image src={roGymLogo} alt="ROGYM" fit="contain" containerClassName="w-11 h-11" />
          <Text as="span" size="xl" weight="bold" className="text-3xl font-brand tracking-widest text-fg-primary drop-shadow-[0_2px_16px_var(--color-action-primary-soft-border)]">
            ROGYM
          </Text>
        </HStack>

        {/* Glass card */}
        <Card as="article" className="rounded-2xl p-5 sm:p-8 flex flex-col gap-6 backdrop-blur-2xl bg-surface-card/80 border border-line-subtle shadow-2xl">
          {/* Check icon */}
          <Box className="flex justify-center pt-2">
            <CheckIcon />
          </Box>

          {/* Heading */}
          <Box className="text-center">
            <Text as="p" size="xs" weight="bold" tone="accent" className="mb-2 uppercase tracking-[0.28em] font-body">
              {t("registerSuccess.eyebrow")}
            </Text>
            <Heading as="h1" size="lg" className="font-heading text-2xl font-bold text-fg-primary leading-tight mb-2">
              {t("registerSuccess.title")}
            </Heading>
            <Text size="sm" tone="muted" className="font-body leading-relaxed">
              {t("registerSuccess.body")}
            </Text>
          </Box>

          {/* Info box */}
          <VStack gap={2} className="rounded-xl px-4 py-3.5 bg-action-primary-soft border border-action-primary-soft-border">
            {steps.map((text) => (
              <HStack key={text} align="start" gap={2} className="gap-2.5">
                <Box className="flex items-center justify-center rounded-full shrink-0 mt-0.5 size-4 bg-action-accent-soft text-action-accent">
                  <Check size={10} strokeWidth={2.4} aria-hidden="true" />
                </Box>
                <Text as="span" size="xs" tone="muted" className="font-body leading-normal">
                  {text}
                </Text>
              </HStack>
            ))}
          </VStack>

          {/* Primary CTA */}
          <BtnPrimary onClick={() => navigate("/member/subscription/setup")}>
            <Text as="span" className="text-inherit">{t("registerSuccess.cta")}</Text>
            <ArrowRight size={15} strokeWidth={2} />
          </BtnPrimary>
        </Card>
      </Container>
    </Box>
  );
}

