import type { Practitioner, Patient, Referral, TimeSlot } from '@/types'
import { addDays, format } from 'date-fns'

// ===== Practitioners =====

export const practitioners: Practitioner[] = [
  {
    id: 'prac-sarah',
    name: 'Dr. Sarah Chen',
    title: 'Physiotherapist',
    clinic: 'North Sydney Physio & Wellness',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    phone: '(02) 9123 4567',
    email: 'sarah.chen@nswellness.com.au',
    specialties: ['Post-surgical rehab', 'Hip & knee', 'Falls prevention'],
  },
  {
    id: 'prac-james',
    name: 'Dr. James Wong',
    title: 'Occupational Therapist',
    clinic: 'City Health Allied',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    phone: '(02) 9234 5678',
    email: 'james.wong@cityhealth.com.au',
    specialties: ['Home modifications', 'ADL assessment', 'Geriatric OT'],
  },
  {
    id: 'prac-emily',
    name: 'Dr. Emily Brooks',
    title: 'Speech Pathologist',
    clinic: 'Harbour Speech & Swallowing',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    phone: '(02) 9345 6789',
    email: 'emily.brooks@harbourspeech.com.au',
    specialties: ['Dysphagia', 'Post-stroke communication', 'Voice therapy'],
  },
  {
    id: 'prac-david',
    name: 'Dr. David Kumar',
    title: 'Podiatrist',
    clinic: 'SoleCare Podiatry',
    avatar: 'https://randomuser.me/api/portraits/men/45.jpg',
    phone: '(02) 9456 7890',
    email: 'david.kumar@solecare.com.au',
    specialties: ['Diabetic foot care', 'Orthotics', 'Gait analysis'],
  },
  {
    id: 'prac-lisa',
    name: 'Dr. Lisa Nguyen',
    title: 'Exercise Physiologist',
    clinic: 'ActiveLife Health',
    avatar: 'https://randomuser.me/api/portraits/women/55.jpg',
    phone: '(02) 9567 8901',
    email: 'lisa.nguyen@activelife.com.au',
    specialties: ['Cardiac rehab', 'Chronic disease management', 'Falls prevention'],
  },
]

// ===== Patients =====

export const patients: Patient[] = [
  {
    id: 'pat-margaret',
    name: 'Margaret Chen',
    avatar: 'https://randomuser.me/api/portraits/women/76.jpg',
    phone: '0412 345 678',
    dateOfBirth: '1954-03-15',
    existingConditions: ['Left hip replacement (Dec 2025)', 'Mild osteoarthritis', 'Type 2 diabetes'],
    isNotTechSavvy: true,
  },
  {
    id: 'pat-robert',
    name: 'Robert Williams',
    avatar: 'https://randomuser.me/api/portraits/men/72.jpg',
    phone: '0423 456 789',
    dateOfBirth: '1948-07-22',
    existingConditions: ['Right knee replacement (Feb 2026)', 'Hypertension'],
    isNotTechSavvy: true,
  },
  {
    id: 'pat-anna',
    name: 'Anna Kowalski',
    avatar: 'https://randomuser.me/api/portraits/women/35.jpg',
    phone: '0434 567 890',
    dateOfBirth: '1965-11-08',
    existingConditions: ['Stroke (Oct 2025)', 'Mild aphasia', 'Right-sided weakness'],
  },
  {
    id: 'pat-tom',
    name: 'Tom Bradley',
    avatar: 'https://randomuser.me/api/portraits/men/22.jpg',
    phone: '0445 678 901',
    dateOfBirth: '1972-05-30',
    existingConditions: ['Plantar fasciitis', 'Type 2 diabetes'],
  },
]

// ===== Time Slots (deterministic generation for next 10 days) =====

// Deterministic hash to replace Math.random — same practitioner+day+time always gives same result
function seededAvailable(practitionerId: string, dayOffset: number, timeIndex: number): boolean {
  let hash = 0
  const key = `${practitionerId}-${dayOffset}-${timeIndex}`
  for (let i = 0; i < key.length; i++) {
    hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0
  }
  return (Math.abs(hash) % 100) > 35 // ~65% availability, stable across reloads
}

function generateTimeSlots(practitionerId: string): TimeSlot[] {
  const slots: TimeSlot[] = []
  const times = ['9:00 AM', '10:00 AM', '11:00 AM', '1:00 PM', '2:00 PM', '3:00 PM', '4:00 PM']
  const today = new Date()

  for (let dayOffset = 1; dayOffset <= 10; dayOffset++) {
    const date = addDays(today, dayOffset)
    const dayOfWeek = date.getDay()
    if (dayOfWeek === 0 || dayOfWeek === 6) continue // Skip weekends

    for (let ti = 0; ti < times.length; ti++) {
      if (!seededAvailable(practitionerId, dayOffset, ti)) continue
      const time = times[ti]
      slots.push({
        id: `${practitionerId}-${format(date, 'yyyy-MM-dd')}-${time.replace(/[\s:]/g, '')}`,
        date: format(date, 'yyyy-MM-dd'),
        time,
        available: true,
      })
    }
  }
  return slots
}

export const timeSlotsByPractitioner: Record<string, TimeSlot[]> = {
  'prac-james': generateTimeSlots('prac-james'),
  'prac-emily': generateTimeSlots('prac-emily'),
  'prac-david': generateTimeSlots('prac-david'),
  'prac-lisa': generateTimeSlots('prac-lisa'),
}

// ===== Pre-seeded Referrals =====

export const initialReferrals: Referral[] = [
  {
    id: 'ref-001',
    token: 'marg-ot-2026',
    status: 'sent',
    createdAt: '2026-04-08T14:30:00',
    updatedAt: '2026-04-08T14:30:00',
    referringPractitionerId: 'prac-sarah',
    receivingPractitionerId: 'prac-james',
    patientId: 'pat-margaret',
    clinicalContext: {
      primaryDiagnosis: 'Post left total hip replacement — December 2025',
      relevantHistory: 'Margaret had a left total hip replacement 4 months ago. Recovery has been good with physiotherapy but she reports difficulty with daily tasks at home — getting in/out of the shower, reaching high cupboards, and managing stairs.',
      currentTreatment: 'Weekly physiotherapy sessions (3 months completed). Home exercise program focusing on hip strengthening and balance. Using a walking stick outdoors.',
      goals: 'Assessment for home modifications to support safe independent living. Review of daily task strategies to reduce fall risk.',
      specificRequests: 'Margaret lives alone in a two-storey home. Please assess bathroom safety and stair management. She is keen to stay in her home rather than downsize.',
      urgency: 'soon',
    },
    patientMessage: "Hi Margaret, I'm referring you to Dr. James Wong, an Occupational Therapist at City Health Allied. He specialises in helping people stay safe and independent at home after surgery. I've shared your details so you won't need to repeat everything. He's lovely — you'll be in great hands!",
    practitionerNote: 'Margaret is highly motivated but tends to push herself too hard. Her balance is improving but not yet confident on stairs without a rail. Please flag if you think a stairlift consultation would be appropriate.',
  },
  {
    id: 'ref-002',
    token: 'rob-exphys-2026',
    status: 'booked',
    createdAt: '2026-04-05T10:00:00',
    updatedAt: '2026-04-07T09:15:00',
    referringPractitionerId: 'prac-sarah',
    receivingPractitionerId: 'prac-lisa',
    patientId: 'pat-robert',
    clinicalContext: {
      primaryDiagnosis: 'Post right total knee replacement — February 2026',
      relevantHistory: 'Robert had a right TKR 2 months ago. Physiotherapy rehab progressing well. Range of motion now at 110°. He wants to return to lawn bowls and light gardening.',
      currentTreatment: 'Twice-weekly physiotherapy (tapering to once weekly). Stationary cycling 20min daily. Quad strengthening program.',
      goals: 'Graded return to recreational activities. Ongoing strength and conditioning program to maintain gains after physio discharge.',
      specificRequests: 'Robert is a retired builder — very active mindset. Please design a program he can follow at the gym independently. He has a gym membership at Fitness First Chatswood.',
      urgency: 'routine',
    },
    patientMessage: "Hi Robert, I'm setting you up with Dr. Lisa Nguyen — she's an Exercise Physiologist who will help you get back to bowls and gardening safely. She already has all your details from me, so your first session will pick up right where we left off.",
    practitionerNote: 'Robert is progressing faster than expected. Main concern is he might overdo it. Please monitor load progression carefully. He responds well to data — showing him objective measures helps with compliance.',
    bookedSlot: {
      id: 'prac-lisa-2026-04-14-1000AM',
      date: '2026-04-14',
      time: '10:00 AM',
      available: false,
    },
    bookingConfirmedAt: '2026-04-07T09:15:00',
  },
  {
    id: 'ref-003',
    token: 'anna-speech-2026',
    status: 'completed',
    createdAt: '2026-03-20T11:00:00',
    updatedAt: '2026-04-03T16:00:00',
    referringPractitionerId: 'prac-sarah',
    receivingPractitionerId: 'prac-emily',
    patientId: 'pat-anna',
    clinicalContext: {
      primaryDiagnosis: 'Post-stroke mild aphasia and dysphagia — October 2025',
      relevantHistory: 'Anna had an ischaemic stroke 6 months ago. Right-sided weakness improving with physio. Mild word-finding difficulties and reported coughing when drinking thin fluids.',
      currentTreatment: 'Physiotherapy twice weekly for right-sided strength and coordination. OT for fine motor skills. GP managing blood pressure and anticoagulation.',
      goals: 'Swallowing assessment to determine safe fluid consistency. Communication strategies for work return (Anna is an accountant).',
      specificRequests: 'Anna is planning to return to part-time work in 2 months. She needs strategies for phone conversations and client meetings. Please assess whether modified fluids are still necessary.',
      urgency: 'soon',
    },
    patientMessage: "Hi Anna, I've arranged for you to see Dr. Emily Brooks, a Speech Pathologist at Harbour Speech & Swallowing. She'll help with the swallowing concerns and work communication strategies. She knows your full history so you can focus on what matters most to you.",
    practitionerNote: 'Anna is very determined to return to work. She may underreport swallowing difficulties — please do a thorough objective assessment. Her husband reports more coughing at meals than Anna acknowledges.',
    bookedSlot: {
      id: 'prac-emily-2026-03-25-0200PM',
      date: '2026-03-25',
      time: '2:00 PM',
      available: false,
    },
    bookingConfirmedAt: '2026-03-22T10:30:00',
    receivingNotes: 'Completed swallowing assessment — mild oropharyngeal dysphagia confirmed. Recommend thickened fluids (mildly thick/Level 2) for another 4 weeks then reassess. Communication assessment shows good functional communication with mild word-finding delays under time pressure. Provided strategies for phone calls and meetings. Recommend 4 sessions of targeted therapy before work return.',
    outcomeStatus: 'ongoing',
    feedbackToReferrer: "Thanks Sarah. Anna's swallowing is mild but real — I've recommended thickened fluids for 4 more weeks. Communication-wise she's doing well but will benefit from 4 sessions before going back to work. I'll send a detailed report this week. Happy to chat if you want to discuss.",
  },
  {
    id: 'ref-004',
    token: 'tom-pod-2026',
    status: 'viewed',
    createdAt: '2026-04-08T16:00:00',
    updatedAt: '2026-04-09T08:30:00',
    referringPractitionerId: 'prac-sarah',
    receivingPractitionerId: 'prac-david',
    patientId: 'pat-tom',
    clinicalContext: {
      primaryDiagnosis: 'Chronic plantar fasciitis — bilateral, 8 months duration',
      relevantHistory: 'Tom has had bilateral plantar fasciitis for 8 months, worse on the left. Conservative physio treatment (stretching, ice, taping) has provided partial relief. He also has type 2 diabetes (well-controlled, HbA1c 6.8%).',
      currentTreatment: 'Calf and plantar fascia stretching program. Night splints (poor compliance). Anti-inflammatory gel PRN. Physiotherapy fortnightly.',
      goals: 'Specialist foot assessment and custom orthotics. Diabetic foot screening given ongoing foot issues.',
      specificRequests: 'Tom is a tradie (electrician) — on his feet 8+ hours daily. Orthotics need to fit in steel-cap boots. Please also do a diabetic foot check as his GP is due for the annual screen.',
      urgency: 'routine',
    },
    patientMessage: "Hey Tom, I'm sending you to Dr. David Kumar — he's a podiatrist who specialises in exactly this kind of thing. He'll sort out some custom orthotics for your boots and check your feet given the diabetes. I've filled him in on everything so you're good to go.",
    practitionerNote: 'Tom is a good bloke but terrible with compliance on home exercises. He responds better to practical solutions (orthotics, footwear changes) than exercise programs. The diabetic foot screen is overdue — please flag anything concerning directly to his GP (Dr. Patel at Chatswood Medical).',
  },
]

// ===== Helper to get practitioner/patient by ID =====

// Helper functions (getPractitioner, getPatient, getReferralByToken, getTimeSlotsForPractitioner)
// are provided by ReferralContext. No exports needed from seed beyond the data constants.
