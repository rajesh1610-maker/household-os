'use client'

import React, { useState } from 'react'
import { CreditCard, Plus, TrendingUp, Calendar, Pause, X, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { cn, formatDate, formatCurrency } from '@/lib/utils'
import toast from 'react-hot-toast'

type Category = 'streaming' | 'utilities' | 'insurance' | 'software' | 'fitness' | 'food' | 'news' | 'security' | 'other'

const CATEGORY_OPTIONS = [
  { value: 'streaming', label: 'Streaming' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'software', label: 'Software' },
  { value: 'fitness', label: 'Fitness' },
  { value: 'food', label: 'Food & Delivery' },
  { value: 'news', label: 'News & Media' },
  { value: 'security', label: 'Security' },
  { value: 'other', label: 'Other' },
]

const INTERVAL_OPTIONS = [
  { value: 'monthly', label: 'Monthly' },
  { value: 'annual', label: 'Annual' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'weekly', label: 'Weekly' },
]

const MOCK_SUBS = [
  { id: 1, name: 'Netflix', category: 'streaming' as Category, amount: 22.99, interval: 'monthly', next_billing: '2026-04-22', status: 'active', color: '#E50914' },
  { id: 2, name: 'Spotify Family', category: 'streaming' as Category, amount: 16.99, interval: 'monthly', next_billing: '2026-04-28', status: 'active', color: '#1DB954' },
  { id: 3, name: 'Apple TV+', category: 'streaming' as Category, amount: 9.99, interval: 'monthly', next_billing: '2026-05-05', status: 'active', color: '#555' },
  { id: 4, name: 'YouTube Premium', category: 'streaming' as Category, amount: 13.99, interval: 'monthly', next_billing: '2026-04-30', status: 'active', color: '#FF0000' },
  { id: 5, name: 'Hulu', category: 'streaming' as Category, amount: 13.00, interval: 'monthly', next_billing: '2026-04-25', status: 'active', color: '#1CE783' },
  { id: 6, name: 'Electricity (Eversource)', category: 'utilities' as Category, amount: 145.00, interval: 'monthly', next_billing: '2026-04-20', status: 'active', color: '#F59E0B' },
  { id: 7, name: 'Internet (Comcast)', category: 'utilities' as Category, amount: 75.00, interval: 'monthly', next_billing: '2026-04-15', status: 'active', color: '#3B82F6' },
  { id: 8, name: 'Home Insurance (Allstate)', category: 'insurance' as Category, amount: 110.00, interval: 'monthly', next_billing: '2026-05-01', status: 'active', color: '#0EA5E9' },
  { id: 9, name: 'Auto Insurance (Geico)', category: 'insurance' as Category, amount: 85.00, interval: 'monthly', next_billing: '2026-04-18', status: 'active', color: '#22C55E' },
  { id: 10, name: 'Amazon Prime', category: 'other' as Category, amount: 14.99, interval: 'monthly', next_billing: '2026-04-22', status: 'active', color: '#FF9900' },
  { id: 11, name: 'iCloud 2TB', category: 'software' as Category, amount: 9.99, interval: 'monthly', next_billing: '2026-04-19', status: 'active', color: '#555' },
  { id: 12, name: 'Microsoft 365', category: 'software' as Category, amount: 9.99, interval: 'monthly', next_billing: '2026-05-10', status: 'active', color: '#0078D4' },
  { id: 13, name: 'Peloton App', category: 'fitness' as Category, amount: 12.99, interval: 'monthly', next_billing: '2026-04-26', status: 'active', color: '#CC1F36' },
  { id: 14, name: 'SimpliSafe', category: 'security' as Category, amount: 19.99, interval: 'monthly', next_billing: '2026-05-01', status: 'active', color: '#4F46E5' },
  { id: 15, name: 'New York Times', category: 'news' as Category, amount: 17.00, interval: 'monthly', next_billing: '2026-04-29', status: 'paused', color: '#111' },
]

const categoryColors: Record<Category, { bg: string; text: string; chartColor: string }> = {
  streaming: { bg: 'bg-violet-50', text: 'text-violet-700', chartColor: '#7C3AED' },
  utilities: { bg: 'bg-yellow-50', text: 'text-yellow-700', chartColor: '#D97706' },
  insurance: { bg: 'bg-teal-50', text: 'text-teal-700', chartColor: '#0D9488' },
  software: { bg: 'bg-blue-50', text: 'text-blue-700', chartColor: '#2563EB' },
  fitness: { bg: 'bg-rose-50', text: 'text-rose-700', chartColor: '#E11D48' },
  food: { bg: 'bg-orange-50', text: 'text-orange-700', chartColor: '#EA580C' },
  news: { bg: 'bg-stone-100', text: 'text-stone-600', chartColor: '#78716C' },
  security: { bg: 'bg-indigo-50', text: 'text-indigo-700', chartColor: '#4338CA' },
  other: { bg: 'bg-stone-50', text: 'text-stone-600', chartColor: '#A8A29E' },
}

function getMonthlyAmount(sub: typeof MOCK_SUBS[0]) {
  if (sub.interval === 'annual') return sub.amount / 12
  if (sub.interval === 'quarterly') return sub.amount / 3
  if (sub.interval === 'weekly') return sub.amount * 4.33
  return sub.amount
}

export default function SubscriptionsPage() {
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'streaming', amount: '', interval: 'monthly', next_billing: '', notes: '' })

  const activeSubs = MOCK_SUBS.filter((s) => s.status === 'active')
  const monthlyTotal = activeSubs.reduce((sum, s) => sum + getMonthlyAmount(s), 0)
  const annualTotal = monthlyTotal * 12

  // Category breakdown for chart
  const byCategory = CATEGORY_OPTIONS.map((cat) => {
    const subs = activeSubs.filter((s) => s.category === cat.value)
    const total = subs.reduce((sum, s) => sum + getMonthlyAmount(s), 0)
    return { name: cat.label, value: Math.round(total * 100) / 100, color: categoryColors[cat.value as Category].chartColor }
  }).filter((c) => c.value > 0)

  const grouped = CATEGORY_OPTIONS.map((cat) => ({
    category: cat.label,
    key: cat.value as Category,
    subs: MOCK_SUBS.filter((s) => s.category === cat.value),
  })).filter((g) => g.subs.length > 0)

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`"${form.name}" subscription added`)
    setAddOpen(false)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 page-content">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Subscriptions</h2>
          <p className="text-sm text-stone-400 mt-0.5">{activeSubs.length} active subscriptions</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
          Add Subscription
        </Button>
      </div>

      {/* Summary + Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Totals */}
        <div className="lg:col-span-1 space-y-3">
          <Card>
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2.5 rounded-xl bg-violet-50">
                <CreditCard className="h-5 w-5 text-violet-600" />
              </div>
              <div>
                <p className="text-xs text-stone-400">Monthly Total</p>
                <p className="text-3xl font-bold text-stone-900">{formatCurrency(monthlyTotal)}</p>
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-50">
                <TrendingUp className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-stone-400">Annual Total</p>
                <p className="text-2xl font-bold text-stone-900">{formatCurrency(annualTotal)}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Pie chart */}
        <div className="lg:col-span-2">
          <Card>
            <h3 className="font-semibold text-stone-700 text-sm mb-4">Spending by Category</h3>
            <div className="flex items-center gap-6">
              <div className="w-32 h-32 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byCategory} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" strokeWidth={2} stroke="#F8F7F2">
                      {byCategory.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => formatCurrency(v)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-2">
                {byCategory.map((cat) => (
                  <div key={cat.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-xs text-stone-600 flex-1">{cat.name}</span>
                    <span className="text-xs font-semibold text-stone-700">{formatCurrency(cat.value)}/mo</span>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Grouped subscription list */}
      {grouped.map((group) => {
        const colors = categoryColors[group.key]
        return (
          <div key={group.key}>
            <div className="flex items-center gap-2 mb-3">
              <span className={cn('px-2.5 py-1 rounded-lg text-xs font-semibold', colors.bg, colors.text)}>
                {group.category}
              </span>
              <span className="text-xs text-stone-400">
                {formatCurrency(group.subs.filter(s => s.status === 'active').reduce((sum, s) => sum + getMonthlyAmount(s), 0))}/mo
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.subs.map((sub, i) => (
                <div
                  key={sub.id}
                  className={cn(
                    'stagger-item bg-white rounded-xl border shadow-card p-4 group',
                    sub.status === 'paused' ? 'border-stone-100 opacity-60' : 'border-stone-100 card-hover'
                  )}
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex items-center justify-center w-8 h-8 rounded-lg text-white text-xs font-bold shrink-0"
                        style={{ backgroundColor: sub.color }}
                      >
                        {sub.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-stone-900">{sub.name}</p>
                        <p className="text-xs text-stone-400 capitalize">{sub.interval}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-base font-bold text-stone-900">{formatCurrency(sub.amount)}</p>
                      {sub.interval !== 'monthly' && (
                        <p className="text-[10px] text-stone-400">{formatCurrency(getMonthlyAmount(sub))}/mo</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1 text-xs text-stone-400">
                      <Calendar className="h-3 w-3" />
                      {formatDate(sub.next_billing)}
                    </div>
                    {sub.status === 'paused' ? (
                      <Badge label="paused" variant="status" />
                    ) : (
                      <Badge label="active" variant="status" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {/* Add Modal */}
      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Subscription"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Add Subscription</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Service Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Netflix" required />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} options={CATEGORY_OPTIONS} />
            <Select label="Billing Interval" value={form.interval} onChange={(e) => setForm({ ...form, interval: e.target.value })} options={INTERVAL_OPTIONS} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Amount *" type="number" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" required />
            <Input label="Next Billing Date" type="date" value={form.next_billing} onChange={(e) => setForm({ ...form, next_billing: e.target.value })} />
          </div>
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional notes..." />
        </form>
      </Modal>
    </div>
  )
}
