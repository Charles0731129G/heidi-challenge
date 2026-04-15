import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'success' | 'urgent'
  size?: 'sm' | 'md' | 'lg' | 'patient' // patient = extra large for older users
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold rounded-xl transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
          // Variants
          variant === 'primary' && 'bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800',
          variant === 'secondary' && 'bg-slate-100 text-slate-700 hover:bg-slate-200',
          variant === 'outline' && 'border-2 border-slate-300 text-slate-700 hover:bg-slate-50',
          variant === 'ghost' && 'text-slate-600 hover:bg-slate-100',
          variant === 'success' && 'bg-success-600 text-white hover:bg-success-700',
          variant === 'urgent' && 'bg-urgent-500 text-white hover:bg-urgent-600',
          // Sizes
          size === 'sm' && 'px-3 py-1.5 text-sm',
          size === 'md' && 'px-4 py-2.5 text-base',
          size === 'lg' && 'px-6 py-3 text-lg',
          size === 'patient' && 'w-full px-6 py-4 text-lg min-h-[3.5rem]',
          className
        )}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button }
export type { ButtonProps }
