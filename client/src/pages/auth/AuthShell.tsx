import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft } from 'lucide-react'
import { Card, Image } from '@/components/ui/data-display'
import { Box, Flex } from '@/components/ui/layout'
import { Text } from '@/components/ui/typography'

import { cn } from '@/utils/cn'
import gym from '@/assets/gym-bg-optimized.jpg'
import roGymLogo from '@/assets/rogym_logo.svg'

/* ── Full-page auth shell (background + logo + glass card) ── */
export function AuthShell({
  children,
  maxWidth = 400,
  backTo = '/',
  backLabel,
}: Readonly<{
  children: React.ReactNode
  maxWidth?: number
  backTo?: string
  backLabel?: string
}>) {
  const { t } = useTranslation('auth')
  const label = backLabel ?? t('login.backHome')
  return (
    <Flex
      as="main"
      direction="column"
      align="center"
      className="min-h-screen w-full justify-start sm:justify-center relative overflow-hidden bg-surface-base"
    >
      <Box aria-hidden="true" className="absolute inset-0">
        <Image
          src={gym}
          alt=""
          fit="cover"
          className="w-full h-full object-center blur-[10px] brightness-[0.28] saturate-[0.55] scale-[1.06]"
          containerClassName="absolute inset-0"
        />
        <Box className="absolute inset-0 bg-[radial-gradient(ellipse_70%_70%_at_50%_50%,var(--color-action-primary-soft),transparent_70%)]" />
        <Box className="absolute inset-0 bg-surface-base/50" />
      </Box>

      <Link
        to={backTo}
        className="absolute top-6 left-6 z-20 flex items-center gap-1.5 text-xs font-medium text-fg-secondary hover:text-fg-primary no-underline transition-colors"
      >
        <ArrowLeft size={14} strokeWidth={2} className="shrink-0" />
        <Text size="xs" weight="medium" className="text-inherit">{label}</Text>
      </Link>

      {/* pt-20 trên mobile để tránh overlap với back button absolute; sm+ căn giữa bình thường */}
      <Box
        className={cn(
          'relative z-10 w-full px-4 sm:px-0 pt-20 sm:pt-0 pb-8 sm:pb-0',
          maxWidth > 400 ? 'max-w-[480px]' : 'max-w-[400px]'
        )}
      >
        <Flex as="header" align="center" justify="center" className="gap-3.5 mb-8">
          <Image src={roGymLogo} alt="ROGYM" fit="contain" className="w-16 h-16 drop-shadow-lg" containerClassName="w-16 h-16 shrink-0" />
          <Text className="font-heading text-3xl font-black text-fg-primary tracking-[0.15em] drop-shadow-[0_2px_16px_var(--color-action-primary-soft-border)]">ROGYM</Text>
        </Flex>

        {/* Responsive padding trên mobile và sm+ để tránh form bị chật trên màn hình nhỏ */}
        <Card as="section" padding="none" className="rounded-2xl p-5 sm:p-8 backdrop-blur-[28px] bg-surface-card/85 border border-line-subtle shadow-glass">{children}</Card>
      </Box>
    </Flex>
  )
}
