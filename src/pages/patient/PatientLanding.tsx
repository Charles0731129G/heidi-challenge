import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useReferral } from '@/context/ReferralContext'
import { WarmHandoffBanner } from '@/components/referral/WarmHandoffBanner'
import { Button } from '@/components/ui/Button'
import { Avatar } from '@/components/ui/Avatar'
import { MapPin, Phone, Clock, ShieldCheck, Lock } from 'lucide-react'

export default function PatientLanding() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const { getReferralByToken, getPractitioner, getPatient, dispatch } = useReferral()

  const referral = token ? getReferralByToken(token) : undefined
  const referringPrac = referral ? getPractitioner(referral.referringPractitionerId) : undefined
  const receivingPrac = referral ? getPractitioner(referral.receivingPractitionerId) : undefined
  const patient = referral ? getPatient(referral.patientId) : undefined

  // Lightweight identity verification state
  const [verified, setVerified] = useState(false)
  const [dobInput, setDobInput] = useState('')
  const [dobError, setDobError] = useState(false)

  // Mark as viewed when patient opens link
  const referralId = referral?.id
  const referralStatus = referral?.status
  useEffect(() => {
    if (referralId && referralStatus === 'sent') {
      dispatch({ type: 'UPDATE_STATUS', id: referralId, status: 'viewed' })
    }
  }, [referralId, referralStatus, dispatch])

  if (!referral || !referringPrac || !receivingPrac || !patient) {
    return (
      <div className="patient-container min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Referral Not Found</h1>
          <p className="text-slate-500">This link may have expired or is invalid.</p>
        </div>
      </div>
    )
  }

  function handleVerify() {
    if (!patient) return
    // Match DOB: accept YYYY-MM-DD, DD/MM/YYYY, or DDMMYYYY
    const clean = dobInput.trim().replace(/[/\-.]/g, '')
    const patientDob = patient.dateOfBirth.replace(/-/g, '') // "19540315"
    // Accept if digits match forward or reversed (DD/MM/YYYY → DDMMYYYY)
    const reversed = clean.length === 8
      ? clean.slice(4, 8) + clean.slice(2, 4) + clean.slice(0, 2)
      : ''
    if (clean === patientDob || reversed === patientDob) {
      setVerified(true)
      setDobError(false)
    } else {
      setDobError(true)
    }
  }

  // Step 1: Verification gate — show before clinical details
  if (!verified) {
    return (
      <div className="patient-container min-h-screen bg-slate-50">
        {/* Minimal trust context — show who referred, but no clinical data yet */}
        <div className="text-center pt-6 mb-8">
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center mx-auto mb-4">
            <Lock className="w-8 h-8 text-primary-500" />
          </div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">
            Verify Your Identity
          </h1>
          <p className="text-base text-slate-500">
            {referringPrac.name} has arranged a referral for you.
            <br />
            Please confirm your date of birth to continue.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-4">
          <label htmlFor="dob-verify" className="block text-sm font-medium text-slate-700 mb-2">
            Date of Birth
          </label>
          <input
            id="dob-verify"
            type="date"
            value={dobInput}
            onChange={(e) => { setDobInput(e.target.value); setDobError(false) }}
            className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none text-lg"
          />
          {dobError && (
            <p className="text-sm text-red-500 mt-2">
              Date of birth doesn't match our records. Please try again.
            </p>
          )}
        </div>

        <Button size="patient" onClick={handleVerify} disabled={!dobInput}>
          Continue
        </Button>

        <p className="text-xs text-slate-400 text-center mt-4">
          This step protects your medical information.
          <br />
          No account or password is needed.
        </p>

        {/* Phone fallback */}
        <div className="mt-8 text-center">
          <p className="text-sm text-slate-400 mb-1">Need help?</p>
          <a
            href={`tel:${receivingPrac.phone.replace(/\s/g, '')}`}
            className="text-primary-600 font-semibold text-sm hover:underline"
          >
            Call {receivingPrac.phone}
          </a>
        </div>
      </div>
    )
  }

  // Step 2: Verified — show full referral content
  return (
    <div className="patient-container min-h-screen bg-slate-50 stagger-children">
      {/* Warm Handoff Banner — the key trust element */}
      <WarmHandoffBanner practitioner={referringPrac} message={referral.patientMessage} />

      {/* Who you're seeing */}
      <div className="mt-6 bg-white rounded-2xl border border-slate-200 p-5">
        <p className="text-sm text-slate-400 font-medium mb-3 uppercase tracking-wide">
          Your appointment with
        </p>
        <div className="flex items-center gap-4">
          <Avatar name={receivingPrac.name} src={receivingPrac.avatar} size="lg" />
          <div>
            <h3 className="text-lg font-bold text-slate-800">{receivingPrac.name}</h3>
            <p className="text-sm text-slate-500">{receivingPrac.title}</p>
            <p className="text-sm text-slate-400">{receivingPrac.clinic}</p>
          </div>
        </div>
      </div>

      {/* Primary CTA — Book Now */}
      <div className="mt-6">
        <Button
          size="patient"
          onClick={() => navigate(`/patient/${token}/book`)}
          className="text-xl"
        >
          Book Your Appointment
        </Button>
      </div>

      {/* Reassurance message */}
      <div className="mt-6 flex items-start gap-3 bg-success-50 rounded-xl p-4 border border-success-100">
        <ShieldCheck className="w-5 h-5 text-success-600 mt-0.5 flex-shrink-0" />
        <p className="text-sm text-success-700">
          <span className="font-semibold">{receivingPrac.name}</span> already has your medical details
          from {referringPrac.name}, so you won't need to repeat your history.
        </p>
      </div>

      {/* Clinic details */}
      <div className="mt-6 space-y-3">
        <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide">
          Clinic Details
        </h4>
        <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
          <div className="flex items-center gap-3 px-4 py-3">
            <MapPin className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-base text-slate-700 font-medium">{receivingPrac.clinic}</p>
              <p className="text-sm text-slate-400">Sydney, NSW</p>
            </div>
          </div>
          <a
            href={`tel:${receivingPrac.phone.replace(/\s/g, '')}`}
            className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 transition-colors"
          >
            <Phone className="w-5 h-5 text-primary-500" />
            <div>
              <p className="text-base text-primary-600 font-medium">{receivingPrac.phone}</p>
              <p className="text-sm text-slate-400">Tap to call</p>
            </div>
          </a>
          <div className="flex items-center gap-3 px-4 py-3">
            <Clock className="w-5 h-5 text-slate-400" />
            <div>
              <p className="text-base text-slate-700 font-medium">Mon – Fri, 8am – 5pm</p>
              <p className="text-sm text-slate-400">Clinic hours</p>
            </div>
          </div>
        </div>
      </div>

      {/* Phone fallback */}
      <div className="mt-8 text-center pb-8">
        <p className="text-sm text-slate-400 mb-2">Prefer to book by phone?</p>
        <a
          href={`tel:${receivingPrac.phone.replace(/\s/g, '')}`}
          className="text-primary-600 font-semibold text-base hover:underline"
        >
          Call {receivingPrac.phone}
        </a>
        <p className="text-xs text-slate-400 mt-1">
          Mention referral from {referringPrac.name}
        </p>
      </div>
    </div>
  )
}
