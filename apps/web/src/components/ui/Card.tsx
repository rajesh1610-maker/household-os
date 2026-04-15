import React from 'react'
import { cn } from '@/lib/utils'

type CardVariant = 'default' | 'hover' | 'flush'

interface CardProps {
  variant?: CardVariant
  className?: string
  children: React.ReactNode
  onClick?: () => void
}

export function Card({ variant = 'default', className, children, onClick }: CardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-stone-100 shadow-card',
        variant === 'hover' && 'card-hover cursor-pointer',
        variant === 'flush' ? 'p-0' : 'p-5',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

interface CardHeaderProps {
  className?: string
  children: React.ReactNode
}

export function CardHeader({ className, children }: CardHeaderProps) {
  return (
    <div className={cn('mb-4 pb-4 border-b border-stone-100 flex items-center justify-between', className)}>
      {children}
    </div>
  )
}

interface CardBodyProps {
  className?: string
  children: React.ReactNode
}

export function CardBody({ className, children }: CardBodyProps) {
  return <div className={cn('', className)}>{children}</div>
}

interface CardFooterProps {
  className?: string
  children: React.ReactNode
}

export function CardFooter({ className, children }: CardFooterProps) {
  return (
    <div className={cn('mt-4 pt-4 border-t border-stone-100 flex items-center justify-between', className)}>
      {children}
    </div>
  )
}
