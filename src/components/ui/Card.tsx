import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'elevated' | 'flat' | 'warm'
}

export function Card({ className, variant = 'elevated', ...props }: CardProps) {
  return (
    <div
      className={cn(
        'rounded-2xl p-5',
        variant === 'elevated' && 'bg-white border border-slate-200 shadow-sm',
        variant === 'flat' && 'bg-slate-50 border border-slate-100',
        variant === 'warm' && 'bg-gradient-to-br from-primary-50 to-blue-50 border border-primary-100',
        className
      )}
      {...props}
    />
  )
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('mb-3', className)} {...props} />
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-lg font-semibold text-slate-800', className)} {...props} />
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('text-slate-600', className)} {...props} />
}
