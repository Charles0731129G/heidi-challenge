import { useState, useEffect, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 768px)').matches : false
  )
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  }, [])
  return isDesktop
}

function IPhoneFrame({ children }: Props) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 p-8">
      <div className="iphone-frame">
        {/* Status bar */}
        <div className="relative z-20 flex items-center justify-between px-8 pt-3 pb-1 text-xs font-semibold text-slate-800">
          <span>9:41</span>
          <div className="flex items-center gap-1">
            <svg width="16" height="12" viewBox="0 0 16 12" fill="currentColor"><rect x="0" y="6" width="3" height="6" rx="0.5"/><rect x="4.5" y="4" width="3" height="8" rx="0.5"/><rect x="9" y="2" width="3" height="10" rx="0.5"/><rect x="13.5" y="0" width="2.5" height="12" rx="0.5" opacity="0.3"/></svg>
            <svg width="24" height="12" viewBox="0 0 24 12" fill="currentColor"><rect x="0" y="1" width="21" height="10" rx="2" stroke="currentColor" strokeWidth="1" fill="none"/><rect x="22" y="4" width="2" height="4" rx="0.5"/><rect x="1.5" y="2.5" width="14" height="7" rx="1" fill="currentColor"/></svg>
          </div>
        </div>
        {/* Content */}
        <div className="iphone-scroll">
          {children}
        </div>
      </div>
    </div>
  )
}

/** Renders children in an iPhone frame on desktop, directly on mobile. Single mount only. */
export function ResponsivePhoneWrapper({ children }: Props) {
  const isDesktop = useIsDesktop()

  if (isDesktop) {
    return <IPhoneFrame>{children}</IPhoneFrame>
  }
  return <>{children}</>
}
