import { useParams, useNavigate } from 'react-router-dom'
import { useReferral } from '@/context/ReferralContext'
import { ArrowLeft, FileText, AlertCircle } from 'lucide-react'

export default function PatientIntake() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const { getReferralByToken, getPractitioner, getPatient } = useReferral()

  const referral = token ? getReferralByToken(token) : undefined
  const referringPrac = referral ? getPractitioner(referral.referringPractitionerId) : undefined
  const receivingPrac = referral ? getPractitioner(referral.receivingPractitionerId) : undefined
  const patient = referral ? getPatient(referral.patientId) : undefined

  if (!referral || !referringPrac || !receivingPrac || !patient) {
    return (
      <div className="patient-container min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Referral not found.</p>
      </div>
    )
  }

  const ctx = referral.clinicalContext

  const sections = [
    { label: 'Your diagnosis', value: ctx.primaryDiagnosis },
    { label: 'Relevant history', value: ctx.relevantHistory },
    { label: 'Current treatment', value: ctx.currentTreatment },
    { label: 'Goals for this referral', value: ctx.goals },
  ]

  return (
    <div className="patient-container min-h-screen bg-slate-50">
      {/* Back */}
      <button
        onClick={() => navigate(`/patient/${token}/confirmed`)}
        className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
          <FileText className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">
            What {referringPrac.name} Shared
          </h1>
          <p className="text-sm text-slate-500">
            with {receivingPrac.name}
          </p>
        </div>
      </div>

      {/* Explanation */}
      <p className="text-base text-slate-600 mb-6 leading-relaxed">
        So you don't have to repeat your history, {referringPrac.name} has shared
        the following information with {receivingPrac.name}:
      </p>

      {/* Shared info sections */}
      <div className="space-y-4 mb-6">
        {sections.map((section) => (
          <div key={section.label} className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
              {section.label}
            </p>
            <p className="text-base text-slate-700 leading-relaxed">
              {section.value}
            </p>
          </div>
        ))}
      </div>

      {/* Correction prompt */}
      <div className="flex items-start gap-3 bg-amber-50 rounded-xl p-4 border border-amber-100 mb-8">
        <AlertCircle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-amber-700 mb-1">
            Is anything here incorrect?
          </p>
          <p className="text-sm text-amber-600">
            Let us know by calling{' '}
            <a
              href={`tel:${receivingPrac.phone.replace(/\s/g, '')}`}
              className="font-semibold underline"
            >
              {receivingPrac.phone}
            </a>{' '}
            and we'll update your records before your appointment.
          </p>
        </div>
      </div>
    </div>
  )
}
