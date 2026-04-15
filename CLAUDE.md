# Pathway Referral System — Prototype

## Project Overview

Heidi intern program challenge — Project 2: Referral Infrastructure That Actually Converts.

Pathway is a platform for allied health practitioners. The current referral system is broken:
- 41% of referred patients never book
- Referring practitioners lose visibility after sending
- Receiving practitioners get "blind" referrals with no context
- Patients feel like they're starting from scratch

**Goal**: Redesign referrals to materially increase booked rate and feel like continuity of care.

**Key constraint**: Many patients are older or not tech-savvy. No app downloads or account creation.

## Tech Stack

- **Vite + React 19** (TypeScript)
- **Tailwind CSS v4** (via `@tailwindcss/vite` plugin)
- **React Router v7** for routing
- **Radix UI** primitives for accessible components
- **Lucide React** for icons
- **date-fns** for date formatting
- **clsx + tailwind-merge** for class composition

**No backend** — all data is mock/local state via React Context.

## Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run lint     # ESLint
npm run preview  # Preview production build
```

## Directory Structure

```
src/
├── app/                    # (future) page-level components by route
├── components/
│   ├── ui/                 # Shared UI primitives (Button, Card, Badge, Avatar)
│   ├── referral/           # Business components (WarmHandoffBanner, StatusTimeline, etc.)
│   ├── layout/             # Nav, headers, DemoSwitcher
│   └── demo/               # DemoHub, GuidedWalkthrough
├── context/                # React Context providers (ReferralContext)
├── data/                   # Mock data (practitioners, patients, referrals, time slots)
├── lib/                    # Utilities (cn(), formatters, constants)
├── types/                  # TypeScript interfaces
└── App.tsx                 # Router + Context providers
```

## Three User Flows

### 1. Referring Practitioner (`/refer/*`)
- Dashboard with active referrals + stats
- Multi-step referral creation wizard (patient → clinical context → personal message → send)
- Individual referral tracking with StatusTimeline

### 2. Patient (`/patient/:token/*`)
- Warm landing page (referring doctor's photo + personal message)
- One-tap booking (large day cards → time slots → confirm)
- Confirmation page with calendar download
- Pre-filled intake review ("what your doctor shared")
- **Design for 70-year-olds**: 18px+ base font, 56px buttons, no hover-only interactions, phone fallback

### 3. Receiving Practitioner (`/receive/*`)
- Inbox with incoming referrals (filterable by urgency/status)
- Full clinical context view before appointment
- Feedback form → closes the loop back to referring practitioner

## Design System

### Colors (defined in `src/index.css` @theme)
- **Primary**: Trust blue (#3b82f6 scale) — main actions, links
- **Success**: Green (#22c55e) — confirmations, booked status
- **Warning**: Amber (#f59e0b) — attention needed
- **Urgent**: Red (#ef4444) — urgent referrals
- **Warm**: Soft yellow — patient-facing warmth
- **Slate**: Neutral gray scale — text, borders, backgrounds

### Accessibility Requirements
- All touch targets: minimum 44px (56px for patient primary CTAs)
- Patient pages: 18px base font, max-w-md centered layout
- Focus-visible outlines on all interactive elements
- No hover-only interactions
- Phone number fallback on every patient page
- WCAG AA contrast (4.5:1 normal text, 3:1 large text)

### Component Patterns
- `<Button variant="patient">` — full-width, 56px height, extra large text
- `<Card variant="warm">` — blue gradient background for trust-building elements
- `<StatusBadge status="booked">` — color-coded referral status
- `<Avatar name="Dr. Sarah">` — fallback to initials with deterministic color

## Key Data Types (see `src/types/index.ts`)

- `Practitioner` — id, name, title, clinic, specialties
- `Patient` — id, name, phone, DOB, conditions, isNotTechSavvy flag
- `Referral` — full lifecycle: draft → sent → viewed → booked → confirmed → completed → feedback_sent
- `ClinicalContext` — diagnosis, history, treatment, goals, requests, urgency
- `TimeSlot` — date, time, availability

## Behavioral Design Rationale

| Problem | Solution | Behavioral Lever |
|---------|----------|-----------------|
| Patient doesn't book | Warm landing page with doctor's photo + personal message | Trust transfer |
| Must create account | Token-based URL, no login | Friction removal |
| "Starting from scratch" anxiety | "Dr. X already shared your details" messaging | Anxiety reduction |
| Complex booking UI | Large day cards + time buttons, 2 steps | Cognitive load reduction |
| Referring doctor disengaged | Real-time status timeline + metrics | Feedback loops |
| Blind referral | Structured clinical context form | Information asymmetry removal |

## State Management

Using React Context (`src/context/ReferralContext.tsx`) with `useReducer`.
- Single source of truth for all referrals, practitioners, patients
- `currentPersona` state for DemoSwitcher
- Optional localStorage persistence for demo continuity across refreshes
- All three views read from the same state — creating a referral in `/refer` immediately appears in `/receive`

## Import Aliases

`@/*` maps to `./src/*` (configured in tsconfig.json + vite.config.ts)

```tsx
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { Referral } from '@/types'
```
