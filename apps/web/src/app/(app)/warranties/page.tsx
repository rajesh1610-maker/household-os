'use client'

import React, { useState } from 'react'
import { Shield, Plus, AlertTriangle, CheckCircle, Clock, Calendar, Phone, Mail } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn, formatDate, getDaysUntil, isExpiringSoon, isOverdue } from '@/lib/utils'
import toast from 'react-hot-toast'

const COVERAGE_OPTIONS = [
  { value: 'manufacturer', label: 'Manufacturer' },
  { value: 'extended', label: 'Extended' },
  { value: 'limited', label: 'Limited' },
  { value: 'full', label: 'Full Coverage' },
]

const MOCK_WARRANTIES = [
  { id: 1, item: 'Samsung 65" QLED TV', provider: 'Samsung', coverage: 'manufacturer', start: '2022-11-25', expiry: '2026-04-28', contact_phone: '1-800-726-7864', contact_email: 'support@samsung.com', cost: null, notes: '3-year manufacturer warranty' },
  { id: 2, item: 'LG French Door Refrigerator', provider: 'LG Electronics', coverage: 'extended', start: '2020-06-15', expiry: '2026-06-15', contact_phone: '1-800-243-0000', contact_email: null, cost: 189, notes: '6-year total with Costco extended plan' },
  { id: 3, item: 'Bosch Dishwasher', provider: 'Bosch', coverage: 'manufacturer', start: '2020-09-12', expiry: '2025-09-12', contact_phone: '1-800-944-2904', contact_email: null, cost: null, notes: 'Standard 5-year warranty' },
  { id: 4, item: 'MacBook Pro 16"', provider: 'Apple AppleCare+', coverage: 'extended', start: '2023-03-01', expiry: '2026-03-01', contact_phone: '1-800-275-2273', contact_email: null, cost: 299, notes: '3-year AppleCare+ plan' },
  { id: 5, item: 'Carrier HVAC Unit', provider: 'Carrier Corporation', coverage: 'manufacturer', start: '2019-08-10', expiry: '2029-08-10', contact_phone: '1-800-227-7437', contact_email: null, cost: null, notes: '10-year parts warranty' },
  { id: 6, item: 'Samsung Washer', provider: 'Samsung', coverage: 'manufacturer', start: '2021-07-20', expiry: '2026-07-20', contact_phone: '1-800-726-7864', contact_email: null, cost: null, notes: '5-year drum warranty' },
  { id: 7, item: 'Honda Accord 2022', provider: 'Honda Care', coverage: 'extended', start: '2022-08-01', expiry: '2027-08-01', contact_phone: '1-800-999-1009', contact_email: null, cost: 1200, notes: '5-year/60k miles powertrain' },
  { id: 8, item: 'Dyson V15 Vacuum', provider: 'Dyson', coverage: 'manufacturer', start: '2024-01-05', expiry: '2026-01-05', contact_phone: '1-866-693-9766', contact_email: null, cost: null, notes: '2-year manufacturer warranty' },
  { id: 9, item: 'KitchenAid Stand Mixer', provider: 'KitchenAid', coverage: 'manufacturer', start: '2021-12-10', expiry: '2022-12-10', contact_phone: '1-800-541-6390', contact_email: null, cost: null, notes: '1-year warranty (expired)' },
  { id: 10, item: 'iPad Pro 12.9"', provider: 'Apple AppleCare+', coverage: 'extended', start: '2023-09-15', expiry: '2025-09-15', contact_phone: '1-800-275-2273', contact_email: null, cost: 149, notes: '2-year AppleCare+' },
  { id: 11, item: 'Traeger Pellet Grill', provider: 'Traeger', coverage: 'manufacturer', start: '2022-05-14', expiry: '2025-05-14', contact_phone: '1-800-872-3437', contact_email: null, cost: null, notes: '3-year warranty' },
  { id: 12, item: 'Nest Thermostat', provider: 'Google Nest', coverage: 'manufacturer', start: '2022-01-15', expiry: '2024-01-15', contact_phone: '1-855-469-6378', contact_email: null, cost: null, notes: '2-year warranty (expired)' },
]

function getWarrantyStatus(expiry: string) {
  if (isOverdue(expiry)) return 'expired'
  if (isExpiringSoon(expiry, 30)) return 'expiring'
  if (isExpiringSoon(expiry, 90)) return 'expiring_soon'
  return 'active'
}

function WarrantyStatusBar({ expiry }: { expiry: string }) {
  const days = getDaysUntil(expiry)
  if (days === null) return null
  if (days < 0) return (
    <div className="flex items-center gap-1.5 mt-2 text-xs text-red-500 font-medium">
      <AlertTriangle className="h-3.5 w-3.5" />
      Expired {Math.abs(days)} days ago
    </div>
  )
  const totalDays = 365 * 5 // assume 5 year max
  const percent = Math.min(100, Math.max(0, ((totalDays - days) / totalDays) * 100))
  const barColor = days < 30 ? 'bg-red-400' : days < 90 ? 'bg-amber-400' : 'bg-emerald-400'

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between text-xs mb-1">
        <span className="text-stone-400">{days < 30 ? <span className="text-red-500 font-medium">{days} days left</span> : `${days} days remaining`}</span>
      </div>
      <div className="w-full bg-stone-100 rounded-full h-1.5">
        <div className={cn('h-1.5 rounded-full', barColor)} style={{ width: `${100 - percent}%` }} />
      </div>
    </div>
  )
}

export default function WarrantiesPage() {
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ item: '', provider: '', coverage: 'manufacturer', start: '', expiry: '', cost: '', phone: '', email: '', notes: '' })

  const active = MOCK_WARRANTIES.filter((w) => getWarrantyStatus(w.expiry) === 'active')
  const expiringSoon = MOCK_WARRANTIES.filter((w) => ['expiring', 'expiring_soon'].includes(getWarrantyStatus(w.expiry)))
  const expired = MOCK_WARRANTIES.filter((w) => getWarrantyStatus(w.expiry) === 'expired')

  const expiring30 = MOCK_WARRANTIES.filter((w) => isExpiringSoon(w.expiry, 30) && !isOverdue(w.expiry))

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`Warranty for "${form.item}" added`)
    setAddOpen(false)
  }

  const WarrantyCard = ({ warranty, index }: { warranty: typeof MOCK_WARRANTIES[0]; index: number }) => {
    const status = getWarrantyStatus(warranty.expiry)
    const isExp = status === 'expired'
    const isExpiring = status === 'expiring'

    return (
      <div
        className={cn(
          'stagger-item bg-white rounded-xl border shadow-card p-4 transition-all',
          isExpiring ? 'border-amber-200 ring-1 ring-amber-100' : isExp ? 'border-stone-100 opacity-70' : 'border-stone-100 card-hover'
        )}
        style={{ animationDelay: `${index * 30}ms` }}
      >
        <div className="flex items-start justify-between gap-3 mb-2">
          <div className="flex items-start gap-3">
            <div className={cn('p-2 rounded-xl shrink-0', isExp ? 'bg-stone-100' : isExpiring ? 'bg-amber-50' : 'bg-emerald-50')}>
              <Shield className={cn('h-4 w-4', isExp ? 'text-stone-400' : isExpiring ? 'text-amber-500' : 'text-emerald-600')} />
            </div>
            <div>
              <p className="font-semibold text-stone-900 text-sm">{warranty.item}</p>
              <p className="text-xs text-stone-400 mt-0.5">by {warranty.provider}</p>
            </div>
          </div>
          <div className="shrink-0">
            {isExp ? (
              <Badge label="expired" variant="status" />
            ) : isExpiring ? (
              <Badge label="expiring" variant="status" pulse />
            ) : (
              <Badge label="active" variant="status" />
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-3">
          <div>
            <p className="text-[10px] text-stone-400 uppercase font-medium">Coverage</p>
            <p className="text-xs font-medium text-stone-700 capitalize">{warranty.coverage}</p>
          </div>
          <div>
            <p className="text-[10px] text-stone-400 uppercase font-medium">Expires</p>
            <p className={cn('text-xs font-medium', isExpiring ? 'text-amber-600' : isExp ? 'text-red-500' : 'text-stone-700')}>
              {formatDate(warranty.expiry)}
            </p>
          </div>
          {warranty.cost && (
            <div>
              <p className="text-[10px] text-stone-400 uppercase font-medium">Plan Cost</p>
              <p className="text-xs font-medium text-stone-700">${warranty.cost}</p>
            </div>
          )}
          {warranty.contact_phone && (
            <div>
              <p className="text-[10px] text-stone-400 uppercase font-medium">Contact</p>
              <a href={`tel:${warranty.contact_phone}`} className="text-xs text-forest-600 hover:underline">{warranty.contact_phone}</a>
            </div>
          )}
        </div>

        <WarrantyStatusBar expiry={warranty.expiry} />
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 page-content">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Warranties</h2>
          <p className="text-sm text-stone-400 mt-0.5">{MOCK_WARRANTIES.length} warranties tracked</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
          Add Warranty
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Active', count: active.length, color: 'text-emerald-600 bg-emerald-50', icon: <CheckCircle className="h-5 w-5" /> },
          { label: 'Expiring Soon', count: expiringSoon.length, color: 'text-amber-600 bg-amber-50', icon: <Clock className="h-5 w-5" /> },
          { label: 'Expired', count: expired.length, color: 'text-stone-500 bg-stone-100', icon: <AlertTriangle className="h-5 w-5" /> },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-stone-100 shadow-card p-4 flex items-center gap-3">
            <div className={cn('p-2.5 rounded-xl', s.color)}>{s.icon}</div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{s.count}</p>
              <p className="text-xs text-stone-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Expiring within 30 days alert */}
      {expiring30.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-semibold text-amber-800">
              {expiring30.length} warranty{expiring30.length > 1 ? 'ies expire' : ' expires'} within 30 days
            </p>
            <p className="text-xs text-amber-600 mt-0.5">
              {expiring30.map((w) => w.item).join(', ')} — consider renewing or purchasing extended coverage.
            </p>
          </div>
        </div>
      )}

      {/* Expiring soon section */}
      {expiringSoon.length > 0 && (
        <div>
          <h3 className="font-semibold text-stone-700 text-sm mb-3 flex items-center gap-2">
            <Clock className="h-4 w-4 text-amber-500" />
            Expiring Soon ({expiringSoon.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {expiringSoon.map((w, i) => <WarrantyCard key={w.id} warranty={w} index={i} />)}
          </div>
        </div>
      )}

      {/* Active */}
      {active.length > 0 && (
        <div>
          <h3 className="font-semibold text-stone-700 text-sm mb-3 flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-500" />
            Active ({active.length})
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {active.map((w, i) => <WarrantyCard key={w.id} warranty={w} index={i} />)}
          </div>
        </div>
      )}

      {/* Expired */}
      {expired.length > 0 && (
        <div>
          <h3 className="font-semibold text-stone-500 text-sm mb-3">Expired ({expired.length})</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {expired.map((w, i) => <WarrantyCard key={w.id} warranty={w} index={i} />)}
          </div>
        </div>
      )}

      {/* Add Modal */}
      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Warranty"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Add Warranty</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Item Name *" value={form.item} onChange={(e) => setForm({ ...form, item: e.target.value })} placeholder="e.g. Samsung 65&quot; TV" required />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Provider" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} placeholder="e.g. Samsung" />
            <Select label="Coverage Type" value={form.coverage} onChange={(e) => setForm({ ...form, coverage: e.target.value })} options={COVERAGE_OPTIONS} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start Date" type="date" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
            <Input label="Expiration Date" type="date" value={form.expiry} onChange={(e) => setForm({ ...form, expiry: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Contact Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="1-800-..." />
            <Input label="Contact Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="support@..." />
          </div>
          <Input label="Plan Cost ($)" type="number" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} placeholder="Optional" />
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Coverage details..." />
        </form>
      </Modal>
    </div>
  )
}
