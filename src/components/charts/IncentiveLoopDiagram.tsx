import { RefreshCw } from 'lucide-react'

interface Loop {
  title: string
  color: string
  bgColor: string
  borderColor: string
  connectorColor: string
  iconColor: string
  steps: string[]
  summary: string
}

const loops: Loop[] = [
  {
    title: 'Quality Score Loop',
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-200',
    connectorColor: 'bg-blue-200',
    iconColor: 'text-blue-400',
    steps: [
      'Fill detailed referral',
      'Higher quality score',
      'Higher booking rate (hypothesis)',
      'Doctor sees results',
      'Writes even better referrals',
    ],
    summary: 'Hypothesis: real-time scoring makes detail feel worthwhile. Based on gamification research (Deterding 2011) applied to clinical workflows.',
  },
  {
    title: 'Feedback Loop',
    color: 'text-purple-700',
    bgColor: 'bg-purple-50',
    borderColor: 'border-purple-200',
    connectorColor: 'bg-purple-200',
    iconColor: 'text-purple-400',
    steps: [
      'Referring doctor sees outcomes',
      'Sends more referrals',
      'Receiving doctor gets more business',
      'Writes more feedback',
    ],
    summary: 'Hypothesis: making feedback correlate with discoverability creates a business incentive, not just a moral one. Needs A/B validation.',
  },
  {
    title: 'Return Loop',
    color: 'text-green-700',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-200',
    connectorColor: 'bg-green-200',
    iconColor: 'text-green-400',
    steps: [
      'Doctor not afraid to refer',
      'Refers more patients',
      'Patient gets better care',
      'Patient returns to original doctor',
    ],
    summary: 'Hypothesis: explicit "shared patient" messaging at every touchpoint reduces referral hesitation. Addresses the self-reported #1 barrier (brief: 19% share vs 71% receive).',
  },
]

export function IncentiveLoopDiagram() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {loops.map((loop) => (
        <div key={loop.title} className={`rounded-2xl border-2 ${loop.borderColor} ${loop.bgColor} p-5`}>
          <div className="flex items-center gap-2 mb-4">
            <RefreshCw className={`w-5 h-5 ${loop.iconColor}`} />
            <h3 className={`font-bold ${loop.color}`}>{loop.title}</h3>
          </div>

          {/* Circular steps */}
          <div className="space-y-0 mb-4">
            {loop.steps.map((step, i) => (
              <div key={step} className="flex items-start gap-2">
                <div className="flex flex-col items-center">
                  <div className={`w-6 h-6 rounded-full border-2 ${loop.borderColor} flex items-center justify-center text-xs font-bold ${loop.color} bg-white flex-shrink-0`}>
                    {i + 1}
                  </div>
                  {i < loop.steps.length - 1 && (
                    <div className={`w-0.5 h-4 ${loop.connectorColor}`} />
                  )}
                  {i === loop.steps.length - 1 && (
                    <svg className={`w-4 h-4 mt-0.5 ${loop.iconColor}`} viewBox="0 0 16 16" fill="currentColor">
                      <path d="M8 1a7 7 0 100 14 7 7 0 000-14zM4 8l3 3 5-5-1-1-4 4-2-2-1 1z" />
                    </svg>
                  )}
                </div>
                <p className="text-sm text-slate-700 pt-0.5">{step}</p>
              </div>
            ))}
          </div>

          {/* Summary */}
          <p className="text-xs text-slate-500 italic leading-relaxed border-t border-slate-200 pt-3">
            {loop.summary}
          </p>
        </div>
      ))}
    </div>
  )
}
