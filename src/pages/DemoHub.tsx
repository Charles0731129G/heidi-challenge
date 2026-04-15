import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Stethoscope, User, Inbox, ArrowRight, TrendingDown, TrendingUp, Play } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { GuidedWalkthrough } from '@/components/demo/GuidedWalkthrough'
import { FunnelChart } from '@/components/charts/FunnelChart'
import { cn } from '@/lib/utils'

const personas = [
  {
    to: '/refer',
    icon: <Stethoscope className="w-8 h-8" />,
    title: 'Referring Practitioner',
    name: 'Dr. Sarah Chen — Physiotherapist',
    description: 'Create referrals with clinical context, track patient progress, see outcomes.',
    color: 'bg-blue-50 border-blue-200 hover:border-blue-400',
    iconBg: 'bg-blue-100 text-blue-600',
  },
  {
    to: '/patient/marg-ot-2026',
    icon: <User className="w-8 h-8" />,
    title: 'Patient',
    name: 'Margaret Chen — Age 72',
    description: 'Experience a warm referral: familiar face, quick verification, simple booking.',
    color: 'bg-green-50 border-green-200 hover:border-green-400',
    iconBg: 'bg-green-100 text-green-600',
  },
  {
    to: '/receive',
    icon: <Inbox className="w-8 h-8" />,
    title: 'Receiving Practitioner',
    name: 'Dr. James Wong — Occupational Therapist',
    description: 'See full clinical context before the appointment, close the loop with feedback.',
    color: 'bg-purple-50 border-purple-200 hover:border-purple-400',
    iconBg: 'bg-purple-100 text-purple-600',
  },
]

export default function DemoHub() {
  const [walkthroughOpen, setWalkthroughOpen] = useState(false)

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-primary-50 text-primary-600 rounded-full text-sm font-medium mb-4">
            Heidi Intern Challenge — Project 2
          </div>
          <h1 className="text-4xl font-bold text-slate-800 mb-3">
            Pathway Referral Redesign
          </h1>
          <p className="text-lg text-slate-500 max-w-xl mx-auto mb-6">
            Turning broken referrals into continuity of care.
          </p>

          {/* Guided Walkthrough CTA */}
          <Button
            size="lg"
            onClick={() => setWalkthroughOpen(true)}
            className="shadow-lg shadow-primary-200"
          >
            <Play className="w-5 h-5 mr-2" /> Start Guided Walkthrough
          </Button>
          <p className="text-xs text-slate-400 mt-2">
            7 steps · See the full end-to-end flow with design annotations
          </p>
          <Link to="/rationale" className="inline-block mt-3">
            <Button variant="outline" size="md">
              Read the Design Rationale
            </Button>
          </Link>
          <p className="text-xs text-slate-400 mt-1">
            Root cause analysis + incentive architecture + why 80% would opt in
          </p>
        </div>

        {/* Problem stats */}
        <div className="grid grid-cols-2 gap-4 mb-10">
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <TrendingDown className="w-5 h-5 text-red-500" />
              <span className="text-3xl font-bold text-red-600">41%</span>
            </div>
            <p className="text-sm text-slate-500">patients never book</p>
            <p className="text-xs text-slate-400 mt-0.5">Current drop-off rate</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-1">
              <TrendingUp className="w-5 h-5 text-green-500" />
              <span className="text-3xl font-bold text-green-600">85%+</span>
            </div>
            <p className="text-sm text-slate-500">target booked rate</p>
            <p className="text-xs text-slate-400 mt-0.5">With redesigned flow</p>
          </div>
        </div>

        {/* Or explore freely */}
        <p className="text-sm text-slate-400 text-center mb-4 font-medium">
          Or explore each perspective freely:
        </p>

        {/* Persona cards */}
        <div className="space-y-4 mb-10">
          {personas.map((p) => (
            <Link
              key={p.to}
              to={p.to}
              className={cn('block rounded-2xl border-2 p-5 transition-all', p.color)}
            >
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${p.iconBg}`}>
                  {p.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
                        {p.title}
                      </p>
                      <h3 className="text-lg font-bold text-slate-800 mt-0.5">{p.name}</h3>
                    </div>
                    <ArrowRight className="w-5 h-5 text-slate-300 flex-shrink-0" />
                  </div>
                  <p className="text-sm text-slate-500 mt-1">{p.description}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Key design decisions */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Why This Changes Behavior, Not Just Tracking</h2>
          <div className="space-y-3">
            {[
              { lever: 'Trust Transfer', desc: "Patient sees their doctor's face and personal message — not a cold system notification" },
              { lever: 'Minimal Friction', desc: 'No app, no password, no account. SMS link → verify DOB → book. One field, not a registration form' },
              { lever: 'Anxiety Reduction', desc: '"Your doctor already shared your details" — removes fear of starting from scratch' },
              { lever: 'Feedback Loop', desc: 'Referring doctor sees outcomes → writes better referrals → receiving doctor is better prepared' },
              { lever: 'Accessibility First', desc: 'Designed for 70-year-olds: large buttons, phone fallback, minimal cognitive load' },
            ].map((item) => (
              <div key={item.lever} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-primary-400 mt-2 flex-shrink-0" />
                <div>
                  <span className="font-semibold text-slate-700">{item.lever}:</span>{' '}
                  <span className="text-slate-500">{item.desc}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Drop-off analysis — visual funnel */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 mt-4">
          <h2 className="text-lg font-bold text-slate-800 mb-4">Where Drop-Off Is Reduced</h2>
          <FunnelChart />
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-slate-400">
          Built for the Heidi Intern Program Challenge · April 2026
        </div>
      </div>

      {/* Guided walkthrough overlay */}
      <GuidedWalkthrough isOpen={walkthroughOpen} onClose={() => setWalkthroughOpen(false)} />
    </div>
  )
}
