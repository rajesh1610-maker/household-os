'use client'

import React, { useState } from 'react'
import { Wrench, Plus, CheckCircle, AlertTriangle, Clock, Calendar, User, ChevronRight } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn, formatDate, getDaysUntil } from '@/lib/utils'
import toast from 'react-hot-toast'

type PlanStatus = 'overdue' | 'due_soon' | 'upcoming' | 'completed'

const INTERVAL_OPTIONS = [
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'quarterly', label: 'Quarterly' },
  { value: 'biannual', label: 'Every 6 months' },
  { value: 'annual', label: 'Annual' },
]

const MOCK_PLANS = [
  { id: 1, name: 'HVAC Filter Replacement', item: 'Carrier HVAC Unit', interval: 'quarterly', last_done: '2026-01-17', next_due: '2026-04-17', assigned_to: 'Ciarán', status: 'overdue' as PlanStatus, cost: 25, notes: '16x25x1 MERV 11 filter' },
  { id: 2, name: 'Smoke Detector Battery Check', item: 'Kidde Smoke Detectors', interval: 'biannual', last_done: '2025-10-01', next_due: '2026-04-01', assigned_to: 'Ciarán', status: 'overdue' as PlanStatus, cost: 15, notes: 'Check all 8 detectors' },
  { id: 3, name: 'Gutter Cleaning', item: null, interval: 'biannual', last_done: '2025-10-15', next_due: '2026-04-20', assigned_to: 'Ciarán', status: 'due_soon' as PlanStatus, cost: 0, notes: 'Both front and back gutters' },
  { id: 4, name: 'Car Oil Change', item: 'Honda Accord 2022', interval: 'quarterly', last_done: '2026-01-10', next_due: '2026-04-18', assigned_to: 'Ciarán', status: 'due_soon' as PlanStatus, cost: 75, notes: '0W-20 synthetic, Jiffy Lube' },
  { id: 5, name: 'Lawn Fertilization', item: null, interval: 'quarterly', last_done: '2026-01-20', next_due: '2026-04-25', assigned_to: 'Aoife', status: 'due_soon' as PlanStatus, cost: 40, notes: 'Scott\'s Turf Builder' },
  { id: 6, name: 'Refrigerator Coil Cleaning', item: 'LG Refrigerator', interval: 'biannual', last_done: '2025-10-10', next_due: '2026-05-10', assigned_to: 'Ciarán', status: 'upcoming' as PlanStatus, cost: 0, notes: 'Vacuum coils at back/bottom' },
  { id: 7, name: 'Water Heater Flush', item: null, interval: 'annual', last_done: '2025-09-15', next_due: '2026-09-15', assigned_to: 'Ciarán', status: 'upcoming' as PlanStatus, cost: 0, notes: '40-gallon gas heater' },
  { id: 8, name: 'Dryer Vent Cleaning', item: 'Samsung Washer/Dryer', interval: 'annual', last_done: '2025-08-01', next_due: '2026-08-01', assigned_to: 'Ciarán', status: 'upcoming' as PlanStatus, cost: 120, notes: 'Fire prevention' },
  { id: 9, name: 'Pest Control Inspection', item: null, interval: 'annual', last_done: '2025-04-01', next_due: '2026-04-01', assigned_to: 'Aoife', status: 'overdue' as PlanStatus, cost: 150, notes: 'Orkin annual contract' },
  { id: 10, name: 'Window Cleaning', item: null, interval: 'biannual', last_done: '2025-11-01', next_due: '2026-05-01', assigned_to: 'Aoife', status: 'upcoming' as PlanStatus, cost: 180, notes: 'All exterior windows + skylights' },
  { id: 11, name: 'Garage Door Lubrication', item: null, interval: 'biannual', last_done: '2025-10-15', next_due: '2026-04-22', assigned_to: 'Ciarán', status: 'due_soon' as PlanStatus, cost: 10, notes: 'WD-40 all hinges, springs, rollers' },
  { id: 12, name: 'HVAC Annual Tune-up', item: 'Carrier HVAC Unit', interval: 'annual', last_done: '2025-09-01', next_due: '2026-09-01', assigned_to: 'Ciarán', status: 'upcoming' as PlanStatus, cost: 150, notes: 'Schedule with Carrier service' },
]

const statusConfig: Record<PlanStatus, { label: string; color: string; icon: React.ReactNode; border: string }> = {
  overdue: { label: 'Overdue', color: 'text-red-600 bg-red-50', icon: <AlertTriangle className="h-4 w-4" />, border: 'border-l-red-400' },
  due_soon: { label: 'Due Soon', color: 'text-amber-600 bg-amber-50', icon: <Clock className="h-4 w-4" />, border: 'border-l-amber-400' },
  upcoming: { label: 'Upcoming', color: 'text-blue-600 bg-blue-50', icon: <Calendar className="h-4 w-4" />, border: 'border-l-blue-300' },
  completed: { label: 'Completed', color: 'text-emerald-600 bg-emerald-50', icon: <CheckCircle className="h-4 w-4" />, border: 'border-l-emerald-400' },
}

export default function MaintenancePage() {
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ name: '', item: '', interval: 'monthly', next_due: '', assigned_to: '', cost: '', notes: '' })

  const overdue = MOCK_PLANS.filter((p) => p.status === 'overdue')
  const dueSoon = MOCK_PLANS.filter((p) => p.status === 'due_soon')
  const upcoming = MOCK_PLANS.filter((p) => p.status === 'upcoming')

  const handleComplete = (planId: number, planName: string) => {
    toast.success(`"${planName}" marked complete!`)
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`Maintenance plan "${form.name}" created`)
    setAddOpen(false)
  }

  const PlanCard = ({ plan, index }: { plan: typeof MOCK_PLANS[0]; index: number }) => {
    const config = statusConfig[plan.status]
    const daysUntil = getDaysUntil(plan.next_due)

    return (
      <div
        className={cn(
          'stagger-item bg-white rounded-xl border shadow-card p-4 border-l-4',
          config.border,
          plan.status === 'overdue' ? 'border-stone-100' : 'border-stone-100'
        )}
        style={{ animationDelay: `${index * 30}ms` }}
      >
        <div className="flex items-start gap-3">
          <div className={cn('p-2 rounded-lg shrink-0 mt-0.5', config.color)}>
            <Wrench className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-stone-900 text-sm">{plan.name}</p>
                {plan.item && <p className="text-xs text-stone-400 mt-0.5">{plan.item}</p>}
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <Badge
                  label={plan.status === 'due_soon' ? 'due soon' : plan.status}
                  variant="status"
                  pulse={plan.status === 'overdue'}
                />
              </div>
            </div>
            <div className="flex items-center gap-4 mt-2 flex-wrap">
              <div className="flex items-center gap-1 text-xs text-stone-500">
                <Calendar className="h-3 w-3" />
                {plan.status === 'overdue' ? (
                  <span className="text-red-500 font-medium">
                    {daysUntil !== null ? `${Math.abs(daysUntil)} days overdue` : formatDate(plan.next_due)}
                  </span>
                ) : (
                  <span>{daysUntil !== null && daysUntil >= 0 ? `Due in ${daysUntil} days` : formatDate(plan.next_due)}</span>
                )}
              </div>
              <div className="flex items-center gap-1 text-xs text-stone-400">
                <Clock className="h-3 w-3" />
                {plan.interval.charAt(0).toUpperCase() + plan.interval.slice(1)}
              </div>
              {plan.assigned_to && (
                <div className="flex items-center gap-1 text-xs text-stone-400">
                  <User className="h-3 w-3" />
                  {plan.assigned_to}
                </div>
              )}
              {plan.cost > 0 && (
                <span className="text-xs text-stone-400">${plan.cost}</span>
              )}
            </div>
            {plan.notes && <p className="text-xs text-stone-400 mt-1.5 line-clamp-1">{plan.notes}</p>}
          </div>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<CheckCircle className="h-3.5 w-3.5" />}
            onClick={() => handleComplete(plan.id, plan.name)}
            className="shrink-0"
          >
            Done
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 page-content">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Maintenance</h2>
          <p className="text-sm text-stone-400 mt-0.5">{MOCK_PLANS.length} plans tracked</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
          Add Plan
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Overdue', count: overdue.length, color: 'text-red-600 bg-red-50', icon: <AlertTriangle className="h-5 w-5" /> },
          { label: 'Due This Week', count: dueSoon.length, color: 'text-amber-600 bg-amber-50', icon: <Clock className="h-5 w-5" /> },
          { label: 'Upcoming', count: upcoming.length, color: 'text-blue-600 bg-blue-50', icon: <Calendar className="h-5 w-5" /> },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-stone-100 shadow-card p-4 flex items-center gap-3">
            <div className={cn('p-2.5 rounded-xl', stat.color)}>{stat.icon}</div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{stat.count}</p>
              <p className="text-xs text-stone-400">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Overdue */}
      {overdue.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-red-500" />
            <h3 className="font-semibold text-red-600 text-sm">Overdue ({overdue.length})</h3>
          </div>
          <div className="space-y-3">
            {overdue.map((plan, i) => <PlanCard key={plan.id} plan={plan} index={i} />)}
          </div>
        </div>
      )}

      {/* Due Soon */}
      {dueSoon.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Clock className="h-4 w-4 text-amber-500" />
            <h3 className="font-semibold text-amber-600 text-sm">Due This Week ({dueSoon.length})</h3>
          </div>
          <div className="space-y-3">
            {dueSoon.map((plan, i) => <PlanCard key={plan.id} plan={plan} index={i} />)}
          </div>
        </div>
      )}

      {/* Upcoming */}
      {upcoming.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="h-4 w-4 text-blue-500" />
            <h3 className="font-semibold text-blue-600 text-sm">Upcoming ({upcoming.length})</h3>
          </div>
          <div className="space-y-3">
            {upcoming.map((plan, i) => <PlanCard key={plan.id} plan={plan} index={i} />)}
          </div>
        </div>
      )}

      {/* Add Plan Modal */}
      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Maintenance Plan"
        description="Set up a recurring maintenance reminder"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Create Plan</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Plan Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. HVAC Filter Replacement" required />
          <Input label="Item / Equipment" value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} placeholder="Optional — link to an inventory item" />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Interval" value={form.interval} onChange={(e) => setForm({ ...form, interval: e.target.value })} options={INTERVAL_OPTIONS} />
            <Input label="Next Due Date" type="date" value={form.next_due} onChange={(e) => setForm({ ...form, next_due: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Assigned To" value={form.assigned_to} onChange={(e) => setForm({ ...form, assigned_to: e.target.value })} placeholder="e.g. Ciarán" />
            <Input label="Estimated Cost ($)" type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="0.00" />
          </div>
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any notes or instructions..." />
        </form>
      </Modal>
    </div>
  )
}
