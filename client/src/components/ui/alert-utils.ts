import { cva, type VariantProps } from 'class-variance-authority'
import { type Tone, type Emphasis } from '@/lib/variants'

export type AlertTone = Tone
export type AlertEmphasis = Emphasis

export const alertVariants = cva(
  'relative flex items-start gap-3 rounded-xl border p-3.5 sm:p-4 text-sm transition-all',
  {
    variants: {
      tone: {
        success: '',
        warning: '',
        danger: '',
        info: '',
        neutral: '',
        accent: '',
      },
      emphasis: {
        solid: '',
        subtle: '',
        outline: '',
      },
    },
    defaultVariants: {
      tone: 'info',
      emphasis: 'subtle',
    },
  }
)

export type AlertVariantProps = VariantProps<typeof alertVariants>
