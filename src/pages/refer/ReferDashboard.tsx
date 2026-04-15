import { Link } from 'react-router-dom'
import { useReferral } from '@/context/ReferralContext'
import { Card } from '@/components/ui/Card'
import { StatusBadge, UrgencyBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { StatusTimeline } from '@/components/referral/StatusTimeline'
import { QualityScoreRing } from '@/components/referral/QualityScoreRing'
import { calculateQualityScore } from '@/lib/qualityScore'
import { getReferringMetrics } from '@/lib/networkMetrics'
import { Plus, Activity, Calendar, MessageSquare, ArrowRight, Network } from 'lucide-react'

export default function ReferDashboard() {
  const { referrals, getPractitioner, getPatient } = useReferral()

  // Stats
  const total = referrals.length
  const booked = referrals.filter((r) => ['booked', 'confirmed', 'completed', 'feedback_sent'].includes(r.status)).length
  const bookRate = total > 0 ? Math.round((booked / total) * 100) : 0
  const awaitingFeedback = referrals.filter((r) => r.status === 'completed' && !r.feedbackToReferrer).length
  const active = referrals.filter((r) => !['completed', 'feedback_sent'].includes(r.status)).length
  const networkStats = getReferringMetrics(referrals, 'prac-sarah')

  return (
    <div className="practitioner-container min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Referrals</h1>
          <p className="text-sm text-slate-500">Track referrals and see outcomes</p>
        </div>
        <Link to="/refer/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" /> New Referral
          </Button>
        </Link>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
              <Activity className="w-5 h-5 text-primary-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{active}</p>
              <p className="text-xs text-slate-500">Active</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{bookRate}%</p>
              <p className="text-xs text-slate-500">Booked Rate</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{awaitingFeedback}</p>
              <p className="text-xs text-slate-500">Awaiting Feedback</p>
            </div>
          </div>
        </Card>
        <Card>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center">
              <Activity className="w-5 h-5 text-slate-600" />
            </div>
            <div>
              <p className="text-2xl font-bold text-slate-800">{total}</p>
              <p className="text-xs text-slate-500">Total Referrals</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Network stats (A3) */}
      <Card className="mb-6 border-primary-100 bg-gradient-to-r from-primary-50 to-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Network className="w-5 h-5 text-primary-500" />
            <div>
              <p className="text-sm font-semibold text-slate-700">Your Referral Network: {networkStats.networkSize} practitioners</p>
              <p className="text-xs text-slate-500">Your booking rate: <span className="font-bold text-green-600">{networkStats.avgBookingRate}%</span> · Network avg: {networkStats.networkAvgBookingRate}%</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-primary-600">{networkStats.totalReferrals}</p>
            <p className="text-xs text-slate-400">total referrals</p>
          </div>
        </div>
      </Card>

      {/* Referral list */}
      <div className="space-y-3">
        {referrals.map((referral) => {
          const patient = getPatient(referral.patientId)
          const receivingPrac = getPractitioner(referral.receivingPractitionerId)
          if (!patient || !receivingPrac) return null
          const score = calculateQualityScore({
            diagnosis: referral.clinicalContext.primaryDiagnosis,
            history: referral.clinicalContext.relevantHistory,
            treatment: referral.clinicalContext.currentTreatment,
            goals: referral.clinicalContext.goals,
            requests: referral.clinicalContext.specificRequests,
            patientMessage: referral.patientMessage,
          })

          return (
            <Link key={referral.id} to={`/refer/${referral.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center gap-4">
                  <Avatar name={patient.name} src={patient.avatar} size="md" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-800">{patient.name}</h3>
                      <StatusBadge status={referral.status} />
                      <UrgencyBadge urgency={referral.clinicalContext.urgency} />
                    </div>
                    <p className="text-sm text-slate-500 mt-0.5">
                      → {receivingPrac.name} · {receivingPrac.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {referral.clinicalContext.primaryDiagnosis.length > 60
                        ? `${referral.clinicalContext.primaryDiagnosis.slice(0, 60)}…`
                        : referral.clinicalContext.primaryDiagnosis}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <QualityScoreRing score={score.total} size="sm" />
                    <StatusTimeline currentStatus={referral.status} updatedAt={referral.updatedAt} compact />
                    <ArrowRight className="w-4 h-4 text-slate-300" />
                  </div>
                </div>
              </Card>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
