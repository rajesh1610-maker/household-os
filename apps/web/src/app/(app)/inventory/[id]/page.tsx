'use client'

import React, { useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import {
  ArrowLeft, Package, Monitor, Shield, Wrench, FileText,
  Clock, MapPin, Tag, DollarSign, Calendar, Hash,
  CheckCircle, AlertTriangle
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { cn, formatDate, formatCurrency, getConditionDot } from '@/lib/utils'

const MOCK_ITEM = {
  id: 1,
  name: 'Samsung 65" QLED TV',
  category: 'Electronics',
  location: 'Living Room',
  condition: 'excellent',
  brand: 'Samsung',
  model: 'QN65Q80C',
  serial_number: 'SN-TV-001234',
  purchase_price: 1299,
  purchase_date: '2022-11-25',
  purchase_location: 'Best Buy',
  notes: 'Purchased during Black Friday sale. Wall-mounted above fireplace.',
  is_insured: true,
}

const MOCK_WARRANTY = {
  provider: 'Samsung',
  coverage: 'Manufacturer',
  start: '2022-11-25',
  expiry: '2026-04-28',
  contact: '1-800-SAMSUNG',
}

const MOCK_MAINTENANCE = [
  { id: 1, name: 'Clean TV Screen', interval: 'Monthly', last_done: '2026-03-15', next_due: '2026-04-15', status: 'due' },
]

const MOCK_DOCS = [
  { id: 1, name: 'Samsung TV Receipt.pdf', category: 'receipt', size: '245 KB', date: '2022-11-25' },
  { id: 2, name: 'Samsung TV Manual.pdf', category: 'manual', size: '4.2 MB', date: '2022-11-25' },
]

const MOCK_HISTORY = [
  { id: 1, action: 'Item created', user: 'Ciarán', date: '2022-11-26' },
  { id: 2, action: 'Warranty added', user: 'Ciarán', date: '2022-11-26' },
  { id: 3, action: 'Receipt uploaded', user: 'Aoife', date: '2022-11-27' },
  { id: 4, action: 'Notes updated', user: 'Ciarán', date: '2023-02-10' },
]

const TABS = ['Overview', 'Documents', 'Warranty', 'Maintenance', 'History'] as const
type Tab = typeof TABS[number]

export default function ItemDetailPage() {
  const router = useRouter()
  const params = useParams()
  const [activeTab, setActiveTab] = useState<Tab>('Overview')

  const item = MOCK_ITEM

  return (
    <div className="max-w-4xl mx-auto space-y-5 page-content">
      {/* Back + Header */}
      <div className="flex items-start gap-4">
        <button
          onClick={() => router.back()}
          className="p-2 rounded-xl text-stone-400 hover:text-stone-600 hover:bg-stone-100 mt-0.5 shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-stone-900">{item.name}</h2>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <Badge label={item.category} variant="category" />
                <div className="flex items-center gap-1">
                  <span className={cn('w-2 h-2 rounded-full', getConditionDot(item.condition))} />
                  <span className="text-xs text-stone-500 capitalize">{item.condition}</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-stone-400">
                  <MapPin className="h-3 w-3" />
                  {item.location}
                </div>
                {item.is_insured && (
                  <div className="flex items-center gap-1 text-xs text-emerald-600">
                    <CheckCircle className="h-3 w-3" />
                    Insured
                  </div>
                )}
              </div>
            </div>
            <Button variant="secondary" size="sm">Edit</Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 gap-1">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={cn(
              'px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px',
              activeTab === tab
                ? 'border-forest-600 text-forest-600'
                : 'border-transparent text-stone-500 hover:text-stone-700'
            )}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === 'Overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 animate-fade-in">
          <Card>
            <h3 className="font-semibold text-stone-700 text-sm mb-4 flex items-center gap-2">
              <Package className="h-4 w-4 text-forest-600" />
              Item Details
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Brand', value: item.brand, icon: <Tag className="h-3.5 w-3.5" /> },
                { label: 'Model', value: item.model, icon: <Hash className="h-3.5 w-3.5" /> },
                { label: 'Serial Number', value: item.serial_number, icon: <Hash className="h-3.5 w-3.5" /> },
                { label: 'Location', value: item.location, icon: <MapPin className="h-3.5 w-3.5" /> },
              ].map(({ label, value, icon }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs text-stone-400">{icon}{label}</span>
                  <span className="text-sm font-medium text-stone-700">{value ?? '—'}</span>
                </div>
              ))}
            </div>
          </Card>
          <Card>
            <h3 className="font-semibold text-stone-700 text-sm mb-4 flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-forest-600" />
              Purchase Info
            </h3>
            <div className="space-y-3">
              {[
                { label: 'Purchase Price', value: formatCurrency(item.purchase_price), icon: <DollarSign className="h-3.5 w-3.5" /> },
                { label: 'Purchase Date', value: formatDate(item.purchase_date), icon: <Calendar className="h-3.5 w-3.5" /> },
                { label: 'Purchased From', value: item.purchase_location, icon: <Tag className="h-3.5 w-3.5" /> },
                { label: 'Condition', value: item.condition.charAt(0).toUpperCase() + item.condition.slice(1), icon: <CheckCircle className="h-3.5 w-3.5" /> },
              ].map(({ label, value, icon }) => (
                <div key={label} className="flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-xs text-stone-400">{icon}{label}</span>
                  <span className="text-sm font-medium text-stone-700">{value ?? '—'}</span>
                </div>
              ))}
            </div>
          </Card>
          {item.notes && (
            <Card className="md:col-span-2">
              <h3 className="font-semibold text-stone-700 text-sm mb-2">Notes</h3>
              <p className="text-sm text-stone-600 leading-relaxed">{item.notes}</p>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'Documents' && (
        <div className="space-y-3 animate-fade-in">
          {MOCK_DOCS.map((doc) => (
            <div key={doc.id} className="flex items-center gap-3 bg-white rounded-xl border border-stone-100 p-4 hover:bg-stone-50 transition-colors cursor-pointer">
              <div className="p-2.5 rounded-xl bg-purple-50">
                <FileText className="h-5 w-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-stone-800">{doc.name}</p>
                <p className="text-xs text-stone-400">{doc.category} · {doc.size} · {formatDate(doc.date)}</p>
              </div>
              <Badge label={doc.category} variant="category" />
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Warranty' && (
        <div className="animate-fade-in">
          <Card>
            <div className="flex items-start gap-3 mb-5">
              <div className="p-2.5 rounded-xl bg-orange-50">
                <Shield className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <h3 className="font-semibold text-stone-800">{MOCK_WARRANTY.coverage} Warranty</h3>
                <p className="text-sm text-stone-500">by {MOCK_WARRANTY.provider}</p>
              </div>
              <div className="ml-auto">
                <Badge label="expiring" variant="status" pulse />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Start Date', value: formatDate(MOCK_WARRANTY.start) },
                { label: 'Expiry Date', value: formatDate(MOCK_WARRANTY.expiry) },
                { label: 'Provider', value: MOCK_WARRANTY.provider },
                { label: 'Contact', value: MOCK_WARRANTY.contact },
              ].map(({ label, value }) => (
                <div key={label}>
                  <p className="text-xs text-stone-400 mb-0.5">{label}</p>
                  <p className="text-sm font-medium text-stone-800">{value}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-amber-50 rounded-lg border border-amber-100">
              <div className="flex items-center gap-2 text-amber-700">
                <AlertTriangle className="h-4 w-4" />
                <p className="text-sm font-medium">Warranty expires in 13 days</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'Maintenance' && (
        <div className="space-y-3 animate-fade-in">
          {MOCK_MAINTENANCE.map((plan) => (
            <div key={plan.id} className="flex items-center gap-3 bg-white rounded-xl border border-stone-100 p-4">
              <div className="p-2.5 rounded-xl bg-amber-50">
                <Wrench className="h-5 w-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-stone-800">{plan.name}</p>
                <p className="text-xs text-stone-400">{plan.interval} · Last done {formatDate(plan.last_done)}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-stone-600 font-medium">Next: {formatDate(plan.next_due)}</p>
                <Badge label={plan.status} variant="status" className="mt-1" />
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'History' && (
        <div className="space-y-3 animate-fade-in">
          {MOCK_HISTORY.map((event) => (
            <div key={event.id} className="flex items-center gap-3 py-3 border-b border-stone-100 last:border-0">
              <div className="w-2 h-2 rounded-full bg-forest-500 mt-0.5 shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-stone-700">
                  <span className="font-medium">{event.user}</span> — {event.action}
                </p>
              </div>
              <p className="text-xs text-stone-400">{formatDate(event.date)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
