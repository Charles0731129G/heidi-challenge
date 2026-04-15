interface Stage {
  label: string
  before: number
  after: number
}

const defaultStages: Stage[] = [
  { label: 'Referral Sent', before: 100, after: 100 },
  { label: 'Link Opened', before: 72, after: 90 },
  { label: 'Booking Started', before: 55, after: 82 },
  { label: 'Booking Completed', before: 48, after: 78 },
  { label: 'Attended Appointment', before: 42, after: 72 },
]

interface Props {
  stages?: Stage[]
}

export function FunnelChart({ stages = defaultStages }: Props) {
  return (
    <div className="space-y-3">
      {/* Header */}
      <div className="flex items-center text-xs font-semibold text-slate-400 uppercase tracking-wide">
        <span className="w-40">Stage</span>
        <span className="flex-1 text-center">Before vs After</span>
        <span className="w-16 text-right">Gain</span>
      </div>

      {stages.map((stage) => {
        const gain = stage.after - stage.before
        return (
          <div key={stage.label} className="flex items-center gap-3">
            <span className="w-40 text-sm text-slate-600 font-medium flex-shrink-0">{stage.label}</span>
            <div className="flex-1 space-y-1">
              {/* Before bar */}
              <div className="flex items-center gap-2">
                <div className="h-4 rounded-full bg-red-100 relative overflow-hidden" style={{ width: '100%' }}>
                  <div
                    className="h-full rounded-full bg-red-300 funnel-bar"
                    style={{ width: `${stage.before}%` }}
                  />
                </div>
                <span className="text-xs text-red-400 w-10 text-right font-medium">{stage.before}%</span>
              </div>
              {/* After bar */}
              <div className="flex items-center gap-2">
                <div className="h-4 rounded-full bg-green-50 relative overflow-hidden" style={{ width: '100%' }}>
                  <div
                    className="h-full rounded-full bg-green-400 funnel-bar"
                    style={{ width: `${stage.after}%` }}
                  />
                </div>
                <span className="text-xs text-green-600 w-10 text-right font-semibold">{stage.after}%</span>
              </div>
            </div>
            <span className={`w-16 text-right text-sm font-bold ${gain > 0 ? 'text-green-600' : 'text-slate-400'}`}>
              {gain > 0 ? `+${gain}%` : '—'}
            </span>
          </div>
        )
      })}

      {/* Legend */}
      <div className="flex items-center gap-6 pt-2 text-xs text-slate-400">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-red-300" />
          <span>Current system</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-full bg-green-400" />
          <span>With Pathway redesign</span>
        </div>
      </div>
    </div>
  )
}
