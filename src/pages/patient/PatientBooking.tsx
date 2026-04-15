import { useParams, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useReferral } from '@/context/ReferralContext'
import { WarmHandoffBanner } from '@/components/referral/WarmHandoffBanner'
import { Button } from '@/components/ui/Button'
// Slots now come from context (not static seed) to prevent double-booking
import { format, parseISO } from 'date-fns'
import { ArrowLeft, Check, Phone } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function PatientBooking() {
  const { token } = useParams<{ token: string }>()
  const navigate = useNavigate()
  const { getReferralByToken, getPractitioner, bookAppointment, getTimeSlotsForPractitioner } = useReferral()

  const referral = token ? getReferralByToken(token) : undefined
  const referringPrac = referral ? getPractitioner(referral.referringPractitionerId) : undefined
  const receivingPrac = referral ? getPractitioner(referral.receivingPractitionerId) : undefined

  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null)

  // Read available slots from context (mutable state, prevents double-booking)
  const allSlots = referral ? getTimeSlotsForPractitioner(referral.receivingPractitionerId) : []

  // Group slots by date
  const availableDates: [string, typeof allSlots][] = (() => {
    const dateMap = new Map<string, typeof allSlots>()
    for (const slot of allSlots) {
      if (!slot.available) continue
      const existing = dateMap.get(slot.date) || []
      existing.push(slot)
      dateMap.set(slot.date, existing)
    }
    return Array.from(dateMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(0, 7)
  })()

  const slotsForSelectedDate = selectedDate
    ? availableDates.find(([d]) => d === selectedDate)?.[1] || []
    : []

  const selectedSlotObj = allSlots.find((s) => s.id === selectedSlot)

  // Redirect if already booked — all hooks are above this point
  useEffect(() => {
    if (referral?.bookedSlot) {
      navigate(`/patient/${token}/confirmed`, { replace: true })
    }
  }, [referral?.bookedSlot, navigate, token])

  // Early returns AFTER all hooks
  if (!referral || !referringPrac || !receivingPrac) {
    return (
      <div className="patient-container min-h-screen flex items-center justify-center">
        <p className="text-slate-500">Referral not found.</p>
      </div>
    )
  }

  if (referral.bookedSlot) return null

  function handleConfirmBooking() {
    if (!referral || !selectedSlotObj) return
    bookAppointment(referral.id, { ...selectedSlotObj, available: false })
    navigate(`/patient/${token}/confirmed`)
  }

  return (
    <div className="patient-container min-h-screen bg-slate-50">
      {/* Back button */}
      <button
        onClick={() => navigate(`/patient/${token}`)}
        className="flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 mb-4 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      {/* Compact banner */}
      <WarmHandoffBanner practitioner={referringPrac} message="" compact />

      <h1 className="text-2xl font-bold text-slate-800 mt-6 mb-2">
        Choose a Time
      </h1>
      <p className="text-base text-slate-500 mb-6">
        Select a day and time that works for you with {receivingPrac.name}.
      </p>

      {/* Step 1: Pick a day — large tappable cards */}
      <div className="mb-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
          Available Days
        </h2>
        <div className="grid grid-cols-3 gap-2">
          {availableDates.map(([date, slots]) => {
            const d = parseISO(date)
            const isSelected = selectedDate === date
            return (
              <button
                key={date}
                onClick={() => {
                  setSelectedDate(date)
                  setSelectedSlot(null)
                }}
                aria-pressed={isSelected}
                className={cn(
                  'flex flex-col items-center py-4 px-2 rounded-xl border-2 transition-all min-h-[5rem] cursor-pointer',
                  isSelected
                    ? 'border-primary-500 bg-primary-50 text-primary-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                )}
              >
                <span className="text-xs font-medium uppercase">
                  {format(d, 'EEE')}
                </span>
                <span className="text-2xl font-bold mt-1">
                  {format(d, 'd')}
                </span>
                <span className="text-xs text-slate-400 mt-0.5">
                  {format(d, 'MMM')}
                </span>
                <span className="text-[10px] text-slate-400 mt-1">
                  {slots.length} slot{slots.length !== 1 ? 's' : ''}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Step 2: Pick a time */}
      {selectedDate && (
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
            Available Times — {format(parseISO(selectedDate), 'EEEE, MMMM d')}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {slotsForSelectedDate.map((slot) => {
              const isSelected = selectedSlot === slot.id
              return (
                <button
                  key={slot.id}
                  onClick={() => setSelectedSlot(slot.id)}
                  aria-pressed={isSelected}
                  className={cn(
                    'py-4 px-4 rounded-xl border-2 text-lg font-semibold transition-all cursor-pointer',
                    isSelected
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  )}
                >
                  {slot.time}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Confirmation summary + button */}
      {selectedSlotObj && (
        <div className="bg-white rounded-2xl border-2 border-primary-200 p-5 mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Check className="w-5 h-5 text-primary-500" />
            <h3 className="font-semibold text-slate-800">Your Selection</h3>
          </div>
          <div className="space-y-1 mb-4">
            <p className="text-lg font-bold text-slate-800">
              {format(parseISO(selectedSlotObj.date), 'EEEE, MMMM d, yyyy')}
            </p>
            <p className="text-lg text-primary-600 font-semibold">
              {selectedSlotObj.time}
            </p>
            <p className="text-sm text-slate-500">
              with {receivingPrac.name} at {receivingPrac.clinic}
            </p>
          </div>
          <Button size="patient" onClick={handleConfirmBooking}>
            Confirm Booking
          </Button>
        </div>
      )}

      {/* Phone fallback */}
      <div className="text-center pb-8">
        <p className="text-sm text-slate-400 mb-1">Need help booking?</p>
        <a
          href={`tel:${receivingPrac.phone.replace(/\s/g, '')}`}
          className="inline-flex items-center gap-1.5 text-primary-600 font-semibold hover:underline"
        >
          <Phone className="w-4 h-4" /> Call {receivingPrac.phone}
        </a>
      </div>
    </div>
  )
}
