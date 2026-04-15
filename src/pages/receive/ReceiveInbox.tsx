import { Link } from 'react-router-dom'
import { useReferral } from '@/context/ReferralContext'
import { Card } from '@/components/ui/Card'
import { StatusBadge, UrgencyBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { getReceivingMetrics } from '@/lib/networkMetrics'
import { Inbox, ArrowRight, Calendar, Clock, TrendingUp, MessageSquare } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import type { Referral } from '@/types'

const DEMO_RECEIVING_PRAC_ID = 'prac-james'

// Extracted outside parent to avoid remount on every render (HIGH-3)
function ReferralRow({ referral }: { referral: Referral }) {
  const { getPatient, getPractitioner } = useReferral()
  const patient = getPatient(referral.patientId)
  const referringPrac = getPractitioner(referral.referringPractitionerId)
  if (!patient || !referringPrac) return null

  const diagnosis = referral.clinicalContext.primaryDiagnosis
  return (
    <Link to={`/receive/${referral.id}`}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-center gap-4">
          <Avatar name={patient.name} src={patient.avatar} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-semibold text-slate-800">{patient.name}</h3>
              <StatusBadge status={referral.status} />
              <UrgencyBadge urgency={referral.clinicalContext.urgency} />
            </div>
            <p className="text-sm text-slate-500 mt-0.5">
              From {referringPrac.name} · {referringPrac.title}
            </p>
            <p className="text-xs text-slate-400 mt-0.5">
              {diagnosis.length > 80 ? `${diagnosis.slice(0, 80)}…` : diagnosis}
            </p>
            {referral.bookedSlot && (
              <p className="text-xs text-primary-600 font-medium mt-1 flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {format(parseISO(referral.bookedSlot.date), 'MMM d')} at {referral.bookedSlot.time}
              </p>
            )}
          </div>
          <ArrowRight className="w-4 h-4 text-slate-300 flex-shrink-0" />
        </div>
      </Card>
    </Link>
  )
}

export default function ReceiveInbox() {
  const { referrals } = useReferral()

  const incomingReferrals = referrals.filter(
    (r) => r.status !== 'draft' && r.receivingPractitionerId === DEMO_RECEIVING_PRAC_ID
  )

  const upcoming = incomingReferrals.filter((r) =>
    ['booked', 'confirmed'].includes(r.status)
  )
  const needsAction = incomingReferrals.filter((r) =>
    ['sent', 'viewed'].includes(r.status)
  )
  const past = incomingReferrals.filter((r) =>
    ['completed', 'feedback_sent'].includes(r.status)
  )
  const receivingNet = getReceivingMetrics(referrals, DEMO_RECEIVING_PRAC_ID)

  return (
    <div className="practitioner-container min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
          <Inbox className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Incoming Referrals</h1>
          <p className="text-sm text-slate-500">{incomingReferrals.length} total referrals</p>
        </div>
      </div>

      {/* Network Effect Banner (A3) */}
      <Card className="mb-6 border-purple-100 bg-gradient-to-r from-purple-50 to-white">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-slate-700">
              You received <strong>{receivingNet.referralsThisMonth} referrals</strong> from <strong>{receivingNet.uniqueReferrers} practitioners</strong>
            </p>
            {receivingNet.pendingFeedback > 0 && (
              <div className="flex items-center gap-1 mt-2">
                <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
                <p className="text-xs text-amber-600">{receivingNet.pendingFeedback} referral{receivingNet.pendingFeedback !== 1 ? 's' : ''} awaiting your feedback</p>
              </div>
            )}
          </div>
          <div className="bg-purple-100 rounded-lg px-3 py-2 text-center flex-shrink-0">
            <TrendingUp className="w-4 h-4 text-purple-500 mx-auto mb-0.5" />
            <p className="text-[10px] text-purple-600 font-semibold leading-tight">Feedback boosts<br/>discoverability</p>
          </div>
        </div>
      </Card>
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <Card>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-amber-500" />
            <div>
              <p className="text-2xl font-bold text-slate-800">{needsAction.length}</p>
              <p className="text-xs text-slate-500">Awaiting Booking</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary-500" />
            <div>
              <p className="text-2xl font-bold text-slate-800">{upcoming.length}</p>
              <p className="text-xs text-slate-500">Upcoming</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <Inbox className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-2xl font-bold text-slate-800">{past.length}</p>
              <p className="text-xs text-slate-500">Past</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Needs action */}
      {needsAction.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-amber-600 uppercase tracking-wide mb-3">
            Awaiting Patient Booking ({needsAction.length})
          </h2>
          <div className="space-y-2">
            {needsAction.map((r) => <ReferralRow key={r.id} referral={r} />)}
          </div>
        </div>
      )}

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-primary-600 uppercase tracking-wide mb-3">
            Upcoming Appointments ({upcoming.length})
          </h2>
          <div className="space-y-2">
            {upcoming.map((r) => <ReferralRow key={r.id} referral={r} />)}
          </div>
        </div>
      )}

      {/* Past */}
      {past.length > 0 && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">
            Past ({past.length})
          </h2>
          <div className="space-y-2">
            {past.map((r) => <ReferralRow key={r.id} referral={r} />)}
          </div>
        </div>
      )}
    </div>
  )
}
