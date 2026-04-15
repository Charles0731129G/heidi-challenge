# Design Rationale — Pathway Referral Redesign

**Heidi Intern Program · Project 2: Referral Infrastructure That Actually Converts**
Author: Yifan Wang · Date: 2026-04-15

---

## 0. TL;DR

Pathway's 41% drop-off is **not just a patient UX problem**. It is the visible symptom of a three-sided incentive mismatch:

- **Patients** feel cold-handed-off to a stranger and asked to start from scratch.
- **Referring practitioners** can't see what happens after "send" and fear losing the patient.
- **Receiving practitioners** get context-free referrals and have no reason to close the loop.

A prettier booking page cannot fix a system where no one has a reason to cooperate. This prototype therefore redesigns the referral as **a shared artifact across three stakeholders**, with cooperation made the rational choice through feedback loops, discoverability, and trust transfer.

Every claim in this document is tagged:
- 📚 **Literature** — published research
- 📊 **Benchmark** — industry data
- 💡 **Hypothesis** — untested, would need validation

---

## 1. Problem Framing

### 1.1 The visible metric
41% of referred patients never book. The current system tracks referrals but does not improve conversion or continuity.

### 1.2 Root-cause decomposition (hypothesized)

| Bucket | Estimated share 💡 | Who owns it |
|---|---|---|
| No trust transfer — patient receives a cold link from a stranger | ~30% | Patient |
| Friction overload — accounts, calendars, form fields, app downloads | ~25% | Patient |
| "Starting-from-scratch" anxiety — fear of repeating history | ~20% | Patient |
| Practitioner disengagement — no visibility, no incentive, fear of losing the patient | ~25% | Both practitioners |

These proportions are a **starting hypothesis derived from the brief**, not measured values. A real rollout should confirm them with funnel analytics + user interviews before committing engineering resources.

### 1.3 Why UX alone is insufficient
Even a perfect booking page cannot convert a referral that was never written with effort, never followed up on, or never closed. The practitioner side sets the **ceiling** of what patient UX can achieve.

---

## 2. Design Principles

| Principle | What it means in practice |
|---|---|
| **Trust transfer over rebranding** | Every patient screen leads with the referring doctor's photo and personal message, not Pathway's logo. |
| **Friction removal over feature addition** | No account, no app, no login. Token-based URL + DOB as a single verification field. |
| **Make cooperation the rational choice** | Practitioners benefit individually from every behavior the system wants to encourage. No altruism required. |
| **Designed for a 72-year-old in pain** | 18px base font, 56px primary CTAs, no hover-only interactions, phone fallback on every page. |
| **Intellectual honesty over bold claims** | Evidence tags distinguish literature, benchmarks, and hypotheses. Numbers are framed as targets, not promises. |

---

## 3. Three Interconnected Flows

### 3.1 Referring practitioner (`/refer/*`)
- **Dashboard** with live status, booking rate, and quality-score trend.
- **4-step creation wizard**: patient → clinical context → recipient → personal message.
- **Real-time quality score** on the clinical-context form — a personal nudge, not a public grade.
- **Feedback inbox** — sees the receiving practitioner's notes and outcomes after the visit.

### 3.2 Patient (`/patient/:token/*`)
- **Warm landing page**: referring doctor's avatar, name, and personal message above the fold.
- **DOB verification** — one field, stand-in for proper identity before showing clinical data.
- **Two-tap booking**: large day cards → time slot buttons → confirm. No calendar widget.
- **"Your doctor already shared your details"** messaging throughout to cut anxiety.
- **Phone fallback** prominent on every page for non-digital patients.

### 3.3 Receiving practitioner (`/receive/*`)
- **Inbox** filtered by urgency and status.
- **Structured clinical context** — diagnosis, history, treatment, goals, requests.
- **Private practitioner-to-practitioner note** channel (never exposed to patient).
- **Feedback form** — outcome + message back to referring doctor, closing the loop.

---

## 4. Three Incentive Loops (the load-bearing part)

Each loop is designed so that the behavior the system wants is the same behavior that is personally rational for the actor.

### 4.1 Quality Score → Better referrals 💡
- **Who sees it**: only the referring practitioner, only their own score. Never shown to receivers or patients — this prevents it from becoming a judgment tool.
- **Mechanism**: a length-weighted proxy across diagnosis, history, goals, and specific requests, visible in real time during referral creation.
- **Why they engage**: the score correlates with their own booking outcomes in the dashboard. Feedback loop is **immediate and self-interested**.
- **Gaming risk**: a doctor could paste gibberish to hit thresholds. Accepted in v1 because only they see the score; v2 could add semantic checks.
- **Evidence basis**: gamification + immediate feedback increases engagement (Deterding 2011 📚); real effect in this context is unproven 💡.

### 4.2 Network-effect Discoverability → Feedback completion 💡
- **Mechanism**: in production, the "find a practitioner" directory ranks recipients by **network responsiveness** — a composite of feedback rate, response time, and outcome quality.
- **Consequence**: practitioners who close the loop appear higher when others are choosing whom to refer to. Not a reward, a natural consequence.
- **Why it scales**: reciprocity is turned into visible business impact. Feedback stops being volunteer work.
- **Evidence basis**: reciprocity principle 📚 + marketplace ranking design 📊. The "2.3x" figure in the prototype is a **design target**, not a measured result.

### 4.3 "Shared Patient" Return Loop → Reduced referral hesitation 💡
- **The problem**: 71% of practitioners want to receive referrals; only 19% want to send. The gap is fear of losing the patient.
- **Mechanism**: explicit "shared patient" language on patient confirmation and receiver view. Both practitioners see the same patient arc; neither owns it alone.
- **Honest limitation**: messaging alone is not enough. A stronger version would add scheduled follow-ups with the referring practitioner and shared treatment plans.
- **What it cannot fix**: if a patient genuinely prefers the new practitioner, that is a good outcome for the patient. The system should make referrals feel *safe*, not make switching *impossible*.

---

## 5. Insight → Decision → Evidence Basis

| Insight | Design decision | Evidence |
|---|---|---|
| Patient has no relationship with receiving practitioner | Warm handoff banner with referring doctor's face + personal message | 📚 Personal recommendations convert 3–5x higher than anonymous ones (Nielsen Trust Report) |
| Account creation kills conversion for older patients | Token-based URL + single DOB field, no registration | 📊 Each form field reduces completion by ~7% (Baymard Institute) |
| Calendar widgets confuse older users | Large day cards + time buttons, 2-step flow, 56px touch targets | 📚 WCAG touch target guidelines + elderly usability research (Fisk et al.) |
| Referring doctors write minimal referrals | Private real-time quality score tied to their own booking metrics | 💡 Gamification + immediate feedback (Deterding 2011) — effect unproven in this context |
| Referring doctors fear losing patients | "Shared patient" messaging + follow-up button + return loop | 💡 Addresses the self-reported #1 barrier (71% receive vs 19% send) |
| Receiving doctors don't close the loop | Feedback behavior feeds directly into referral discoverability | 💡 Reciprocity + visible business impact |

---

## 6. Projected Conversion Funnel

These are **targets that define what success looks like**, not predictions.

| Funnel stage | Before | After (target) | Design intervention |
|---|---|---|---|
| SMS received → link opened | 72% | 90%+ | Personal message from trusted doctor in the SMS body |
| Link opened → booking started | 55% | 82%+ | Warm landing page with doctor's face, single CTA |
| Booking started → completed | 48% | 78%+ | 2-step flow, large touch targets, no form fields |
| Booked → attended | 42% | 72%+ | Calendar download, "what to bring", continuity messaging |

**Validation plan**: run the redesigned flow on ~200 referrals alongside the existing system (A/B). Measure open rate, booking rate, attendance, and time-to-book. These numbers are what we'd test against, not what we promise.

---

## 7. Accessibility & Inclusivity Decisions

Designed for **Margaret, 72, anxious, in pain, not confident with technology**:

- 18px+ base font on all patient pages.
- 56px minimum height for patient primary CTAs; 44px for all other interactive elements.
- No hover-only interactions; everything works with tap.
- No calendar widgets — replaced with large day cards.
- Phone number on every patient page (one tap to call).
- Staggered animations — content arrives progressively, not all at once.
- WCAG AA contrast (4.5:1 for normal text).
- No account creation — token-based URL access.

---

## 8. Privacy & Risk Considerations

This is a healthcare system. Zero-auth convenience creates real trade-offs.

| Risk | Severity | Prototype status | Production mitigation |
|---|---|---|---|
| Token link forwarded to unintended recipient | High | Anyone with the link can view clinical details | Time-limited tokens (72h expiry), one-time-use, device-lock after first open, 2FA-lite (last 4 of phone) |
| Patient sees clinical info they weren't meant to see | Medium | Intake review shows diagnosis/history/goals but NOT the private practitioner note | "Preview what the patient sees" step during referral creation |
| Private practitioner note leaks to wrong audience | Medium | Data-model separation between patient-visible and practitioner-only | Role-based access control with explicit audience tags on every note |
| Clinical data in `localStorage` | Low (prototype only) | Used for demo persistence across refresh | Encrypted server-side storage with audit logging; no PHI on client |

Privacy is load-bearing: if practitioners and compliance teams don't trust the model, nothing else matters.

---

## 9. What This Prototype Proves vs. What Still Needs Validation

### ✅ What the prototype demonstrates
- The full end-to-end flow is buildable with no new infrastructure.
- Patient UX can be made usable for older, non-tech-savvy users.
- Incentive mechanisms can be woven into the product without extra practitioner steps.
- Three stakeholder perspectives can be unified in a single state model.
- Structured clinical context can be collected without feeling burdensome.

### ⚠️ What requires real-world validation
- Whether the quality score actually changes practitioner behavior.
- Whether "shared patient" messaging meaningfully reduces referral hesitation.
- Whether network-effect metrics actually drive feedback completion.
- The real distribution of the 41% drop-off across the four root-cause buckets.
- Whether older patients can complete the booking flow unassisted.
- Privacy model acceptability with real practitioners and compliance teams.

---

## 10. From Prototype to Production

| Prototype | Production |
|---|---|
| Mock data in `seed.ts` | PostgreSQL + versioned API |
| `localStorage` state | Server-side state with real-time sync |
| Simulated SMS | Twilio / MessageBird gateway |
| Plain token in URL | Signed JWTs with expiry + device binding |
| No auth | OAuth for practitioners; token + DOB + 2FA-lite for patients |
| Static time slots | Calendar integration (Cliniko, Nookal, etc.) |
| Client-side SPA | Next.js / Remix with SSR |
| Demo persona switcher | Role-based access control |

---

## 11. Closing

> The goal isn't a better booking page.
> It's a system where cooperation is the rational choice — for the patient, the referring doctor, and the receiving doctor alike.
>
> That hypothesis still has to be earned with real users. This prototype is the **testable version of the argument**, not the conclusion.

---

*See the interactive version of this rationale in the app at `/rationale`, and the end-to-end flow at `/` → "Start Guided Walkthrough".*
