# Pathway Referral Redesign

**Heidi Intern Program — Project 2: Referral Infrastructure That Actually Converts**

A working prototype that redesigns the allied health referral system to materially increase booking rates and make referrals feel like continuity of care, not a cold handoff.

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and click **"Start Guided Walkthrough"** for the full annotated tour.

## The Problem

| Metric | Current State |
|--------|--------------|
| 41% of referred patients never book | Cold SMS/fax with a clinic name |
| Referring practitioners lose visibility | "Fire and forget" — no tracking |
| Receiving practitioners get blind referrals | No clinical context before appointment |
| Patients feel like starting from scratch | Must repeat entire history at new clinic |

Pathway's current system tracks referrals but **does not improve conversion or experience**.

## The Solution: Three Interconnected Flows

### 1. Referring Practitioner (`/refer`)
- **Dashboard** with live referral tracking and booking rate metrics
- **4-step creation wizard**: Patient → Clinical Context → Select Practitioner → Personal Message
- **StatusTimeline** showing real-time lifecycle of each referral
- **Feedback loop**: sees receiving practitioner's notes and outcomes

### 2. Patient Experience (`/patient/:token`)
- **Warm landing page** with referring doctor's photo and personal message
- **Two-tap booking**: large day cards → time slots → confirm (designed for 70-year-olds)
- **No account creation, no app download, no login** — SMS link only
- **"Your doctor already shared your details"** messaging to reduce anxiety
- **Phone number fallback** on every page for non-digital patients

### 3. Receiving Practitioner (`/receive`)
- **Structured clinical context** before the appointment: diagnosis, history, goals, specific requests
- **Private practitioner-to-practitioner notes** (not visible to patient)
- **Feedback form** to close the loop: outcome status + message back to referring doctor

## Where Drop-Off Is Reduced

| Funnel Stage | Before | After (Projected) | Design Intervention |
|-------------|--------|-------------------|-------------------|
| SMS Received → Link Opened | 72% | 90%+ | Personal message from trusted doctor in SMS |
| Link Opened → Booking Started | 55% | 82%+ | Warm landing page with doctor's face, single CTA |
| Booking Started → Completed | 48% | 78%+ | Large touch targets, 2-step flow, no form fields |
| Booked → Attended | 42% | 72%+ | Calendar download, "what to bring", continuity messaging |

## How Context Is Preserved

```
Dr. Sarah (Referring)
  │
  ├─ Creates structured clinical context:
  │   - Primary diagnosis
  │   - Relevant history
  │   - Current treatment
  │   - Goals for this referral
  │   - Specific requests
  │   - Urgency level
  │
  ├─ Writes personal message to patient
  │   (shown on warm landing page)
  │
  ├─ Adds private note to receiving practitioner
  │   (not visible to patient)
  │
  ▼
Patient (Margaret)
  │
  ├─ Sees doctor's face and personal message → TRUST
  ├─ Books in 2 taps → LOW FRICTION
  ├─ Sees "details already shared" → LOW ANXIETY
  │
  ▼
Dr. James (Receiving)
  │
  ├─ Sees full clinical context before appointment
  ├─ Reads private practitioner note
  ├─ After visit: marks outcome + sends feedback
  │
  ▼
Dr. Sarah sees outcome → writes better referrals → VIRTUOUS CYCLE
```

## How The Loop Is Closed

1. **Referral created** → Status: `sent`
2. **Patient opens link** → Status: `viewed` (auto-detected)
3. **Patient books** → Status: `booked` (slot selected)
4. **Appointment happens** → Receiving practitioner clicks "Mark as Seen" → Status: `completed`
5. **Feedback sent** → Receiving practitioner fills outcome + notes → Status: `feedback_sent`
6. **Referring practitioner** sees feedback on their dashboard, including:
   - Outcome (seen / ongoing / discharged / re-referred)
   - Clinical notes from the visit
   - Personal message from receiving practitioner

## Why This Changes Behavior, Not Just Tracking

| Behavioral Lever | Mechanism | Evidence |
|-----------------|-----------|----------|
| **Trust Transfer** | Patient sees their own doctor's photo and personal message | People act on trusted recommendations at 3-5x the rate of anonymous ones |
| **Friction Removal** | No app, no account, no login — SMS to booked in 2 taps | Each additional step in a funnel loses 20-40% of users |
| **Anxiety Reduction** | "Your details have been shared" explicit messaging | Reduces the #1 patient barrier: fear of repeating everything |
| **Cognitive Load** | Day cards instead of calendar widgets, 56px buttons | Designed for stressed, elderly, not-tech-savvy users |
| **Commitment Devices** | Calendar download creates a "social contract" with the appointment | Calendar entries reduce no-show rates by 15-25% |
| **Feedback Loops** | Referring practitioners see outcomes → improve future referrals | Behavioral economics: visibility of results drives engagement |
| **Phone Fallback** | Every patient page has a prominent phone number | Ensures non-digital patients can still complete the flow |

## Accessibility Design Decisions

This prototype is designed for a **72-year-old who may be anxious, in pain, and not confident with technology**:

- **18px+ base font size** on all patient-facing pages
- **56px minimum height** for primary call-to-action buttons
- **44px minimum touch targets** for all interactive elements
- **No hover-dependent interactions** — everything works with tap only
- **No calendar widgets** — replaced with large, tappable day cards
- **Phone number on every page** — always one tap to call
- **High contrast** — WCAG AA compliant (4.5:1 for normal text)
- **No account creation** — token-based URL access
- **Staggered animations** — content loads progressively, not all at once

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| Vite + React 19 | Fast build, modern framework |
| TypeScript | Type safety across all components |
| Tailwind CSS v4 | Utility-first styling with custom healthcare theme |
| React Router v7 | Client-side routing for SPA |
| Radix UI | Accessible component primitives |
| Lucide React | Consistent, lightweight icons |
| date-fns | Date formatting |
| React Context + useReducer | Global state with localStorage persistence |

**No backend required** — all data is mock/seeded for demonstration.

## Project Structure

```
src/
├── components/
│   ├── ui/          Button, Card, Badge, Avatar
│   ├── referral/    WarmHandoffBanner, StatusTimeline
│   ├── layout/      DemoSwitcher (persona toggle)
│   └── demo/        GuidedWalkthrough
├── context/         ReferralContext (global state)
├── data/            seed.ts (mock practitioners, patients, referrals)
├── pages/
│   ├── patient/     Landing, Booking, Confirmed, Intake
│   ├── refer/       Dashboard, New (wizard), Detail
│   └── receive/     Inbox, Detail (with feedback form)
├── types/           TypeScript interfaces
└── lib/             Utilities
```

## What Would Change in Production

| Prototype | Production |
|-----------|-----------|
| Mock data in seed.ts | PostgreSQL + API backend |
| localStorage state | Server-side state + real-time sync |
| Simulated SMS | Twilio/MessageBird SMS gateway |
| Token in URL | Signed JWT tokens with expiry |
| No authentication | OAuth for practitioners, token-only for patients |
| Static time slots | Real calendar integration (Cliniko, Nookal, etc.) |
| Client-side only | Next.js/Remix with SSR for SEO + performance |
| Demo persona switcher | Role-based access control |

---

Built for the Heidi Intern Program Challenge, April 2026.
