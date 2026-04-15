import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useReferral } from '@/context/ReferralContext'
import { Card } from '@/components/ui/Card'
import { StatusBadge, UrgencyBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { StatusTimeline } from '@/components/referral/StatusTimeline'
import { QualityScoreRing } from '@/components/referral/QualityScoreRing'
import { calculateQualityScore } from '@/lib/qualityScore'
import { ArrowLeft, User, FileText, MessageSquare, Calendar, CalendarPlus, CheckCircle2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'

export default function ReferDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [followUpSent, setFollowUpSent] = useState(false)
  const { getReferral, getPractitioner, getPatient } = useReferral()

  const referral = id ? getReferral(id) : undefined
  const receivingPrac = referral ? getPractitioner(referral.receivingPractitionerId) : undefined
  const patient = referral ? getPatient(referral.patientId) : undefined

  if (!referral || !receivingPrac || !patient) {
    return (
      <div className="practitioner-container min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500">Referral not found.</p>
      </div>
    )
  }

  const ctx = referral.clinicalContext
  const qualityScore = calculateQualityScore({
    diagnosis: ctx.primaryDiagnosis, history: ctx.relevantHistory,
    treatment: ctx.currentTreatment, goals: ctx.goals,
    requests: ctx.specificRequests, patientMessage: referral.patientMessage,
  })

  return (
    <div className="practitioner-container min-h-screen bg-slate-50">
      {/* Header */}
      <button
        onClick={() => navigate('/refer')}
        className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </button>

      <div className="flex items-center gap-3 mb-6">
        <Avatar name={patient.name} src={patient.avatar} size="lg" />
        <div>
          <h1 className="text-xl font-bold text-slate-800">{patient.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <StatusBadge status={referral.status} />
            <UrgencyBadge urgency={ctx.urgency} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column — Timeline */}
        <div className="lg:col-span-1">
          <Card>
            <h3 className="font-semibold text-slate-800 mb-4">Referral Progress</h3>
            <StatusTimeline currentStatus={referral.status} updatedAt={referral.updatedAt} />
          </Card>

          {/* Booking info */}
          {referral.bookedSlot && (
            <Card className="mt-4">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-primary-500" />
                <h3 className="font-semibold text-slate-800">Appointment</h3>
              </div>
              <p className="text-sm font-semibold text-slate-700">
                {format(parseISO(referral.bookedSlot.date), 'EEEE, MMMM d')}
              </p>
              <p className="text-sm text-primary-600">{referral.bookedSlot.time}</p>
              <p className="text-xs text-slate-400 mt-1">{receivingPrac.clinic}</p>
            </Card>
          )}

          {/* Quality Score Card */}
          <Card className="mt-4">
            <div className="flex items-center gap-4">
              <QualityScoreRing score={qualityScore.total} size="md" showLabel />
              <div className="text-xs text-slate-500">
                <p className="font-medium text-slate-700 mb-1">Referral Quality</p>
                {qualityScore.breakdown.map(f => (
                  <span key={f.field} className="mr-2">{f.label}: {f.earned}/{f.maxPoints}</span>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* Right column — Details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Receiving practitioner */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-3">Referred To</h3>
            <div className="flex items-center gap-3">
              <Avatar name={receivingPrac.name} src={receivingPrac.avatar} />
              <div>
                <p className="font-semibold text-slate-800">{receivingPrac.name}</p>
                <p className="text-sm text-slate-500">{receivingPrac.title} · {receivingPrac.clinic}</p>
              </div>
            </div>
          </Card>

          {/* Clinical context */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-4 h-4 text-slate-400" />
              <h3 className="font-semibold text-slate-800">Clinical Context Sent</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'Diagnosis', value: ctx.primaryDiagnosis },
                { label: 'History', value: ctx.relevantHistory },
                { label: 'Current Treatment', value: ctx.currentTreatment },
                { label: 'Goals', value: ctx.goals },
                { label: 'Specific Requests', value: ctx.specificRequests },
              ].filter(s => s.value).map((section) => (
                <div key={section.label}>
                  <p className="text-xs font-semibold text-slate-400 uppercase">{section.label}</p>
                  <p className="text-sm text-slate-700 mt-0.5">{section.value}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Patient message sent */}
          <Card variant="warm">
            <div className="flex items-center gap-2 mb-2">
              <User className="w-4 h-4 text-primary-500" />
              <h3 className="font-semibold text-slate-800">Message Sent to Patient</h3>
            </div>
            <p className="text-sm text-slate-600 italic whitespace-pre-line">
              "{referral.patientMessage}"
            </p>
          </Card>

          {/* Feedback from receiving practitioner — show if either message or notes exist */}
          {(referral.feedbackToReferrer || referral.receivingNotes) && (
            <Card className="border-purple-200 bg-purple-50">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-purple-500" />
                <h3 className="font-semibold text-purple-800">Feedback from {receivingPrac.name}</h3>
              </div>
              {referral.outcomeStatus && (
                <p className="text-xs font-semibold text-purple-600 uppercase mb-2">
                  Outcome: {referral.outcomeStatus}
                </p>
              )}
              {referral.receivingNotes && (
                <div className="mb-2">
                  <p className="text-xs font-medium text-purple-500 mb-0.5">Visit Notes</p>
                  <p className="text-sm text-purple-700 whitespace-pre-line">{referral.receivingNotes}</p>
                </div>
              )}
              {referral.feedbackToReferrer && (
                <div>
                  <p className="text-xs font-medium text-purple-500 mb-0.5">Message</p>
                  <p className="text-sm text-purple-700 whitespace-pre-line">{referral.feedbackToReferrer}</p>
                </div>
              )}
            </Card>
          )}

          {/* Follow-up button — Return Loop (A2) — triggers on any feedback */}
          {(referral.feedbackToReferrer || referral.receivingNotes) && (
            <div>
              {followUpSent ? (
                <div className="flex items-center gap-2 bg-success-50 border border-success-200 rounded-xl p-4">
                  <CheckCircle2 className="w-5 h-5 text-success-600" />
                  <div>
                    <p className="text-sm font-semibold text-success-700">Follow-up reminder sent</p>
                    <p className="text-xs text-success-600">{patient.name} has been notified to schedule their next session with you.</p>
                  </div>
                </div>
              ) : (
                <Button variant="outline" onClick={() => setFollowUpSent(true)} className="w-full">
                  <CalendarPlus className="w-4 h-4 mr-2" /> Suggest Follow-Up Appointment with {patient.name}
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
