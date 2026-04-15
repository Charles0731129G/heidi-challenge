import { useParams, Link } from 'react-router-dom'
import { useReferral } from '@/context/ReferralContext'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { CheckCircle2, Calendar, MapPin, Phone, ClipboardList, ShieldCheck } from 'lucide-react'
import { format, parseISO } from 'date-fns'

export default function PatientConfirmed() {
  const { token } = useParams<{ token: string }>()
  const { getReferralByToken, getPractitioner, getPatient } = useReferral()

  const referral = token ? getReferralByToken(token) : undefined
  const referringPrac = referral ? getPractitioner(referral.referringPractitionerId) : undefined
  const receivingPrac = referral ? getPractitioner(referral.receivingPractitionerId) : undefined
  const patient = referral ? getPatient(referral.patientId) : undefined

  if (!referral || !referringPrac || !receivingPrac || !patient || !referral.bookedSlot) {
    return (
      <div className="patient-container min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Booking not found.</p>
      </div>
    )
  }

  const slot = referral.bookedSlot

  // Convert 12h time string to 24h format for .ics (MED-1)
  function to24h(time: string): string {
    const [timePart, period] = time.split(' ')
    const [rawHours, minutes] = timePart.split(':').map(Number)
    let hours = rawHours
    if (period === 'PM' && hours !== 12) hours += 12
    if (period === 'AM' && hours === 12) hours = 0
    return `${String(hours).padStart(2, '0')}${String(minutes).padStart(2, '0')}00`
  }

  // Generate .ics calendar data with proper RFC 5545 fields
  function downloadCalendar() {
    const dateStr = slot.date.replace(/-/g, '')
    const timeStr = to24h(slot.time)
    const now = new Date()
    const dtstamp = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z'
    // Parse start hour to compute 1-hour DTEND
    const startHour = parseInt(timeStr.slice(0, 2))
    const endTimeStr = `${String(startHour + 1).padStart(2, '0')}${timeStr.slice(2)}`
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Pathway//Referral//EN',
      'BEGIN:VEVENT',
      `UID:${referral!.id}@pathway.health`,
      `DTSTAMP:${dtstamp}`,
      `DTSTART:${dateStr}T${timeStr}`,
      `DTEND:${dateStr}T${endTimeStr}`,
      `SUMMARY:Appointment with ${receivingPrac!.name}`,
      `LOCATION:${receivingPrac!.clinic}`,
      `DESCRIPTION:Referred by ${referringPrac!.name}. ${receivingPrac!.title} appointment.`,
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n')
    const blob = new Blob([ics], { type: 'text/calendar' })
    const url = URL.createObjectURL(blob)
    // MED-9: Append to DOM for cross-browser compatibility
    const a = document.createElement('a')
    a.href = url
    a.download = 'appointment.ics'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="patient-container min-h-screen bg-slate-50">
      {/* Success header */}
      <div className="text-center pt-4 pb-6">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-success-100 mb-4">
          <CheckCircle2 className="w-10 h-10 text-success-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-800 mb-1">
          You're All Booked!
        </h1>
        <p className="text-base text-slate-500">
          Your appointment has been confirmed
        </p>
      </div>

      {/* Appointment card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 mb-6">
        <div className="flex items-center gap-4 mb-4">
          <Avatar name={receivingPrac.name} size="lg" />
          <div>
            <h3 className="text-lg font-bold text-slate-800">{receivingPrac.name}</h3>
            <p className="text-sm text-slate-500">{receivingPrac.title}</p>
          </div>
        </div>
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-primary-500" />
            <div>
              <p className="text-lg font-semibold text-slate-800">
                {format(parseISO(slot.date), 'EEEE, MMMM d, yyyy')}
              </p>
              <p className="text-lg text-primary-600 font-semibold">{slot.time}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5 text-slate-400" />
            <p className="text-base text-slate-600">{receivingPrac.clinic}, Sydney NSW</p>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-5 h-5 text-slate-400" />
            <a href={`tel:${receivingPrac.phone.replace(/\s/g, '')}`} className="text-base text-primary-600 hover:underline">
              {receivingPrac.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Add to calendar */}
      <Button variant="outline" size="patient" onClick={downloadCalendar} className="mb-6">
        <Calendar className="w-5 h-5 mr-2" />
        Add to Calendar
      </Button>

      {/* Return Loop — ongoing care with referring practitioner (A2) */}
      <div className="bg-gradient-to-br from-primary-50 to-blue-50 border border-primary-100 rounded-2xl p-5 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <Avatar name={referringPrac.name} src={referringPrac.avatar} size="md" />
          <div>
            <p className="text-sm font-semibold text-primary-700">
              Your ongoing care with {referringPrac.name}
            </p>
            <p className="text-xs text-primary-500">{referringPrac.title}</p>
          </div>
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          After your appointment with {receivingPrac.name}, your regular care with{' '}
          <strong>{referringPrac.name}</strong> continues. They will follow up with you after your visit.
        </p>
      </div>

      {/* Continuity message */}
      <div className="flex items-start gap-3 bg-success-50 rounded-xl p-4 border border-success-100 mb-6">
        <ShieldCheck className="w-5 h-5 text-success-600 mt-0.5 flex-shrink-0" />
        <div>
          <p className="text-sm font-semibold text-success-700 mb-1">
            Your details have been shared
          </p>
          <p className="text-sm text-success-600">
            {receivingPrac.name} already has your medical details from {referringPrac.name},
            so your first appointment will feel like a continuation of your care — not a fresh start.
          </p>
        </div>
      </div>

      {/* What to bring */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
        <div className="flex items-center gap-2 mb-3">
          <ClipboardList className="w-5 h-5 text-slate-500" />
          <h3 className="font-semibold text-slate-800">What to Bring</h3>
        </div>
        <ul className="space-y-2">
          {[
            'Your Medicare card',
            'Comfortable, loose-fitting clothing',
            'Any relevant scans or imaging reports',
            'A list of current medications',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2 text-sm text-slate-600">
              <span className="text-primary-400 mt-0.5">•</span>
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* View what was shared */}
      <Link
        to={`/patient/${token}/intake`}
        className="block text-center text-sm text-primary-600 hover:underline mb-4"
      >
        View what {referringPrac.name} shared about your care →
      </Link>

      {/* Contact */}
      <div className="text-center pb-8">
        <p className="text-sm text-slate-400 mb-1">Need to reschedule?</p>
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
