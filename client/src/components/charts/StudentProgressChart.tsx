import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useTranslation } from 'react-i18next'
import { SEMANTIC_TOKEN_COLORS } from '@/styles/token-values'

interface ProgressPoint {
  date: string
  weight: number | null
  bmi: number | null
}

export default function StudentProgressChart({ data }: Readonly<{ data: ProgressPoint[] }>) {
  const { t } = useTranslation('trainer')
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data}>
        <CartesianGrid stroke={SEMANTIC_TOKEN_COLORS.chartGrid} />
        <XAxis dataKey="date" stroke={SEMANTIC_TOKEN_COLORS.fgMuted} fontSize={11} />
        <YAxis yAxisId="weight" stroke={SEMANTIC_TOKEN_COLORS.accent} fontSize={11} />
        <YAxis yAxisId="bmi" orientation="right" stroke={SEMANTIC_TOKEN_COLORS.fgSecondary} fontSize={11} />
        <Tooltip
          contentStyle={{
            background: SEMANTIC_TOKEN_COLORS.surfaceCard,
            border: `1px solid ${SEMANTIC_TOKEN_COLORS.lineAccentSubtle}`,
            borderRadius: 12,
            color: SEMANTIC_TOKEN_COLORS.fgPrimary,
          }}
        />
        <Legend />
        <Line
          yAxisId="weight"
          type="monotone"
          dataKey="weight"
          name={t('students.weightLabel')}
          stroke={SEMANTIC_TOKEN_COLORS.accent}
          strokeWidth={2}
          connectNulls
        />
        <Line
          yAxisId="bmi"
          type="monotone"
          dataKey="bmi"
          name="BMI"
          stroke={SEMANTIC_TOKEN_COLORS.fgSecondary}
          strokeWidth={2}
          connectNulls
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
