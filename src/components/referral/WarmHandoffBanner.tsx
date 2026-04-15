import { Avatar } from '@/components/ui/Avatar'
import type { Practitioner } from '@/types'

interface Props {
  practitioner: Practitioner
  message: string
  compact?: boolean
}

export function WarmHandoffBanner({ practitioner, message, compact = false }: Props) {
  if (compact) {
    return (
      <div className="flex items-center gap-3 bg-primary-50 border border-primary-100 rounded-xl px-4 py-3">
        <Avatar name={practitioner.name} src={practitioner.avatar} size="sm" />
        <p className="text-sm text-primary-700">
          Referred by <span className="font-semibold">{practitioner.name}</span>
        </p>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-primary-50 via-blue-50 to-white border border-primary-100 rounded-2xl p-6">
      <div className="flex items-start gap-4">
        <Avatar name={practitioner.name} src={practitioner.avatar} size="xl" />
        <div className="flex-1 min-w-0">
          <p className="text-sm text-primary-500 font-medium mb-1">
            Your practitioner arranged this for you
          </p>
          <h2 className="text-xl font-bold text-slate-800 mb-1">
            {practitioner.name}
          </h2>
          <p className="text-sm text-slate-500 mb-3">
            {practitioner.title} · {practitioner.clinic}
          </p>
        </div>
      </div>
      {message && (
        <div className="mt-4 bg-white/70 rounded-xl p-4 border border-primary-50">
          <p className="text-base text-slate-700 leading-relaxed italic">
            &ldquo;{message}&rdquo;
          </p>
        </div>
      )}
    </div>
  )
}
