import { Check, Send, Eye, Calendar, CheckCircle2, MessageSquare } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ReferralStatus } from '@/types'
import { format, isValid } from 'date-fns'

interface TimelineStep {
  status: ReferralStatus
  label: string
  icon: React.ReactNode
}

const steps: TimelineStep[] = [
  { status: 'sent', label: 'Referral Sent', icon: <Send className="w-4 h-4" /> },
  { status: 'viewed', label: 'Patient Viewed', icon: <Eye className="w-4 h-4" /> },
  { status: 'booked', label: 'Appointment Booked', icon: <Calendar className="w-4 h-4" /> },
  { status: 'confirmed', label: 'Confirmed', icon: <Check className="w-4 h-4" /> },
  { status: 'completed', label: 'Visit Completed', icon: <CheckCircle2 className="w-4 h-4" /> },
  { status: 'feedback_sent', label: 'Feedback Sent', icon: <MessageSquare className="w-4 h-4" /> },
]

const statusOrder: ReferralStatus[] = ['draft', 'sent', 'viewed', 'booked', 'confirmed', 'completed', 'feedback_sent']

function getStepState(stepStatus: ReferralStatus, currentStatus: ReferralStatus): 'done' | 'current' | 'future' {
  const stepIdx = statusOrder.indexOf(stepStatus)
  const currentIdx = statusOrder.indexOf(currentStatus)
  if (stepIdx < currentIdx) return 'done'
  if (stepIdx === currentIdx) return 'current'
  return 'future'
}

interface Props {
  currentStatus: ReferralStatus
  updatedAt: string
  compact?: boolean
}

export function StatusTimeline({ currentStatus, updatedAt, compact = false }: Props) {
  if (compact) {
    // Horizontal compact version for list items
    return (
      <div className="flex items-center gap-1">
        {steps.map((step) => {
          const state = getStepState(step.status, currentStatus)
          return (
            <div
              key={step.status}
              className={cn(
                'w-2 h-2 rounded-full',
                state === 'done' && 'bg-success-500',
                state === 'current' && 'bg-primary-500',
                state === 'future' && 'bg-slate-200',
              )}
              title={step.label}
            />
          )
        })}
      </div>
    )
  }

  // Full vertical timeline
  return (
    <div className="space-y-0">
      {steps.map((step, i) => {
        const state = getStepState(step.status, currentStatus)
        return (
          <div key={step.status} className="flex gap-3">
            {/* Connector line + circle */}
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                  state === 'done' && 'bg-success-500 text-white',
                  state === 'current' && 'bg-primary-500 text-white ring-4 ring-primary-100',
                  state === 'future' && 'bg-slate-100 text-slate-400',
                )}
              >
                {state === 'done' ? <Check className="w-4 h-4" /> : step.icon}
              </div>
              {i < steps.length - 1 && (
                <div
                  className={cn(
                    'w-0.5 h-8',
                    state === 'done' || state === 'current' ? 'bg-success-300' : 'bg-slate-200',
                  )}
                />
              )}
            </div>
            {/* Label */}
            <div className="pt-1 pb-4">
              <p
                className={cn(
                  'text-sm font-medium',
                  state === 'done' && 'text-success-700',
                  state === 'current' && 'text-primary-700 font-semibold',
                  state === 'future' && 'text-slate-400',
                )}
              >
                {step.label}
              </p>
              {state === 'current' && isValid(new Date(updatedAt)) && (
                <p className="text-xs text-slate-400 mt-0.5">
                  {format(new Date(updatedAt), 'MMM d, h:mm a')}
                </p>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
