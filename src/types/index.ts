// ===== Core Types for Pathway Referral System =====

export interface Practitioner {
  id: string
  name: string
  title: string            // "Physiotherapist", "Occupational Therapist", etc.
  clinic: string
  avatar?: string
  phone: string
  email: string
  specialties: string[]
}

export interface Patient {
  id: string
  name: string
  avatar?: string
  phone: string
  dateOfBirth: string
  existingConditions: string[]
  isNotTechSavvy?: boolean
}

export interface TimeSlot {
  id: string
  date: string             // ISO date string "2026-04-15"
  time: string             // "10:00 AM"
  available: boolean
}

export type ReferralStatus =
  | 'draft'
  | 'sent'                 // SMS/link sent to patient
  | 'viewed'               // Patient opened the link
  | 'booked'               // Patient selected a time slot
  | 'confirmed'            // Appointment confirmed
  | 'completed'            // Visit happened
  | 'feedback_sent'        // Receiving practitioner closed the loop

export type Urgency = 'routine' | 'soon' | 'urgent'

export interface ClinicalContext {
  primaryDiagnosis: string
  relevantHistory: string
  currentTreatment: string
  goals: string
  specificRequests: string
  urgency: Urgency
}

export interface Referral {
  id: string
  token: string            // URL-safe token for patient link (DOB verification required)
  status: ReferralStatus
  createdAt: string
  updatedAt: string

  // People
  referringPractitionerId: string
  receivingPractitionerId: string
  patientId: string

  // Clinical context — the key differentiator
  clinicalContext: ClinicalContext

  // Warm handoff
  patientMessage: string     // Personal message from referring practitioner to patient
  practitionerNote: string   // Private note to receiving practitioner

  // Booking
  bookedSlot?: TimeSlot
  bookingConfirmedAt?: string

  // Loop closure
  receivingNotes?: string
  outcomeStatus?: 'seen' | 'ongoing' | 'discharged' | 're-referred'
  feedbackToReferrer?: string
}

// ===== UI / Demo Types =====

export type Persona = 'referring' | 'patient' | 'receiving'
