import React from 'react'
import { cn } from '@/lib/utils'

export function Spinner({ size = 'md', className }: { size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const sizes = { sm: 'h-4 w-4', md: 'h-6 w-6', lg: 'h-10 w-10' }
  return (
    <svg
      className={cn('animate-spin text-forest-600', sizes[size], className)}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}

export function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-cream">
      <div className="flex flex-col items-center gap-3">
        <Spinner size="lg" />
        <p className="text-sm text-stone-400">Loading...</p>
      </div>
    </div>
  )
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('bg-white rounded-xl border border-stone-100 shadow-card p-5', className)}>
      <div className="flex items-start gap-3 mb-4">
        <div className="shimmer rounded-xl h-10 w-10" />
        <div className="flex-1 space-y-2">
          <div className="shimmer rounded h-4 w-3/4" />
          <div className="shimmer rounded h-3 w-1/2" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="shimmer rounded h-3 w-full" />
        <div className="shimmer rounded h-3 w-5/6" />
        <div className="shimmer rounded h-3 w-2/3" />
      </div>
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div className="flex items-center gap-4 py-3 border-b border-stone-100">
      <div className="shimmer rounded-lg h-8 w-8" />
      <div className="flex-1 space-y-1.5">
        <div className="shimmer rounded h-3.5 w-1/3" />
        <div className="shimmer rounded h-3 w-1/4" />
      </div>
      <div className="shimmer rounded h-6 w-16" />
      <div className="shimmer rounded h-6 w-20" />
    </div>
  )
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  )
}
