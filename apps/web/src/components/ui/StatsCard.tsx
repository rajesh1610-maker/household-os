'use client'

import React, { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

interface StatsCardProps {
  icon: React.ReactNode
  label: string
  value: number | string
  trend?: 'up' | 'down' | 'neutral'
  trendValue?: string
  color?: 'green' | 'amber' | 'red' | 'blue' | 'purple'
  onClick?: () => void
  className?: string
}

const colorMap: Record<string, { bg: string; icon: string; text: string }> = {
  green: { bg: 'bg-emerald-50', icon: 'text-emerald-600', text: 'text-emerald-700' },
  amber: { bg: 'bg-amber-50', icon: 'text-amber-600', text: 'text-amber-700' },
  red: { bg: 'bg-red-50', icon: 'text-red-500', text: 'text-red-600' },
  blue: { bg: 'bg-blue-50', icon: 'text-blue-600', text: 'text-blue-700' },
  purple: { bg: 'bg-purple-50', icon: 'text-purple-600', text: 'text-purple-700' },
}

function useCountUp(target: number, duration = 600): number {
  const [count, setCount] = useState(0)
  useEffect(() => {
    if (target === 0) { setCount(0); return }
    const start = Date.now()
    const timer = setInterval(() => {
      const elapsed = Date.now() - start
      const progress = Math.min(elapsed / duration, 1)
      // ease out
      const eased = 1 - Math.pow(1 - progress, 3)
      setCount(Math.round(eased * target))
      if (progress >= 1) clearInterval(timer)
    }, 16)
    return () => clearInterval(timer)
  }, [target, duration])
  return count
}

export function StatsCard({
  icon,
  label,
  value,
  trend,
  trendValue,
  color = 'green',
  onClick,
  className,
}: StatsCardProps) {
  const colors = colorMap[color] ?? colorMap.green
  const numericValue = typeof value === 'number' ? value : parseInt(String(value), 10) || 0
  const animatedCount = useCountUp(numericValue)
  const displayValue = typeof value === 'number' ? animatedCount : value

  return (
    <div
      className={cn(
        'bg-white rounded-xl border border-stone-100 shadow-card p-5',
        onClick && 'card-hover cursor-pointer',
        className
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between">
        <div className={cn('p-2.5 rounded-xl', colors.bg)}>
          <div className={cn('h-5 w-5', colors.icon)}>{icon}</div>
        </div>
        {trend && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg',
              trend === 'up' && 'text-emerald-600 bg-emerald-50',
              trend === 'down' && 'text-red-500 bg-red-50',
              trend === 'neutral' && 'text-stone-400 bg-stone-50'
            )}
          >
            {trend === 'up' && <TrendingUp className="h-3 w-3" />}
            {trend === 'down' && <TrendingDown className="h-3 w-3" />}
            {trend === 'neutral' && <Minus className="h-3 w-3" />}
            {trendValue}
          </div>
        )}
      </div>
      <div className="mt-4">
        <div className="text-3xl font-bold text-stone-900 tabular-nums">{displayValue}</div>
        <div className="mt-1 text-sm text-stone-500">{label}</div>
      </div>
    </div>
  )
}
