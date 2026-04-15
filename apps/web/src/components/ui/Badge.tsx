import React from 'react'
import { cn } from '@/lib/utils'

type BadgeVariant = 'status' | 'priority' | 'severity' | 'count' | 'category'

interface BadgeProps {
  label: string
  variant?: BadgeVariant
  pulse?: boolean
  className?: string
}

const statusColors: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  inactive: 'bg-stone-100 text-stone-500 border-stone-200',
  paused: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  cancelled: 'bg-red-100 text-red-600 border-red-200',
  completed: 'bg-blue-100 text-blue-700 border-blue-200',
  expired: 'bg-red-100 text-red-600 border-red-200',
  expiring: 'bg-amber-100 text-amber-700 border-amber-200',
  todo: 'bg-stone-100 text-stone-600 border-stone-200',
  in_progress: 'bg-blue-100 text-blue-700 border-blue-200',
  done: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  overdue: 'bg-red-100 text-red-600 border-red-200',
  new: 'bg-purple-100 text-purple-700 border-purple-200',
  excellent: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  good: 'bg-blue-100 text-blue-700 border-blue-200',
  fair: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  poor: 'bg-orange-100 text-orange-700 border-orange-200',
  broken: 'bg-red-100 text-red-600 border-red-200',
}

const priorityColors: Record<string, string> = {
  low: 'bg-stone-100 text-stone-500 border-stone-200',
  medium: 'bg-blue-100 text-blue-700 border-blue-200',
  high: 'bg-orange-100 text-orange-700 border-orange-200',
  urgent: 'bg-red-100 text-red-700 border-red-200',
}

const severityColors: Record<string, string> = {
  info: 'bg-emerald-50 text-emerald-600 border-emerald-200',
  warning: 'bg-amber-50 text-amber-600 border-amber-200',
  alert: 'bg-orange-50 text-orange-600 border-orange-200',
  critical: 'bg-red-50 text-red-600 border-red-200',
}

const categoryColors: Record<string, string> = {
  Electronics: 'bg-blue-50 text-blue-700 border-blue-200',
  Appliances: 'bg-purple-50 text-purple-700 border-purple-200',
  Furniture: 'bg-amber-50 text-amber-700 border-amber-200',
  Tools: 'bg-stone-100 text-stone-600 border-stone-200',
  Kitchen: 'bg-orange-50 text-orange-700 border-orange-200',
  Garden: 'bg-green-50 text-green-700 border-green-200',
  Automotive: 'bg-slate-100 text-slate-700 border-slate-200',
  Streaming: 'bg-violet-50 text-violet-700 border-violet-200',
  Utilities: 'bg-sky-50 text-sky-700 border-sky-200',
  Insurance: 'bg-teal-50 text-teal-700 border-teal-200',
  Software: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Fitness: 'bg-rose-50 text-rose-700 border-rose-200',
}

export function Badge({ label, variant = 'status', pulse = false, className }: BadgeProps) {
  const key = label?.toLowerCase().replace(/\s+/g, '_')

  let colorClass = 'bg-stone-100 text-stone-600 border-stone-200'
  if (variant === 'status') colorClass = statusColors[key] ?? colorClass
  else if (variant === 'priority') colorClass = priorityColors[key] ?? colorClass
  else if (variant === 'severity') colorClass = severityColors[key] ?? colorClass
  else if (variant === 'category') colorClass = categoryColors[label] ?? colorClass

  if (variant === 'count') {
    return (
      <span
        className={cn(
          'inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold',
          'bg-red-500 text-white',
          pulse && 'badge-pulse',
          className
        )}
      >
        {label}
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border',
        colorClass,
        pulse && 'badge-pulse',
        className
      )}
    >
      {label.replace(/_/g, ' ')}
    </span>
  )
}
