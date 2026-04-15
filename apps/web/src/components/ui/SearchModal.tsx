'use client'

import React, { useState, useEffect, useRef } from 'react'
import { Search, Package, FileText, CheckSquare, Shield, Wrench, CreditCard, X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SearchResult {
  id: number
  type: string
  title: string
  subtitle?: string | null
  url: string
}

const MOCK_SEARCH_RESULTS: SearchResult[] = [
  { id: 1, type: 'item', title: 'Samsung 65" QLED TV', subtitle: 'Electronics · Living Room', url: '/inventory/1' },
  { id: 2, type: 'item', title: 'KitchenAid Stand Mixer', subtitle: 'Appliances · Kitchen', url: '/inventory/2' },
  { id: 3, type: 'maintenance', title: 'HVAC Filter Replacement', subtitle: 'Due in 3 days', url: '/maintenance' },
  { id: 4, type: 'warranty', title: 'Refrigerator Warranty', subtitle: 'Expires in 45 days', url: '/warranties' },
  { id: 5, type: 'task', title: 'Fix leaky faucet in bathroom', subtitle: 'High priority · Overdue', url: '/tasks' },
  { id: 6, type: 'document', title: 'Home Insurance Policy', subtitle: 'Insurance · 2.4 MB', url: '/documents' },
  { id: 7, type: 'subscription', title: 'Netflix', subtitle: 'Streaming · $22.99/mo', url: '/subscriptions' },
]

const typeIcons: Record<string, React.ReactNode> = {
  item: <Package className="h-4 w-4" />,
  document: <FileText className="h-4 w-4" />,
  task: <CheckSquare className="h-4 w-4" />,
  warranty: <Shield className="h-4 w-4" />,
  maintenance: <Wrench className="h-4 w-4" />,
  subscription: <CreditCard className="h-4 w-4" />,
}

const typeColors: Record<string, string> = {
  item: 'text-blue-600 bg-blue-50',
  document: 'text-purple-600 bg-purple-50',
  task: 'text-emerald-600 bg-emerald-50',
  warranty: 'text-orange-600 bg-orange-50',
  maintenance: 'text-amber-600 bg-amber-50',
  subscription: 'text-rose-600 bg-rose-50',
}

interface SearchModalProps {
  open: boolean
  onClose: () => void
  onNavigate: (url: string) => void
}

export function SearchModal({ open, onClose, onNavigate }: SearchModalProps) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = query.length > 0
    ? MOCK_SEARCH_RESULTS.filter((r) =>
        r.title.toLowerCase().includes(query.toLowerCase()) ||
        (r.subtitle?.toLowerCase().includes(query.toLowerCase()) ?? false)
      )
    : MOCK_SEARCH_RESULTS

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50)
      setQuery('')
      setSelectedIndex(0)
    }
  }, [open])

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (!open) return
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1))
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((i) => Math.max(i - 1, 0))
      }
      if (e.key === 'Enter' && filtered[selectedIndex]) {
        onNavigate(filtered[selectedIndex].url)
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, filtered, selectedIndex, onClose, onNavigate])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 animate-fade-in">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative mx-auto mt-20 max-w-xl px-4">
        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-up">
          {/* Search input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-stone-100">
            <Search className="h-5 w-5 text-stone-400 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0) }}
              placeholder="Search everything..."
              className="flex-1 bg-transparent text-stone-900 placeholder:text-stone-400 focus:outline-none text-sm"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-stone-400 hover:text-stone-600">
                <X className="h-4 w-4" />
              </button>
            )}
            <kbd className="hidden sm:inline-flex text-xs bg-stone-100 text-stone-400 px-1.5 py-0.5 rounded">Esc</kbd>
          </div>

          {/* Results */}
          <div className="max-h-80 overflow-y-auto py-2">
            {filtered.length === 0 ? (
              <p className="text-center text-sm text-stone-400 py-8">No results for &ldquo;{query}&rdquo;</p>
            ) : (
              filtered.map((result, i) => (
                <button
                  key={result.id}
                  className={cn(
                    'w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors',
                    i === selectedIndex ? 'bg-forest-50' : 'hover:bg-stone-50'
                  )}
                  onClick={() => { onNavigate(result.url); onClose() }}
                >
                  <div className={cn('p-1.5 rounded-lg shrink-0', typeColors[result.type] ?? 'text-stone-400 bg-stone-50')}>
                    {typeIcons[result.type] ?? <Package className="h-4 w-4" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-stone-800 truncate">{result.title}</p>
                    {result.subtitle && (
                      <p className="text-xs text-stone-400 truncate">{result.subtitle}</p>
                    )}
                  </div>
                  <span className="text-xs text-stone-300 capitalize shrink-0">{result.type}</span>
                </button>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2.5 border-t border-stone-100 bg-stone-50/50 flex items-center gap-4 text-xs text-stone-400">
            <span className="flex items-center gap-1"><kbd className="bg-white border border-stone-200 rounded px-1">↑↓</kbd> navigate</span>
            <span className="flex items-center gap-1"><kbd className="bg-white border border-stone-200 rounded px-1">↵</kbd> open</span>
            <span className="flex items-center gap-1"><kbd className="bg-white border border-stone-200 rounded px-1">Esc</kbd> close</span>
          </div>
        </div>
      </div>
    </div>
  )
}
