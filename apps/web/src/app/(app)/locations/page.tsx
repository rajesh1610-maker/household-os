'use client'

import React, { useState } from 'react'
import {
  MapPin, Plus, Sofa, UtensilsCrossed, Bed, Car, Briefcase,
  Package, Shirt, Home, Wrench, Pencil, Trash2, ChevronRight
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input, Select } from '@/components/ui/Input'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const LOCATION_TYPE_OPTIONS = [
  { value: 'room', label: 'Room' },
  { value: 'closet', label: 'Closet' },
  { value: 'cabinet', label: 'Cabinet' },
  { value: 'shelf', label: 'Shelf' },
  { value: 'zone', label: 'Zone' },
  { value: 'garage', label: 'Garage' },
  { value: 'outdoor', label: 'Outdoor' },
]

const MOCK_LOCATIONS = [
  { id: 1, name: 'Living Room', type: 'room', item_count: 18, description: 'Main living and entertainment area', color: 'text-amber-600 bg-amber-50', icon: <Sofa className="h-6 w-6" /> },
  { id: 2, name: 'Kitchen', type: 'room', item_count: 24, description: 'Kitchen and dining area', color: 'text-orange-600 bg-orange-50', icon: <UtensilsCrossed className="h-6 w-6" /> },
  { id: 3, name: 'Master Bedroom', type: 'room', item_count: 15, description: 'Primary bedroom', color: 'text-blue-600 bg-blue-50', icon: <Bed className="h-6 w-6" /> },
  { id: 4, name: 'Garage', type: 'garage', item_count: 32, description: 'Two-car garage and workshop', color: 'text-stone-600 bg-stone-100', icon: <Car className="h-6 w-6" /> },
  { id: 5, name: 'Home Office', type: 'room', item_count: 12, description: 'Work and study space', color: 'text-indigo-600 bg-indigo-50', icon: <Briefcase className="h-6 w-6" /> },
  { id: 6, name: 'Hallway Closet', type: 'closet', item_count: 8, description: 'Main hallway storage', color: 'text-emerald-600 bg-emerald-50', icon: <Shirt className="h-6 w-6" /> },
  { id: 7, name: 'Laundry Room', type: 'room', item_count: 6, description: 'Washer, dryer and utility storage', color: 'text-sky-600 bg-sky-50', icon: <Home className="h-6 w-6" /> },
  { id: 8, name: 'Utility Room', type: 'zone', item_count: 4, description: 'HVAC, water heater, breaker panel', color: 'text-slate-600 bg-slate-100', icon: <Wrench className="h-6 w-6" /> },
  { id: 9, name: 'Backyard', type: 'outdoor', item_count: 9, description: 'Patio, grill, and garden', color: 'text-green-600 bg-green-50', icon: <MapPin className="h-6 w-6" /> },
  { id: 10, name: 'Guest Bedroom', type: 'room', item_count: 7, description: 'Guest room', color: 'text-purple-600 bg-purple-50', icon: <Bed className="h-6 w-6" /> },
]

const typeColor: Record<string, string> = {
  room: 'bg-blue-50 text-blue-600',
  closet: 'bg-emerald-50 text-emerald-600',
  cabinet: 'bg-amber-50 text-amber-600',
  shelf: 'bg-orange-50 text-orange-600',
  zone: 'bg-slate-100 text-slate-600',
  garage: 'bg-stone-100 text-stone-600',
  outdoor: 'bg-green-50 text-green-600',
}

export default function LocationsPage() {
  const [addOpen, setAddOpen] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null)
  const [form, setForm] = useState({ name: '', type: 'room', description: '' })

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`Location "${form.name}" added`)
    setAddOpen(false)
    setForm({ name: '', type: 'room', description: '' })
  }

  const selected = MOCK_LOCATIONS.find((l) => l.id === selectedLocation)

  return (
    <div className="max-w-6xl mx-auto space-y-5 page-content">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Locations</h2>
          <p className="text-sm text-stone-400 mt-0.5">{MOCK_LOCATIONS.length} locations · {MOCK_LOCATIONS.reduce((s, l) => s + l.item_count, 0)} total items</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
          Add Location
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Rooms', count: MOCK_LOCATIONS.filter((l) => l.type === 'room').length, color: 'text-blue-600 bg-blue-50' },
          { label: 'Storage', count: MOCK_LOCATIONS.filter((l) => ['closet', 'cabinet', 'shelf'].includes(l.type)).length, color: 'text-emerald-600 bg-emerald-50' },
          { label: 'Garages', count: MOCK_LOCATIONS.filter((l) => l.type === 'garage').length, color: 'text-stone-600 bg-stone-100' },
          { label: 'Outdoor', count: MOCK_LOCATIONS.filter((l) => l.type === 'outdoor').length, color: 'text-green-600 bg-green-50' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl border border-stone-100 shadow-card p-4 flex items-center gap-3">
            <div className={cn('p-2 rounded-lg', stat.color)}>
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <p className="text-2xl font-bold text-stone-900">{stat.count}</p>
              <p className="text-xs text-stone-400">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Location grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {MOCK_LOCATIONS.map((loc, i) => (
          <div
            key={loc.id}
            className={cn(
              'stagger-item bg-white rounded-xl border shadow-card card-hover cursor-pointer',
              selectedLocation === loc.id ? 'border-forest-400 ring-2 ring-forest-200' : 'border-stone-100'
            )}
            style={{ animationDelay: `${i * 30}ms` }}
            onClick={() => setSelectedLocation(loc.id === selectedLocation ? null : loc.id)}
          >
            <div className={cn('flex items-center justify-center h-24 rounded-t-xl', loc.color, 'bg-opacity-50')}>
              <div className={cn('p-3 rounded-2xl', loc.color)}>
                {loc.icon}
              </div>
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between mb-1">
                <h4 className="font-semibold text-stone-900 text-sm">{loc.name}</h4>
                <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100">
                  <button
                    onClick={(e) => { e.stopPropagation(); toast('Edit coming soon') }}
                    className="p-1 rounded text-stone-400 hover:text-forest-600"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
              </div>
              <div className="flex items-center gap-1.5 mb-2">
                <span className={cn('text-[10px] font-medium px-1.5 py-0.5 rounded-md capitalize', typeColor[loc.type] ?? 'bg-stone-100 text-stone-600')}>
                  {loc.type}
                </span>
              </div>
              {loc.description && <p className="text-xs text-stone-400 line-clamp-1 mb-2">{loc.description}</p>}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-stone-500">
                  <Package className="h-3 w-3" />
                  <span>{loc.item_count} items</span>
                </div>
                <button className="text-xs text-forest-600 hover:text-forest-700 flex items-center gap-0.5">
                  View <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Selected location detail */}
      {selected && (
        <Card className="border-forest-200 bg-forest-50/30">
          <div className="flex items-center gap-3 mb-4">
            <div className={cn('p-2.5 rounded-xl', selected.color)}>
              {selected.icon}
            </div>
            <div>
              <h3 className="font-semibold text-stone-900">{selected.name}</h3>
              <p className="text-xs text-stone-500 capitalize">{selected.type} · {selected.item_count} items</p>
            </div>
            <button onClick={() => setSelectedLocation(null)} className="ml-auto text-stone-400 hover:text-stone-600 text-xs">
              Close
            </button>
          </div>
          <p className="text-sm text-stone-600">{selected.description}</p>
          <div className="mt-4 pt-4 border-t border-stone-100">
            <Button variant="secondary" size="sm" onClick={() => toast('Filter by location coming soon')}>
              View items in {selected.name}
            </Button>
          </div>
        </Card>
      )}

      {/* Add Location Modal */}
      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add Location"
        description="Add a new room or storage location"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Add Location</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input
            label="Location Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Living Room"
            required
          />
          <Select
            label="Type"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            options={LOCATION_TYPE_OPTIONS}
          />
          <Input
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Optional description"
          />
        </form>
      </Modal>
    </div>
  )
}
