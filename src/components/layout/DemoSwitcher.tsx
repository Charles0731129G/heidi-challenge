import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useReferral } from '@/context/ReferralContext'
import { Users, Stethoscope, User, Inbox, RotateCcw, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Persona } from '@/types'

const personas: { key: Persona; label: string; sublabel: string; icon: React.ReactNode; path: string }[] = [
  { key: 'referring', label: 'Dr. Sarah Chen', sublabel: 'Referring Physio', icon: <Stethoscope className="w-5 h-5" />, path: '/refer' },
  { key: 'patient', label: 'Margaret Chen', sublabel: 'Patient', icon: <User className="w-5 h-5" />, path: '/patient/marg-ot-2026' },
  { key: 'receiving', label: 'Dr. James Wong', sublabel: 'Receiving OT', icon: <Inbox className="w-5 h-5" />, path: '/receive' },
]

export function DemoSwitcher() {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { currentPersona, setPersona, resetDemo } = useReferral()

  // Hide on demo hub and rationale page
  if (location.pathname === '/' || location.pathname === '/rationale') return null

  return (
    <>
      {/* Floating trigger button */}
      <button
        onClick={() => setOpen(!open)}
        className={cn(
          'fixed bottom-4 right-4 z-50 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all cursor-pointer',
          open ? 'bg-slate-700 text-white' : 'bg-primary-600 text-white hover:bg-primary-700'
        )}
        aria-label="Switch demo persona"
      >
        {open ? <X className="w-5 h-5" /> : <Users className="w-5 h-5" />}
      </button>

      {/* Panel */}
      {open && (
        <div className="fixed bottom-20 right-4 z-50 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-100">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">
              Switch Persona
            </p>
          </div>
          <div className="p-2">
            {personas.map((p) => (
              <button
                key={p.key}
                onClick={() => {
                  setPersona(p.key)
                  navigate(p.path)
                  setOpen(false)
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors cursor-pointer',
                  currentPersona === p.key
                    ? 'bg-primary-50 text-primary-700'
                    : 'hover:bg-slate-50 text-slate-700'
                )}
              >
                <div className={cn(
                  'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
                  currentPersona === p.key ? 'bg-primary-100' : 'bg-slate-100'
                )}>
                  {p.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold">{p.label}</p>
                  <p className="text-xs text-slate-400">{p.sublabel}</p>
                </div>
              </button>
            ))}
          </div>
          <div className="px-2 pb-2">
            <button
              onClick={() => {
                resetDemo()
                navigate('/')
                setOpen(false)
              }}
              className="w-full flex items-center gap-2 justify-center px-3 py-2 rounded-xl text-xs text-slate-400 hover:text-slate-600 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Demo
            </button>
          </div>
        </div>
      )}
    </>
  )
}
