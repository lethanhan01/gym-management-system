import { AlertCircle, ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/actions'
import { Card } from '@/components/ui/data-display'
import { Text } from '@/components/ui/typography'

interface SubscriptionEmptyStateProps {
  error: string | null
  onNavigateSetup: () => void
  emptyStateText: string
  actionText: string
}

export function SubscriptionEmptyState({
  error,
  onNavigateSetup,
  emptyStateText,
  actionText,
}: Readonly<SubscriptionEmptyStateProps>) {
  if (error) {
    return (
      <Card variant="compact" className="flex flex-col items-center justify-center py-16 gap-4 text-center">
        <AlertCircle size={40} className="text-status-danger-fg" />
        <Text size="sm" tone="muted">{error}</Text>
        <Button onClick={onNavigateSetup} variant="primary">
          {actionText}
        </Button>
      </Card>
    )
  }
  return (
    <Card variant="compact" className="flex flex-col items-center justify-center text-center py-16 gap-4">
      <ShoppingBag size={48} className="text-fg-secondary" />
      <Text size="sm" tone="muted">{emptyStateText}</Text>
      <Button onClick={onNavigateSetup} variant="primary">
        {actionText}
      </Button>
    </Card>
  )
}
