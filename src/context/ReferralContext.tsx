import { createContext, useContext, useReducer, useEffect, type ReactNode } from 'react'
import type { Referral, Persona, TimeSlot, Practitioner, Patient } from '@/types'
import { practitioners, patients, initialReferrals, timeSlotsByPractitioner } from '@/data/seed'

// ===== State =====

interface State {
  referrals: Referral[]
  practitioners: Practitioner[]
  patients: Patient[]
  timeSlots: Record<string, TimeSlot[]>
  currentPersona: Persona
}

const initialState: State = {
  referrals: initialReferrals,
  practitioners,
  patients,
  timeSlots: timeSlotsByPractitioner,
  currentPersona: 'referring',
}

// ===== Actions =====

type Action =
  | { type: 'SET_PERSONA'; persona: Persona }
  | { type: 'CREATE_REFERRAL'; referral: Referral }
  | { type: 'UPDATE_STATUS'; id: string; status: Referral['status'] }
  | { type: 'BOOK_APPOINTMENT'; id: string; slot: TimeSlot }
  | { type: 'ADD_FEEDBACK'; id: string; notes: string; outcome: Referral['outcomeStatus']; feedback: string }
  | { type: 'RESET' }

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_PERSONA':
      return { ...state, currentPersona: action.persona }

    case 'CREATE_REFERRAL':
      return { ...state, referrals: [...state.referrals, action.referral] }

    case 'UPDATE_STATUS':
      return {
        ...state,
        referrals: state.referrals.map((r) =>
          r.id === action.id
            ? { ...r, status: action.status, updatedAt: new Date().toISOString() }
            : r
        ),
      }

    case 'BOOK_APPOINTMENT': {
      const ref = state.referrals.find((r) => r.id === action.id)
      const pracId = ref?.receivingPractitionerId ?? ''
      return {
        ...state,
        referrals: state.referrals.map((r) =>
          r.id === action.id
            ? {
                ...r,
                status: 'booked',
                bookedSlot: action.slot,
                bookingConfirmedAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              }
            : r
        ),
        // Mark booked slot as unavailable to prevent double-booking
        timeSlots: {
          ...state.timeSlots,
          [pracId]: (state.timeSlots[pracId] || []).map((s) =>
            s.id === action.slot.id ? { ...s, available: false } : s
          ),
        },
      }
    }

    case 'ADD_FEEDBACK':
      return {
        ...state,
        referrals: state.referrals.map((r) =>
          r.id === action.id
            ? {
                ...r,
                status: 'feedback_sent',
                receivingNotes: action.notes,
                outcomeStatus: action.outcome,
                feedbackToReferrer: action.feedback,
                updatedAt: new Date().toISOString(),
              }
            : r
        ),
      }

    case 'RESET':
      return initialState

    default:
      return state
  }
}

// ===== Context =====

interface ContextValue extends State {
  dispatch: React.Dispatch<Action>
  // Convenience helpers
  setPersona: (persona: Persona) => void
  createReferral: (referral: Referral) => void
  updateStatus: (id: string, status: Referral['status']) => void
  bookAppointment: (id: string, slot: TimeSlot) => void
  addFeedback: (id: string, notes: string, outcome: Referral['outcomeStatus'], feedback: string) => void
  resetDemo: () => void
  getReferral: (id: string) => Referral | undefined
  getReferralByToken: (token: string) => Referral | undefined
  getPractitioner: (id: string) => Practitioner | undefined
  getPatient: (id: string) => Patient | undefined
  getTimeSlotsForPractitioner: (practitionerId: string) => TimeSlot[]
}

const ReferralContext = createContext<ContextValue | null>(null)

// ===== Provider =====

const STORAGE_KEY = 'pathway-referral-state'
const STATE_VERSION = 6 // Bump when schema changes to invalidate stale localStorage

function loadSavedState(): State | null {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      const parsed = JSON.parse(saved)
      if (parsed._version !== STATE_VERSION) return null

      // Merge saved status/booking/feedback data onto full seed data
      const savedMap = new Map((parsed.referrals || []).map((r: { id: string }) => [r.id, r]))
      const mergedReferrals = initialReferrals.map((seed) => {
        const s = savedMap.get(seed.id) as Partial<Referral> | undefined
        if (!s) return seed
        return {
          ...seed,
          status: s.status ?? seed.status,
          updatedAt: s.updatedAt ?? seed.updatedAt,
          bookedSlot: s.bookedSlot ?? seed.bookedSlot,
          bookingConfirmedAt: s.bookingConfirmedAt ?? seed.bookingConfirmedAt,
          outcomeStatus: s.outcomeStatus ?? seed.outcomeStatus,
          feedbackToReferrer: s.feedbackToReferrer ?? seed.feedbackToReferrer,
          receivingNotes: s.receivingNotes ?? seed.receivingNotes,
        }
      })
      // User-created referrals — restore with safe defaults for stripped clinical fields
      for (const [id, r] of savedMap) {
        if (!initialReferrals.find((s) => s.id === id)) {
          const partial = r as Partial<Referral>
          mergedReferrals.push({
            id: partial.id ?? id,
            token: partial.token ?? `restored-${id}`,
            status: partial.status ?? 'sent',
            createdAt: partial.createdAt ?? '',
            updatedAt: partial.updatedAt ?? '',
            referringPractitionerId: partial.referringPractitionerId ?? '',
            receivingPractitionerId: partial.receivingPractitionerId ?? '',
            patientId: partial.patientId ?? '',
            clinicalContext: partial.clinicalContext ?? {
              primaryDiagnosis: '(Details not available — created in a previous session)',
              relevantHistory: '', currentTreatment: '', goals: '', specificRequests: '', urgency: 'routine',
            },
            patientMessage: partial.patientMessage ?? '',
            practitionerNote: partial.practitionerNote ?? '',
            bookedSlot: partial.bookedSlot,
            bookingConfirmedAt: partial.bookingConfirmedAt,
            outcomeStatus: partial.outcomeStatus,
            feedbackToReferrer: partial.feedbackToReferrer,
            receivingNotes: partial.receivingNotes,
          })
        }
      }

      return {
        ...initialState,
        currentPersona: parsed.currentPersona ?? 'referring',
        referrals: mergedReferrals,
        // Merge booked slot availability into time slots
        timeSlots: Object.fromEntries(
          Object.entries(initialState.timeSlots).map(([pracId, slots]) => [
            pracId,
            (slots as TimeSlot[]).map((slot) => {
              const isBooked = mergedReferrals.some(
                (r) => r.bookedSlot?.id === slot.id
              )
              return isBooked ? { ...slot, available: false } : slot
            }),
          ])
        ),
      }
    }
  } catch (e) {
    console.warn('[Pathway] Failed to load saved state from localStorage:', e)
  }
  return null
}

export function ReferralProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadSavedState() || initialState)

  // Persist non-sensitive structural data only. Same whitelist for ALL referrals.
  // Clinical context, patient messages, and practitioner notes are never stored in localStorage.
  // Trade-off: user-created referrals lose clinical detail on reload. This is documented
  // and acceptable — in production, all data lives server-side.
  useEffect(() => {
    const safeReferrals = state.referrals.map((r) => ({
      id: r.id, status: r.status,
      createdAt: r.createdAt, updatedAt: r.updatedAt,
      referringPractitionerId: r.referringPractitionerId,
      receivingPractitionerId: r.receivingPractitionerId,
      patientId: r.patientId,
      bookedSlot: r.bookedSlot, bookingConfirmedAt: r.bookingConfirmedAt,
      outcomeStatus: r.outcomeStatus,
      // feedbackToReferrer and receivingNotes are clinical content — not persisted.
      // For seeded referrals they reload from seed. For user-created referrals, feedback
      // entered during the session is lost on reload (acceptable for prototype).
    }))
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      currentPersona: state.currentPersona,
      referrals: safeReferrals,
      _version: STATE_VERSION,
    }))
  }, [state])

  const value: ContextValue = {
    ...state,
    dispatch,
    setPersona: (persona) => dispatch({ type: 'SET_PERSONA', persona }),
    createReferral: (referral) => dispatch({ type: 'CREATE_REFERRAL', referral }),
    updateStatus: (id, status) => dispatch({ type: 'UPDATE_STATUS', id, status }),
    bookAppointment: (id, slot) => dispatch({ type: 'BOOK_APPOINTMENT', id, slot }),
    addFeedback: (id, notes, outcome, feedback) =>
      dispatch({ type: 'ADD_FEEDBACK', id, notes, outcome, feedback }),
    resetDemo: () => {
      localStorage.removeItem(STORAGE_KEY)
      dispatch({ type: 'RESET' })
    },
    getReferral: (id) => state.referrals.find((r) => r.id === id),
    getReferralByToken: (token) => state.referrals.find((r) => r.token === token),
    getPractitioner: (id) => state.practitioners.find((p) => p.id === id),
    getPatient: (id) => state.patients.find((p) => p.id === id),
    getTimeSlotsForPractitioner: (practitionerId) => state.timeSlots[practitionerId] || [],
  }

  return <ReferralContext.Provider value={value}>{children}</ReferralContext.Provider>
}

// ===== Hook =====

// eslint-disable-next-line react-refresh/only-export-components
export function useReferral() {
  const ctx = useContext(ReferralContext)
  if (!ctx) throw new Error('useReferral must be used within ReferralProvider')
  return ctx
}
