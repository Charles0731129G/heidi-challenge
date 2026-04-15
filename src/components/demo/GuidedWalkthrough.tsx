import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { X, ArrowRight, ArrowLeft, Lightbulb, TrendingDown, Smartphone, Eye, ShieldCheck, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'

interface WalkthroughStep {
  title: string
  description: string
  insight: string
  icon: React.ReactNode
  navigateTo: string
  highlightColor: string
}

const steps: WalkthroughStep[] = [
  {
    title: 'The Problem: 41% Never Book',
    description: "Today's referrals are cold handoffs — a fax or SMS with a clinic name. Patients feel abandoned. Referring practitioners lose visibility. Receiving practitioners get no context.",
    insight: 'Drop-off happens because there is no trust transfer. The patient has no reason to follow through on a stranger\'s name.',
    icon: <TrendingDown className="w-6 h-6" />,
    navigateTo: '/',
    highlightColor: 'bg-red-50 border-red-200',
  },
  {
    title: 'Step 1: Practitioner Creates a Rich Referral',
    description: 'Dr. Sarah fills in structured clinical context — diagnosis, history, treatment goals — and writes a personal message to her patient. She also adds a private note for the receiving practitioner.',
    insight: 'Structured context replaces "blind referrals". The personal message is the behavioral lever — patients act on trusted recommendations.',
    icon: <Lightbulb className="w-6 h-6" />,
    navigateTo: '/refer/new',
    highlightColor: 'bg-blue-50 border-blue-200',
  },
  {
    title: 'Step 2: Patient Gets a Warm SMS Link',
    description: "Margaret receives an SMS with a link. No app download. No account creation. She verifies her identity with her date of birth (one field), then sees Dr. Sarah's face and a personal message.",
    insight: "DOB verification protects clinical data without creating account friction. After one field, trust transfer kicks in: the patient sees their own doctor's face — not a cold notification.",
    icon: <Smartphone className="w-6 h-6" />,
    navigateTo: '/patient/marg-ot-2026',
    highlightColor: 'bg-green-50 border-green-200',
  },
  {
    title: 'Step 3: Two-Tap Booking for All Ages',
    description: 'Large day cards (not a calendar widget). Large time buttons. Two steps: pick a day, pick a time. Minimum 56px touch targets. Phone fallback on every screen.',
    insight: 'Designed for a 70-year-old on a phone. Every removed step doubles conversion. Calendar widgets and form fields are where most health booking flows fail.',
    icon: <Eye className="w-6 h-6" />,
    navigateTo: '/patient/marg-ot-2026/book',
    highlightColor: 'bg-amber-50 border-amber-200',
  },
  {
    title: 'Step 4: "You Won\'t Start From Scratch"',
    description: 'Confirmation page explicitly tells the patient: "Dr. James already has your details from Dr. Sarah." They can view exactly what was shared. Calendar download reduces no-shows.',
    insight: 'Anxiety reduction: the #1 patient fear is repeating everything. Showing them the information has already been transferred removes this barrier.',
    icon: <ShieldCheck className="w-6 h-6" />,
    navigateTo: '/patient/marg-ot-2026/confirmed',
    highlightColor: 'bg-green-50 border-green-200',
  },
  {
    title: 'Step 5: Receiving Practitioner Sees Full Context',
    description: 'Dr. James opens the referral and sees: diagnosis, history, treatment, goals, specific requests — plus a private note from Dr. Sarah about things to watch for.',
    insight: 'No more "blind referrals". Better preparation → better first appointment → better patient experience → more referrals from the network.',
    icon: <Eye className="w-6 h-6" />,
    navigateTo: '/receive',
    highlightColor: 'bg-purple-50 border-purple-200',
  },
  {
    title: 'Step 6: The Loop is Closed',
    description: 'After the visit, Dr. James marks the appointment complete and sends feedback: outcome, notes, and a message back to Dr. Sarah. She sees it on her dashboard.',
    insight: 'Feedback loops change behavior over time. Referring practitioners who see outcomes write better referrals. The system gets smarter with use.',
    icon: <MessageSquare className="w-6 h-6" />,
    navigateTo: '/refer/ref-003',
    highlightColor: 'bg-purple-50 border-purple-200',
  },
]

interface Props {
  isOpen: boolean
  onClose: () => void
}

export function GuidedWalkthrough({ isOpen, onClose }: Props) {
  const [currentStep, setCurrentStep] = useState(0)
  const navigate = useNavigate()

  if (!isOpen) return null

  const step = steps[currentStep]

  function goToStep(index: number) {
    setCurrentStep(index)
    navigate(steps[index].navigateTo)
  }

  function handleNext() {
    if (currentStep < steps.length - 1) {
      goToStep(currentStep + 1)
    } else {
      onClose()
      navigate('/')
    }
  }

  function handlePrev() {
    if (currentStep > 0) {
      goToStep(currentStep - 1)
    }
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[60] pointer-events-none">
      <div className="max-w-2xl mx-auto px-4 pb-4 pointer-events-auto">
        <div className={cn('rounded-2xl border-2 shadow-2xl overflow-hidden', step.highlightColor)}>
          {/* Progress bar */}
          <div className="h-1 bg-slate-200">
            <div
              className="h-1 bg-primary-500 transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>

          <div className="p-5">
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-white/80 flex items-center justify-center text-slate-600">
                  {step.icon}
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">
                    Step {currentStep + 1} of {steps.length}
                  </p>
                  <h3 className="text-base font-bold text-slate-800">{step.title}</h3>
                </div>
              </div>
              <button onClick={onClose} aria-label="Close walkthrough" className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <p className="text-sm text-slate-600 leading-relaxed mb-3">
              {step.description}
            </p>

            {/* Insight callout */}
            <div className="bg-white/70 rounded-xl p-3 mb-4">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-xs text-slate-600 leading-relaxed">
                  <span className="font-semibold text-slate-700">Design insight: </span>
                  {step.insight}
                </p>
              </div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-between">
              <Button
                variant="ghost"
                size="sm"
                onClick={handlePrev}
                disabled={currentStep === 0}
              >
                <ArrowLeft className="w-4 h-4 mr-1" /> Back
              </Button>

              {/* Step dots */}
              <div className="flex gap-1.5">
                {steps.map((s, i) => (
                  <button
                    key={s.title}
                    onClick={() => goToStep(i)}
                    aria-label={`Go to step ${i + 1}: ${s.title}`}
                    aria-current={i === currentStep ? 'step' : undefined}
                    className={cn(
                      'w-2 h-2 rounded-full transition-all cursor-pointer',
                      i === currentStep ? 'bg-primary-500 w-4' : 'bg-slate-300 hover:bg-slate-400'
                    )}
                  />
                ))}
              </div>

              <Button size="sm" onClick={handleNext}>
                {currentStep === steps.length - 1 ? 'Finish' : 'Next'}
                {currentStep < steps.length - 1 && <ArrowRight className="w-4 h-4 ml-1" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
