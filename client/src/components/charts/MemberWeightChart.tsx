import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useTranslation } from 'react-i18next'
import { SEMANTIC_TOKEN_COLORS } from '@/styles/token-values'

interface WeightPoint {
  date: string
  weight: number
}

export default function MemberWeightChart({ data }: Readonly<{ data: WeightPoint[] }>) {
  const { t } = useTranslation('member')
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={SEMANTIC_TOKEN_COLORS.chartGrid} />
        <XAxis
          dataKey="date"
          tick={{ fill: SEMANTIC_TOKEN_COLORS.fgSecondary, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: SEMANTIC_TOKEN_COLORS.fgSecondary, fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          domain={['auto', 'auto']}
        />
        <Tooltip
          contentStyle={{
            background: SEMANTIC_TOKEN_COLORS.surfaceElevatedAccent,
            border: `1px solid ${SEMANTIC_TOKEN_COLORS.lineAccentSubtle}`,
            borderRadius: 10,
            color: SEMANTIC_TOKEN_COLORS.fgPrimary,
            fontSize: 12,
          }}
          formatter={(value: number) => [`${value} kg`, t('progress.weightLabel')]}
        />
        <Line
          type="monotone"
          dataKey="weight"
          stroke={SEMANTIC_TOKEN_COLORS.actionPrimary}
          strokeWidth={2.5}
          dot={{ fill: SEMANTIC_TOKEN_COLORS.actionPrimary, r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
