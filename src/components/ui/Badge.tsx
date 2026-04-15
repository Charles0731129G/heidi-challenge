import { cn } from '@/lib/utils'
import type { ReferralStatus } from '@/types'

const statusConfig: Record<ReferralStatus, { label: string; className: string }> = {
  draft: { label: 'Draft', className: 'bg-slate-100 text-slate-600' },
  sent: { label: 'Sent', className: 'bg-blue-100 text-blue-700' },
  viewed: { label: 'Viewed', className: 'bg-amber-100 text-amber-700' },
  booked: { label: 'Booked', className: 'bg-green-100 text-green-700' },
  confirmed: { label: 'Confirmed', className: 'bg-green-200 text-green-800' },
  completed: { label: 'Completed', className: 'bg-slate-200 text-slate-700' },
  feedback_sent: { label: 'Feedback Sent', className: 'bg-purple-100 text-purple-700' },
}

interface BadgeProps {
  status: ReferralStatus
  className?: string
}

export function StatusBadge({ status, className }: BadgeProps) {
  const config = statusConfig[status]
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold',
        config.className,
        className
      )}
    >
      {config.label}
    </span>
  )
}

interface UrgencyBadgeProps {
  urgency: 'routine' | 'soon' | 'urgent'
  className?: string
}

export function UrgencyBadge({ urgency, className }: UrgencyBadgeProps) {
  const config = {
    routine: { label: 'Routine', className: 'bg-slate-100 text-slate-600' },
    soon: { label: 'Soon', className: 'bg-amber-100 text-amber-700' },
    urgent: { label: 'Urgent', className: 'bg-red-100 text-red-700' },
  }
  const c = config[urgency]
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold',
        c.className,
        className
      )}
    >
      {c.label}
    </span>
  )
}
