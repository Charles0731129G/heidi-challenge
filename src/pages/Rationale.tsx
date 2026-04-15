import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/Card'
import { FunnelChart } from '@/components/charts/FunnelChart'
import { IncentiveLoopDiagram } from '@/components/charts/IncentiveLoopDiagram'
import { ArrowLeft, Brain, Target, TrendingUp, Users, Shield, Zap, AlertTriangle, HelpCircle, Lock } from 'lucide-react'

// Evidence tags for intellectual honesty
function EvidenceTag({ type }: { type: 'hypothesis' | 'benchmark' | 'literature' | 'assumption' }) {
  const config = {
    hypothesis: { label: 'Hypothesis', className: 'bg-amber-100 text-amber-700' },
    benchmark: { label: 'Industry Benchmark', className: 'bg-blue-100 text-blue-700' },
    literature: { label: 'Literature', className: 'bg-green-100 text-green-700' },
    assumption: { label: 'Assumption to Test', className: 'bg-slate-100 text-slate-600' },
  }
  const c = config[type]
  return <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${c.className}`}>{c.label}</span>
}

const rootCauses = [
  {
    bucket: 'No Trust Transfer',
    share: 'Est. ~30%',
    evidence: 'hypothesis' as const,
    color: 'border-l-red-400',
    causes: [
      { text: 'Patient receives cold link from a stranger', addressed: true, feature: 'Warm handoff banner with doctor\'s photo + personal message' },
      { text: 'No connection to their own doctor in the experience', addressed: true, feature: 'Doctor\'s face and name on every patient page' },
    ],
  },
  {
    bucket: 'Friction Overload',
    share: 'Est. ~25%',
    evidence: 'literature' as const,
    color: 'border-l-amber-400',
    causes: [
      { text: 'Account creation / login walls', addressed: true, feature: 'Token-based URL + DOB verification — one field, not a registration form' },
      { text: 'Complex calendar widgets, small form fields', addressed: true, feature: 'Large day cards + time buttons, 2-step flow' },
      { text: 'App download required', addressed: true, feature: 'SMS link to web page, no app needed' },
    ],
  },
  {
    bucket: 'Starting-From-Scratch Anxiety',
    share: 'Est. ~20%',
    evidence: 'hypothesis' as const,
    color: 'border-l-blue-400',
    causes: [
      { text: 'Patient fears repeating entire history', addressed: true, feature: '"Dr. X already shared your details" messaging' },
      { text: 'No visibility into what was shared', addressed: true, feature: 'Patient intake review page showing shared information' },
    ],
  },
  {
    bucket: 'Practitioner Disengagement',
    share: 'Est. ~25%',
    evidence: 'hypothesis' as const,
    color: 'border-l-purple-400',
    causes: [
      { text: 'Referring doctor has no visibility post-send', addressed: true, feature: 'Real-time status timeline + quality score' },
      { text: 'Receiving doctor has no context', addressed: true, feature: 'Structured clinical context + private notes' },
      { text: 'No incentive to close the loop', addressed: true, feature: 'Network effect: practitioners who give feedback appear higher in referral suggestions' },
      { text: 'Fear of losing patients to the referral', addressed: true, feature: 'Return loop: explicit "shared patient" messaging' },
    ],
  },
]

const insightTable = [
  { insight: 'Patient has no relationship with receiving practitioner', decision: 'Warm handoff banner with referring doctor\'s face + personal message', outcome: 'Higher link engagement', evidence: 'literature' as const, basis: 'Personal recommendations convert 3-5x higher than anonymous ones (Nielsen Trust Report)', link: '/patient/marg-ot-2026' },
  { insight: 'Account creation kills conversion for older patients', decision: 'Token-based URL + DOB verification (1 field vs full registration)', outcome: 'Lower drop-off at first step', evidence: 'benchmark' as const, basis: 'Each form field reduces completion by ~7% (Baymard Institute). DOB verification balances privacy with minimal friction.', link: '/patient/marg-ot-2026' },
  { insight: 'Calendar widgets confuse older users', decision: 'Large day cards + time buttons, 2-step flow, 56px touch targets', outcome: 'Higher booking completion', evidence: 'literature' as const, basis: 'WCAG touch target guidelines + elderly usability research (Fisk et al.)', link: '/patient/marg-ot-2026/book' },
  { insight: 'Referring doctors write bare-minimum referrals', decision: 'Real-time quality score showing correlation with outcomes', outcome: 'More detailed referrals over time', evidence: 'hypothesis' as const, basis: 'Gamification + immediate feedback loops increase engagement (Deterding 2011)', link: '/refer/new' },
  { insight: 'Referring doctors fear losing patients', decision: '"Shared patient" messaging + return loop + follow-up button', outcome: 'Reduced referral hesitation', evidence: 'hypothesis' as const, basis: 'Addresses self-reported #1 barrier in the brief (71% want to receive, only 19% want to share)', link: '/refer/ref-003' },
  { insight: 'Receiving doctors don\'t close the loop', decision: 'Visible correlation between feedback and incoming referral volume', outcome: 'Higher feedback rate', evidence: 'hypothesis' as const, basis: 'Reciprocity principle + visible business impact makes feedback rational', link: '/receive' },
]

export default function Rationale() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 page-fade-in">
      {/* Back */}
      <Link to="/" className="inline-flex items-center gap-1 text-sm text-slate-400 hover:text-slate-600 mb-8">
        <ArrowLeft className="w-4 h-4" /> Back to Demo
      </Link>

      {/* Section 1: Hero — toned down, more precise */}
      <div className="text-center mb-16">
        <h1 className="text-4xl font-bold text-slate-800 mb-3">
          Design Rationale
        </h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          The 41% referral drop-off is likely not just a UX problem. This document lays out the
          hypothesis that it is a <strong className="text-slate-700">multi-stakeholder incentive alignment failure</strong>,
          the design interventions tested in this prototype, and the assumptions that would need
          validation in production.
        </p>
        <div className="flex items-center justify-center gap-4 mt-6 text-xs">
          <EvidenceTag type="literature" /> <span className="text-slate-400">Published research</span>
          <EvidenceTag type="benchmark" /> <span className="text-slate-400">Industry data</span>
          <EvidenceTag type="hypothesis" /> <span className="text-slate-400">Untested assumption</span>
        </div>
      </div>

      {/* Section 2: Root Cause Analysis */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-2">
          <Brain className="w-5 h-5 text-slate-500" />
          <h2 className="text-2xl font-bold text-slate-800">Root Cause Analysis</h2>
        </div>
        <p className="text-sm text-slate-400 mb-6">
          These proportions are hypothesized based on the brief's description. Actual distribution
          would need to be validated through user interviews and funnel analytics before committing resources.
        </p>

        <div className="space-y-4">
          {rootCauses.map((bucket) => (
            <Card key={bucket.bucket} className={`border-l-4 ${bucket.color}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-slate-800">{bucket.bucket}</h3>
                <div className="flex items-center gap-2">
                  <EvidenceTag type={bucket.evidence} />
                  <span className="text-xs font-medium text-slate-400 bg-slate-100 px-2 py-1 rounded-full">{bucket.share}</span>
                </div>
              </div>
              <div className="space-y-2">
                {bucket.causes.map((cause) => (
                  <div key={cause.text} className="flex items-start gap-2">
                    <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${cause.addressed ? 'bg-green-400' : 'bg-slate-300'}`} />
                    <div>
                      <p className="text-sm text-slate-700">{cause.text}</p>
                      {cause.addressed && (
                        <p className="text-xs text-green-600 font-medium mt-0.5">{cause.feature}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>

        <div className="mt-6 bg-amber-50 border-2 border-amber-200 rounded-2xl p-5">
          <p className="text-base text-amber-800 font-semibold">
            Fixing patient UX addresses the patient-side barriers. But the harder question is:
            why would practitioners change their behavior?
          </p>
          <p className="text-sm text-amber-600 mt-1">
            Without practitioner participation, better UX has no referrals to improve.
            The next section describes three incentive mechanisms designed to make participation
            the rational choice — but each is an <strong>untested hypothesis</strong> that needs validation.
          </p>
        </div>
      </div>

      {/* Section 3: Three Incentive Loops */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-2">
          <Target className="w-5 h-5 text-slate-500" />
          <h2 className="text-2xl font-bold text-slate-800">Three Proposed Incentive Loops</h2>
        </div>
        <p className="text-sm text-slate-400 mb-6">
          Each loop is designed to make cooperation self-interested. The mechanisms draw on
          behavioral economics principles (feedback loops, loss aversion, reciprocity) but their
          effectiveness in this specific healthcare context is unproven.
        </p>
        <IncentiveLoopDiagram />
      </div>

      {/* Section 4: Insight → Decision → Outcome (with evidence basis) */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-2">
          <Zap className="w-5 h-5 text-slate-500" />
          <h2 className="text-2xl font-bold text-slate-800">Design Decisions & Evidence Basis</h2>
        </div>
        <p className="text-sm text-slate-400 mb-6">
          Each design decision links to a specific insight. The "Basis" column shows where the
          reasoning comes from — published research, industry benchmarks, or untested hypotheses.
        </p>
        <div className="space-y-3">
          {insightTable.map((row) => (
            <div key={row.insight} className="bg-white border border-slate-200 rounded-xl p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase mb-1">Insight</p>
                  <p className="text-sm text-slate-700">{row.insight}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase mb-1">Design Decision</p>
                  <p className="text-sm text-slate-700">{row.decision}</p>
                </div>
                <div>
                  <p className="text-[10px] font-semibold text-slate-400 uppercase mb-1">Expected Outcome</p>
                  <p className="text-sm font-medium text-slate-700">{row.outcome}</p>
                  <Link to={row.link} className="text-xs text-primary-500 hover:underline">See in prototype →</Link>
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-slate-100 flex items-start gap-2">
                <EvidenceTag type={row.evidence} />
                <p className="text-xs text-slate-500">{row.basis}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 5: Conversion Funnel */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-5 h-5 text-slate-500" />
          <h2 className="text-2xl font-bold text-slate-800">Projected Conversion Funnel</h2>
        </div>
        <p className="text-sm text-slate-400 mb-4">
          The "After" column represents best-case projections if all design interventions work as hypothesized.
          These are not predictions — they are targets that define what success looks like and how to measure it.
        </p>
        <Card>
          <FunnelChart />
        </Card>
        <div className="mt-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">
            <strong className="text-slate-700">How to validate:</strong> Run the redesigned flow on
            ~200 referrals alongside the existing system (A/B test). Measure open rate, booking rate,
            attendance rate, and time-to-book. The numbers above are what we'd test against, not what we promise.
          </p>
        </div>
      </div>

      {/* Section 6: Mechanism Rigor — answering "but how exactly?" */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-2">
          <HelpCircle className="w-5 h-5 text-slate-500" />
          <h2 className="text-2xl font-bold text-slate-800">Mechanism Details & Edge Cases</h2>
        </div>
        <p className="text-sm text-slate-400 mb-6">
          Concepts are easy. Mechanisms are hard. Here's how each system would actually work
          and what could go wrong.
        </p>

        <div className="space-y-4">
          <Card>
            <h3 className="font-bold text-slate-800 mb-2">Quality Score: How it works, and how it could be gamed</h3>
            <div className="space-y-2 text-sm text-slate-600">
              <p><strong>Scoring:</strong> Length-based proxy for detail (diagnosis: 20pts, history: 15pts, goals: 15pts, etc.). Full points at reasonable thresholds, partial credit for partial effort.</p>
              <p><strong>Who sees it:</strong> Only the referring practitioner sees their own score. It is NOT visible to the receiving practitioner or patient — preventing it from becoming a judgment tool.</p>
              <p><strong>Gaming risk:</strong> A doctor could paste "asdf" 50 times to hit the length threshold. Mitigation options: (1) In v1, accept this — most doctors won't bother gaming a score only they see. (2) In v2, add NLP quality checks (semantic relevance, not just length). (3) The real defense is that the score correlates with outcomes they care about — if they game it, their booking rate won't actually improve.</p>
              <p><strong>Evidence gap:</strong> Whether this specific scoring approach changes behavior is untested. The hypothesis draws on gamification research (Deterding 2011) and EHR completion nudges.</p>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-slate-800 mb-2">Network Effect: What "2.3x more referrals" actually means</h3>
            <div className="space-y-2 text-sm text-slate-600">
              <p><strong>Current state:</strong> The "2.3x" figure in this prototype is a <strong>design target, not a measured result</strong>. It represents the type of correlation we would need to demonstrate for the incentive to work.</p>
              <p><strong>Mechanism:</strong> In production, the referral directory would rank practitioners by "network responsiveness" — a composite of feedback rate, response time, and referral outcome quality. Practitioners who close the loop appear higher in search results when other practitioners are choosing who to refer to.</p>
              <p><strong>Enforcement:</strong> This is not a reward — it's a natural consequence. If Dr. James writes feedback, Dr. Sarah (and others) see he's responsive and refer more patients to him. If he doesn't, he gradually drops in discoverability.</p>
              <p><strong>What could go wrong:</strong> Practitioners might write superficial feedback to game the metric. Mitigation: feedback quality weighting (detailed notes score higher than "seen, all good").</p>
            </div>
          </Card>

          <Card>
            <h3 className="font-bold text-slate-800 mb-2">Return Loop: Is messaging enough to prevent patient loss?</h3>
            <div className="space-y-2 text-sm text-slate-600">
              <p><strong>Honest answer: messaging alone is not enough.</strong> A patient may prefer the new practitioner regardless of what the confirmation page says.</p>
              <p><strong>What the messaging does:</strong> Sets expectations for all three parties. The patient sees "your care with Dr. Sarah continues." The receiving practitioner sees "shared patient." This creates a social contract — not a legal one.</p>
              <p><strong>What would make it stronger:</strong> (1) Automated follow-up scheduling with the referring practitioner after the OT visit. (2) Shared treatment plans that reference the ongoing physio relationship. (3) Referral analytics showing patient return rates — making the data visible to address the fear with evidence.</p>
              <p><strong>What it cannot solve:</strong> If a patient genuinely prefers the new practitioner, that's a good outcome for the patient. The system should make referral feel safe, not make switching impossible.</p>
            </div>
          </Card>
        </div>
      </div>

      {/* Section 7: Privacy & Risk (healthcare-specific) */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-2">
          <Lock className="w-5 h-5 text-slate-500" />
          <h2 className="text-2xl font-bold text-slate-800">Privacy & Risk Considerations</h2>
        </div>
        <p className="text-sm text-slate-400 mb-6">
          This is a healthcare referral system. Token-based access and zero-auth convenience
          create real privacy trade-offs that must be addressed before production.
        </p>

        <div className="space-y-3">
          {[
            {
              risk: 'Token link forwarded to unintended recipient',
              severity: 'High',
              severityColor: 'text-red-600 bg-red-50',
              current: 'No protection — anyone with the link can view clinical details',
              mitigation: 'Time-limited tokens (expire after 72h). One-time-use tokens that lock to first device. SMS verification before showing clinical context (2FA-lite: enter last 4 digits of phone number).',
            },
            {
              risk: 'Patient sees clinical information they weren\'t meant to see',
              severity: 'Medium',
              severityColor: 'text-amber-600 bg-amber-50',
              current: 'The intake review page shows diagnosis, history, treatment, and goals — but NOT the private practitioner note',
              mitigation: 'The private note channel (visible only to receiving practitioner) is already separated in the data model. Patient-visible summary could be further curated by the referring practitioner with a "preview what patient sees" step during referral creation.',
            },
            {
              risk: 'Receiving practitioner\'s private notes accessible by other practitioners',
              severity: 'Medium',
              severityColor: 'text-amber-600 bg-amber-50',
              current: 'Private note from referring practitioner is only visible on the receiving practitioner\'s detail view',
              mitigation: 'Role-based access control in production. Each note has an explicit audience field (patient-visible, practitioner-to-practitioner, self-only).',
            },
            {
              risk: 'Clinical data stored in localStorage (prototype only)',
              severity: 'Low (prototype)',
              severityColor: 'text-slate-600 bg-slate-50',
              current: 'Demo uses localStorage for state persistence',
              mitigation: 'Production would use encrypted server-side storage with audit logging. No clinical data in client-side storage.',
            },
          ].map((item) => (
            <Card key={item.risk}>
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-slate-800 text-sm">{item.risk}</h3>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${item.severityColor}`}>{item.severity}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="font-semibold text-slate-500 mb-1">Current (prototype)</p>
                  <p className="text-slate-600">{item.current}</p>
                </div>
                <div>
                  <p className="font-semibold text-slate-500 mb-1">Production mitigation</p>
                  <p className="text-slate-600">{item.mitigation}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Section 8: What we don't know */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-2">
          <AlertTriangle className="w-5 h-5 text-amber-500" />
          <h2 className="text-2xl font-bold text-slate-800">What We Don't Know</h2>
        </div>
        <p className="text-sm text-slate-400 mb-6">
          Intellectual honesty about what this prototype proves and what it doesn't.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-green-200 bg-green-50">
            <h3 className="font-bold text-green-800 mb-2">What this prototype demonstrates</h3>
            <ul className="space-y-1.5 text-sm text-green-700">
              <li>A complete end-to-end flow is buildable with no new infrastructure</li>
              <li>The UX can be made accessible for older, non-tech-savvy users</li>
              <li>Incentive mechanisms can be woven into the product without extra steps for practitioners</li>
              <li>The three stakeholder perspectives can be unified in a single system</li>
              <li>Clinical context can be structured without being burdensome</li>
            </ul>
          </Card>
          <Card className="border-amber-200 bg-amber-50">
            <h3 className="font-bold text-amber-800 mb-2">What requires real-world validation</h3>
            <ul className="space-y-1.5 text-sm text-amber-700">
              <li>Whether the quality score actually changes practitioner behavior</li>
              <li>Whether "shared patient" messaging reduces referral hesitation</li>
              <li>Whether network effect metrics drive feedback completion</li>
              <li>The actual root cause distribution of the 41% drop-off</li>
              <li>Whether older patients can complete the booking flow unassisted</li>
              <li>Privacy model acceptability with real practitioners and compliance teams</li>
            </ul>
          </Card>
        </div>
      </div>

      {/* Section 9: Why participation scales — toned down */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <Users className="w-5 h-5 text-slate-500" />
          <h2 className="text-2xl font-bold text-slate-800">Why Participation Could Scale</h2>
        </div>
        <p className="text-slate-500 mb-6">
          If the incentive mechanisms work as hypothesized, each stakeholder has a self-interested
          reason to participate. The system doesn't depend on altruism.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="border-blue-200 bg-blue-50">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-blue-500" />
              <h3 className="font-bold text-blue-800">Referring Practitioner</h3>
            </div>
            <ul className="space-y-1.5 text-sm text-blue-700">
              <li>Sees outcomes — validates clinical judgment</li>
              <li>Patients return — reduces referral hesitation</li>
              <li>Quality score — immediate feedback on referral detail</li>
            </ul>
          </Card>
          <Card className="border-purple-200 bg-purple-50">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-purple-500" />
              <h3 className="font-bold text-purple-800">Receiving Practitioner</h3>
            </div>
            <ul className="space-y-1.5 text-sm text-purple-700">
              <li>Gets context — better prepared for first appointment</li>
              <li>Feedback correlates with discoverability</li>
              <li>Clear "shared patient" boundaries</li>
            </ul>
          </Card>
          <Card className="border-green-200 bg-green-50">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-green-500" />
              <h3 className="font-bold text-green-800">Patient</h3>
            </div>
            <ul className="space-y-1.5 text-sm text-green-700">
              <li>Trusts the referral — sees their doctor's face</li>
              <li>Verifies DOB, books in 3 taps — no account</li>
              <li>Doesn't start from scratch — details pre-shared</li>
            </ul>
          </Card>
        </div>

        <div className="mt-8 bg-slate-800 rounded-2xl p-6 text-center">
          <p className="text-lg text-white font-semibold">
            The goal isn't a better booking page.
          </p>
          <p className="text-slate-300 mt-2">
            It's a system where cooperation is the rational choice — but that hypothesis
            needs to be validated with real practitioners and real patients.
          </p>
        </div>
      </div>

      {/* Back to demo */}
      <div className="text-center pb-8">
        <Link to="/">
          <span className="text-primary-600 font-semibold hover:underline">← Back to Demo</span>
        </Link>
      </div>
    </div>
  )
}
