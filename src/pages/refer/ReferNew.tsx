import { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useReferral } from '@/context/ReferralContext'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Avatar } from '@/components/ui/Avatar'
import { QualityScoreRing } from '@/components/referral/QualityScoreRing'
import { calculateQualityScore } from '@/lib/qualityScore'
import { ArrowLeft, ArrowRight, Check, User, FileText, Send, Smartphone, TrendingUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Referral, Urgency } from '@/types'

const STEPS = ['Patient', 'Clinical Details', 'Practitioner', 'Message & Send']
const DEMO_REFERRING_PRAC_ID = 'prac-sarah'

function ScorePanel({ diagnosis, history, treatment, goals, requests, patientMessage }: {
  diagnosis: string; history: string; treatment: string; goals: string; requests: string; patientMessage: string
}) {
  const score = useMemo(
    () => calculateQualityScore({ diagnosis, history, treatment, goals, requests, patientMessage }),
    [diagnosis, history, treatment, goals, requests, patientMessage]
  )
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 sticky top-6">
      <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">Referral Quality</h3>
      <div className="flex justify-center mb-4">
        <QualityScoreRing score={score.total} size="lg" showLabel animated />
      </div>
      <div className="space-y-2 mb-4">
        {score.breakdown.map((f) => (
          <div key={f.field}>
            <div className="flex justify-between text-xs text-slate-500 mb-0.5">
              <span>{f.label}</span>
              <span className="font-medium">{f.earned}/{f.maxPoints}</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-400 rounded-full transition-all duration-300"
                style={{ width: `${(f.earned / f.maxPoints) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="bg-primary-50 rounded-lg p-3 text-xs text-primary-700">
        <TrendingUp className="w-3.5 h-3.5 inline mr-1" />
        <strong>Hypothesis:</strong> More detailed referrals correlate with higher booking rates.
        <br />
        <span className="text-primary-500">Target: score {'>'} 80 for optimal conversion</span>
      </div>
    </div>
  )
}

export default function ReferNew() {
  const navigate = useNavigate()
  const { patients, practitioners, createReferral } = useReferral()
  const [step, setStep] = useState(0)

  // Form state
  const [selectedPatientId, setSelectedPatientId] = useState('')
  const [diagnosis, setDiagnosis] = useState('')
  const [history, setHistory] = useState('')
  const [treatment, setTreatment] = useState('')
  const [goals, setGoals] = useState('')
  const [requests, setRequests] = useState('')
  const [urgency, setUrgency] = useState<Urgency>('routine')
  const [selectedPracId, setSelectedPracId] = useState('')
  const [patientMessage, setPatientMessage] = useState('')
  const [practitionerNote, setPractitionerNote] = useState('')
  const [showSmsPreview, setShowSmsPreview] = useState(false)

  const selectedPatient = patients.find((p) => p.id === selectedPatientId)
  const selectedPrac = practitioners.find((p) => p.id === selectedPracId)
  // Receiving practitioners (exclude Sarah — the referring one)
  const receivingPractitioners = practitioners.filter((p) => p.id !== DEMO_REFERRING_PRAC_ID)

  // MED-8: Clean up SMS preview timer on unmount
  useEffect(() => {
    if (!showSmsPreview) return
    const timer = setTimeout(() => navigate('/refer'), 3000)
    return () => clearTimeout(timer)
  }, [showSmsPreview, navigate])

  // Auto-generate patient message
  function generateMessage(patName?: string, pracName?: string, pracTitle?: string, pracClinic?: string) {
    const pName = patName || selectedPatient?.name
    const prName = pracName || selectedPrac?.name
    const prTitle = pracTitle || selectedPrac?.title
    const prClinic = pracClinic || selectedPrac?.clinic
    if (!pName || !prName || !prTitle || !prClinic) return ''
    return `Hi ${pName.split(' ')[0]}, I'm referring you to ${prName}, ${prTitle.toLowerCase()} at ${prClinic}. They're expecting you and I've shared your details so you won't need to repeat everything. You're in great hands!\n\n— Dr. Sarah Chen`
  }

  function handleSelectPractitioner(id: string) {
    setSelectedPracId(id)
    if (!patientMessage) {
      const prac = practitioners.find((p) => p.id === id)
      const pat = patients.find((p) => p.id === selectedPatientId)
      if (prac && pat) {
        setPatientMessage(generateMessage(pat.name, prac.name, prac.title, prac.clinic))
      }
    }
  }

  function handleSend() {
    if (!selectedPatientId || !selectedPracId) return
    // eslint-disable-next-line react-hooks/purity -- event handler, not render
    const ts = Date.now()
    const id = `ref-${ts}`
    const token = `ref-${ts}-${Math.random().toString(36).slice(2, 8)}` // eslint-disable-line react-hooks/purity
    const now = new Date().toISOString()
    const newReferral: Referral = {
      id,
      token,
      status: 'sent',
      createdAt: now,
      updatedAt: now,
      referringPractitionerId: DEMO_REFERRING_PRAC_ID,
      receivingPractitionerId: selectedPracId,
      patientId: selectedPatientId,
      clinicalContext: {
        primaryDiagnosis: diagnosis,
        relevantHistory: history,
        currentTreatment: treatment,
        goals,
        specificRequests: requests,
        urgency,
      },
      patientMessage: patientMessage || generateMessage(),
      practitionerNote,
    }
    createReferral(newReferral)
    setShowSmsPreview(true)
  }

  return (
    <div className="practitioner-container min-h-screen bg-slate-50">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => step > 0 ? setStep(step - 1) : navigate('/refer')} aria-label="Back" className="text-slate-400 hover:text-slate-600 cursor-pointer">
          <ArrowLeft className="w-5 h-5" aria-hidden="true" />
        </button>
        <div>
          <h1 className="text-xl font-bold text-slate-800">New Referral</h1>
          <p className="text-sm text-slate-500">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div
            key={s}
            className={cn(
              'h-1.5 flex-1 rounded-full transition-colors',
              i <= step ? 'bg-primary-500' : 'bg-slate-200'
            )}
          />
        ))}
      </div>

      {/* Step 0: Patient Selection */}
      {step === 0 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Select Patient</h2>
          <div className="space-y-2">
            {patients.map((patient) => (
              <button
                key={patient.id}
                onClick={() => setSelectedPatientId(patient.id)}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all cursor-pointer',
                  selectedPatientId === patient.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                <Avatar name={patient.name} />
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">{patient.name}</p>
                  <p className="text-sm text-slate-500">DOB: {patient.dateOfBirth} · {patient.phone}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{patient.existingConditions.join(', ')}</p>
                </div>
                {selectedPatientId === patient.id && (
                  <Check className="w-5 h-5 text-primary-500" />
                )}
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={() => setStep(1)} disabled={!selectedPatientId}>
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 1: Clinical Context + Quality Score */}
      {step === 1 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Clinical Details</h2>
          <div className="flex gap-6 flex-col lg:flex-row">
            {/* Form fields */}
            <div className="flex-1 space-y-4">
              <div>
                <label htmlFor="ref-diagnosis" className="block text-sm font-medium text-slate-700 mb-1">Primary Diagnosis *</label>
                <input
                  id="ref-diagnosis"
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder="e.g. Post left total hip replacement"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm"
                />
              </div>
              <div>
                <label htmlFor="ref-history" className="block text-sm font-medium text-slate-700 mb-1">Relevant History</label>
                <textarea
                  id="ref-history"
                  value={history}
                  onChange={(e) => setHistory(e.target.value)}
                  rows={3}
                  placeholder="Previous surgeries, conditions, relevant medical history..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm resize-none"
                />
              </div>
              <div>
                <label htmlFor="ref-treatment" className="block text-sm font-medium text-slate-700 mb-1">Current Treatment</label>
                <textarea
                  id="ref-treatment"
                  value={treatment}
                  onChange={(e) => setTreatment(e.target.value)}
                  rows={2}
                  placeholder="Current medications, therapies, exercise programs..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm resize-none"
                />
              </div>
              <div>
                <label htmlFor="ref-goals" className="block text-sm font-medium text-slate-700 mb-1">Goals for This Referral</label>
                <textarea
                  id="ref-goals"
                  value={goals}
                  onChange={(e) => setGoals(e.target.value)}
                  rows={2}
                  placeholder="What you want the receiving practitioner to address..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm resize-none"
                />
              </div>
              <div>
                <label htmlFor="ref-requests" className="block text-sm font-medium text-slate-700 mb-1">Specific Requests</label>
                <textarea
                  id="ref-requests"
                  value={requests}
                  onChange={(e) => setRequests(e.target.value)}
                  rows={2}
                  placeholder="Anything specific to consider..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Urgency</label>
                <div className="flex gap-2">
                  {(['routine', 'soon', 'urgent'] as Urgency[]).map((u) => (
                    <button
                      key={u}
                      onClick={() => setUrgency(u)}
                      aria-pressed={urgency === u}
                      className={cn(
                        'px-4 py-2 rounded-lg border-2 text-sm font-medium capitalize transition-all cursor-pointer',
                        urgency === u
                          ? u === 'urgent' ? 'border-red-500 bg-red-50 text-red-700'
                            : u === 'soon' ? 'border-amber-500 bg-amber-50 text-amber-700'
                            : 'border-primary-500 bg-primary-50 text-primary-700'
                          : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                      )}
                    >
                      {u}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Quality Score Panel */}
            <div className="lg:w-64 flex-shrink-0">
              <ScorePanel diagnosis={diagnosis} history={history} treatment={treatment} goals={goals} requests={requests} patientMessage={patientMessage} />
            </div>
          </div>
          <div className="mt-6 flex justify-between">
            <Button variant="ghost" onClick={() => setStep(0)}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <Button onClick={() => setStep(2)} disabled={!diagnosis}>
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Select Receiving Practitioner */}
      {step === 2 && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Select Receiving Practitioner</h2>
          <div className="space-y-2">
            {receivingPractitioners.map((prac) => (
              <button
                key={prac.id}
                onClick={() => handleSelectPractitioner(prac.id)}
                className={cn(
                  'w-full flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all cursor-pointer',
                  selectedPracId === prac.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                )}
              >
                <Avatar name={prac.name} size="lg" />
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">{prac.name}</p>
                  <p className="text-sm text-primary-600">{prac.title}</p>
                  <p className="text-sm text-slate-500">{prac.clinic}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {prac.specialties.map((s) => (
                      <span key={s} className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                  </div>
                </div>
                {selectedPracId === prac.id && (
                  <Check className="w-5 h-5 text-primary-500 flex-shrink-0" />
                )}
              </button>
            ))}
          </div>
          <div className="mt-6 flex justify-between">
            <Button variant="ghost" onClick={() => setStep(1)}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <Button onClick={() => setStep(3)} disabled={!selectedPracId}>
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Patient Message + Review + Send */}
      {step === 3 && selectedPatient && selectedPrac && (
        <div>
          <h2 className="text-lg font-semibold text-slate-800 mb-4">Personal Message & Send</h2>

          {/* Patient message */}
          <div className="mb-4">
            <label htmlFor="ref-patient-msg" className="block text-sm font-medium text-slate-700 mb-1">
              Message to {selectedPatient.name.split(' ')[0]} (patient will see this)
            </label>
            <textarea
              id="ref-patient-msg"
              value={patientMessage}
              onChange={(e) => setPatientMessage(e.target.value)}
              rows={5}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-sm resize-none"
            />
          </div>

          {/* Private note */}
          <div className="mb-6">
            <label htmlFor="ref-prac-note" className="block text-sm font-medium text-slate-700 mb-1">
              Private note to {selectedPrac.name} (patient won't see this)
            </label>
            <textarea
              id="ref-prac-note"
              value={practitionerNote}
              onChange={(e) => setPractitionerNote(e.target.value)}
              rows={3}
              placeholder="Clinical notes, compliance concerns, anything relevant..."
              className="w-full px-4 py-2.5 rounded-xl border border-amber-200 bg-amber-50/50 focus:border-amber-400 focus:ring-2 focus:ring-amber-100 outline-none text-sm resize-none"
            />
          </div>

          {/* Review summary */}
          <Card variant="flat" className="mb-6">
            <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">Review</h3>
            <div className="space-y-2 text-sm">
              <div className="flex gap-2">
                <User className="w-4 h-4 text-slate-400 mt-0.5" />
                <span className="text-slate-600"><strong>Patient:</strong> {selectedPatient.name}</span>
              </div>
              <div className="flex gap-2">
                <FileText className="w-4 h-4 text-slate-400 mt-0.5" />
                <span className="text-slate-600"><strong>Diagnosis:</strong> {diagnosis}</span>
              </div>
              <div className="flex gap-2">
                <Send className="w-4 h-4 text-slate-400 mt-0.5" />
                <span className="text-slate-600"><strong>To:</strong> {selectedPrac.name} ({selectedPrac.title})</span>
              </div>
            </div>
          </Card>

          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(2)}>
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
            <Button variant="success" onClick={handleSend}>
              <Send className="w-4 h-4 mr-2" /> Send Referral
            </Button>
          </div>
        </div>
      )}

      {/* SMS Preview overlay */}
      {showSmsPreview && selectedPatient && (
        <div role="dialog" aria-modal="true" aria-label="SMS sent confirmation" className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-3xl shadow-2xl w-80 overflow-hidden animate-[slideUp_0.4s_ease-out]">
            <div className="bg-slate-100 px-4 py-3 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-slate-400" />
              <span className="text-xs text-slate-500">SMS to {selectedPatient.phone}</span>
            </div>
            <div className="p-4">
              <div className="bg-green-100 rounded-2xl rounded-tl-sm p-3 text-sm text-slate-700">
                Hi {selectedPatient.name.split(' ')[0]}, Dr. Sarah Chen has arranged an appointment for you.
                Tap here to book: <span className="text-primary-600 underline">pathway.health/r/...</span>
                <br /><br />
                <span className="text-xs text-slate-500">Verify DOB to access — no account needed.</span>
              </div>
            </div>
            <div className="px-4 pb-4 text-center">
              <p className="text-xs text-green-600 font-semibold">Referral sent successfully!</p>
              <p className="text-xs text-slate-400 mt-1">Redirecting to dashboard...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
