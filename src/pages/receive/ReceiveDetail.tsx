import { useParams, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useReferral } from '@/context/ReferralContext'
import { Card } from '@/components/ui/Card'
import { StatusBadge, UrgencyBadge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { ArrowLeft, User, Users, FileText, Lock, Calendar, CheckCircle2, MessageSquare, Send } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { cn } from '@/lib/utils'
import type { Referral } from '@/types'

const DEMO_RECEIVING_PRAC_ID = 'prac-james'

export default function ReceiveDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { getReferral, getPractitioner, getPatient, updateStatus, addFeedback } = useReferral()

  const referral = id ? getReferral(id) : undefined
  const referringPrac = referral ? getPractitioner(referral.referringPractitionerId) : undefined
  const patient = referral ? getPatient(referral.patientId) : undefined

  const [showFeedbackForm, setShowFeedbackForm] = useState(false)
  const [feedbackNotes, setFeedbackNotes] = useState('')
  const [outcome, setOutcome] = useState<Referral['outcomeStatus']>('seen')
  const [feedbackMsg, setFeedbackMsg] = useState('')

  if (!referral || !referringPrac || !patient || referral.receivingPractitionerId !== DEMO_RECEIVING_PRAC_ID) {
    return (
      <div className="practitioner-container min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-500">Referral not found.</p>
      </div>
    )
  }

  const ctx = referral.clinicalContext

  function handleMarkSeen() {
    updateStatus(referral!.id, 'completed')
  }

  function handleSendFeedback() {
    if (!referral) return
    // Require at least a feedback message or visit notes
    if (!feedbackMsg.trim() && !feedbackNotes.trim()) return
    addFeedback(referral.id, feedbackNotes, outcome, feedbackMsg)
    setShowFeedbackForm(false)
  }

  return (
    <div className="practitioner-container min-h-screen bg-slate-50">
      {/* Header */}
      <button
        onClick={() => navigate('/receive')}
        className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Inbox
      </button>

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Avatar name={patient.name} src={patient.avatar} size="lg" />
          <div>
            <h1 className="text-xl font-bold text-slate-800">{patient.name}</h1>
            <div className="flex items-center gap-2 mt-1">
              <StatusBadge status={referral.status} />
              <UrgencyBadge urgency={ctx.urgency} />
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {referral.status === 'completed' && !referral.feedbackToReferrer && (
            <Button onClick={() => setShowFeedbackForm(true)}>
              <MessageSquare className="w-4 h-4 mr-2" /> Send Feedback
            </Button>
          )}
          {['booked', 'confirmed'].includes(referral.status) && (
            <Button variant="success" onClick={handleMarkSeen}>
              <CheckCircle2 className="w-4 h-4 mr-2" /> Mark as Seen
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-4">
          {/* Patient info */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <User className="w-4 h-4 text-slate-400" />
              <h3 className="font-semibold text-slate-800">Patient</h3>
            </div>
            <div className="space-y-2 text-sm">
              <p className="text-slate-700"><strong>DOB:</strong> {patient.dateOfBirth}</p>
              <p className="text-slate-700"><strong>Phone:</strong> {patient.phone}</p>
              <div>
                <p className="text-slate-500 font-medium">Conditions:</p>
                <ul className="list-disc list-inside text-slate-600 mt-1">
                  {patient.existingConditions.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>

          {/* Referring practitioner */}
          <Card>
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Referred By</h3>
            <div className="flex items-center gap-3">
              <Avatar name={referringPrac.name} src={referringPrac.avatar} />
              <div>
                <p className="font-semibold text-slate-800">{referringPrac.name}</p>
                <p className="text-sm text-slate-500">{referringPrac.title}</p>
                <p className="text-xs text-slate-400">{referringPrac.clinic}</p>
              </div>
            </div>
            {/* Shared patient messaging (A2) */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-primary-400" />
              <p className="text-xs text-primary-600 font-medium">
                Shared patient — continues care with {referringPrac.name}
              </p>
            </div>
          </Card>

          {/* Appointment */}
          {referral.bookedSlot && (
            <Card>
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-4 h-4 text-primary-500" />
                <h3 className="font-semibold text-slate-800">Appointment</h3>
              </div>
              <p className="text-sm font-semibold text-slate-700">
                {format(parseISO(referral.bookedSlot.date), 'EEEE, MMMM d, yyyy')}
              </p>
              <p className="text-sm text-primary-600 font-semibold">{referral.bookedSlot.time}</p>
            </Card>
          )}
        </div>

        {/* Right column — Clinical context (the key value) */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary-500" />
              <h3 className="text-lg font-bold text-slate-800">Clinical Context</h3>
            </div>
            <div className="space-y-4">
              {[
                { label: 'Primary Diagnosis', value: ctx.primaryDiagnosis },
                { label: 'Relevant History', value: ctx.relevantHistory },
                { label: 'Current Treatment', value: ctx.currentTreatment },
                { label: 'Goals', value: ctx.goals },
                { label: 'Specific Requests', value: ctx.specificRequests },
              ].filter(s => s.value).map((section) => (
                <div key={section.label} className="bg-slate-50 rounded-lg p-3">
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">
                    {section.label}
                  </p>
                  <p className="text-sm text-slate-700 leading-relaxed">{section.value}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Private practitioner note */}
          {referral.practitionerNote && (
            <Card className="border-amber-200 bg-amber-50/50">
              <div className="flex items-center gap-2 mb-2">
                <Lock className="w-4 h-4 text-amber-500" />
                <h3 className="font-semibold text-amber-800">Private Note from {referringPrac.name}</h3>
              </div>
              <p className="text-sm text-amber-700 leading-relaxed">{referral.practitionerNote}</p>
            </Card>
          )}

          {/* Existing feedback — show if either message or notes exist */}
          {(referral.feedbackToReferrer || referral.receivingNotes) && (
            <Card className="border-purple-200 bg-purple-50">
              <div className="flex items-center gap-2 mb-2">
                <MessageSquare className="w-4 h-4 text-purple-500" />
                <h3 className="font-semibold text-purple-800">Your Feedback (Sent)</h3>
              </div>
              {referral.outcomeStatus && (
                <p className="text-xs font-semibold text-purple-600 uppercase mb-1">
                  Outcome: {referral.outcomeStatus}
                </p>
              )}
              {referral.receivingNotes && (
                <div className="mb-2">
                  <p className="text-xs font-medium text-purple-500 mb-0.5">Visit Notes</p>
                  <p className="text-sm text-purple-700">{referral.receivingNotes}</p>
                </div>
              )}
              {referral.feedbackToReferrer && (
                <div>
                  <p className="text-xs font-medium text-purple-500 mb-0.5">Message to Referrer</p>
                  <p className="text-sm text-purple-700">{referral.feedbackToReferrer}</p>
                </div>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Feedback form modal */}
      {showFeedbackForm && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Send feedback"
          onKeyDown={(e) => e.key === 'Escape' && setShowFeedbackForm(false)}
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
        >
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">Send Feedback to {referringPrac.name}</h2>
              <p className="text-sm text-slate-500">This closes the referral loop</p>
            </div>
            <div className="p-6 space-y-4">
              {/* Outcome */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Outcome</label>
                <div className="flex flex-wrap gap-2">
                  {(['seen', 'ongoing', 'discharged', 're-referred'] as const).map((o) => (
                    <button
                      key={o}
                      onClick={() => setOutcome(o)}
                      aria-pressed={outcome === o}
                      className={cn(
                        'px-3 py-1.5 rounded-lg border text-sm font-medium capitalize transition-all cursor-pointer',
                        outcome === o
                          ? 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      )}
                    >
                      {o.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Visit notes */}
              <div>
                <label htmlFor="fb-notes" className="block text-sm font-medium text-slate-700 mb-1">Visit Notes</label>
                <textarea
                  id="fb-notes"
                  value={feedbackNotes}
                  onChange={(e) => setFeedbackNotes(e.target.value)}
                  rows={3}
                  placeholder="Brief summary of findings and treatment..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm resize-none"
                />
              </div>

              {/* Message to referring practitioner */}
              <div>
                <label htmlFor="fb-msg" className="block text-sm font-medium text-slate-700 mb-1">
                  Message to {referringPrac.name}
                </label>
                <textarea
                  id="fb-msg"
                  value={feedbackMsg}
                  onChange={(e) => setFeedbackMsg(e.target.value)}
                  rows={3}
                  placeholder="Anything you want the referring practitioner to know..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm resize-none"
                />
              </div>
            </div>
            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3">
              <Button variant="ghost" onClick={() => setShowFeedbackForm(false)}>
                Cancel
              </Button>
              <Button onClick={handleSendFeedback} disabled={!feedbackMsg.trim() && !feedbackNotes.trim()}>
                <Send className="w-4 h-4 mr-2" /> Send Feedback
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
