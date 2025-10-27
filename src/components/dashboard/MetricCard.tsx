import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

const VARIANT_STYLES = {
  default: 'border-muted',
  success: 'border-green-200 bg-green-50 text-green-900',
  warning: 'border-yellow-200 bg-yellow-50 text-yellow-900',
  danger: 'border-red-200 bg-red-50 text-red-900',
} satisfies Record<string, string>

const TREND_STYLES = {
  up: 'text-green-600',
  down: 'text-red-600',
} as const

type Variant = keyof typeof VARIANT_STYLES

type TrendDirection = 'up' | 'down'

interface MetricCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  description?: string
  trendValue?: number | null
  trendDirection?: TrendDirection
  variant?: Variant
  isLoading?: boolean
}

export function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  trendValue,
  trendDirection,
  variant = 'default',
  isLoading = false,
}: MetricCardProps) {
  return (
    <Card
      className={cn(
        'relative overflow-hidden border transition-colors',
        variant !== 'default' && VARIANT_STYLES[variant]
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="rounded-full bg-muted p-2 text-muted-foreground">
          <Icon className="h-4 w-4" aria-hidden />
        </div>
      </CardHeader>
      <CardContent>
        <div className={cn('text-3xl font-semibold tracking-tight', variant !== 'default' && 'text-foreground')}>
          {isLoading ? <span className="block h-8 w-24 animate-pulse rounded bg-muted" /> : value}
        </div>
        {description && !isLoading && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        {trendValue != null && trendDirection && !isLoading && (
          <p className={cn('mt-2 text-sm font-medium', TREND_STYLES[trendDirection])}>
            {trendDirection === 'up' ? '↑' : '↓'} {Math.abs(trendValue).toFixed(1)}%
          </p>
        )}
      </CardContent>
    </Card>
  )
}
