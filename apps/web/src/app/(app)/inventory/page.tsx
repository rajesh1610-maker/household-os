'use client'

import React, { useState } from 'react'
import {
  Package, Plus, Search, LayoutGrid, List, Pencil, Trash2,
  Monitor, Zap, Sofa, Wrench, UtensilsCrossed, Car, Shirt, MapPin
} from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn, formatDate, formatCurrency, getConditionDot } from '@/lib/utils'
import toast from 'react-hot-toast'

const CATEGORIES = ['All', 'Electronics', 'Appliances', 'Furniture', 'Tools', 'Kitchen', 'Automotive', 'Clothing', 'Other']
const CONDITIONS = ['All', 'new', 'excellent', 'good', 'fair', 'poor', 'broken']

const categoryIcon: Record<string, React.ReactNode> = {
  Electronics: <Monitor className="h-5 w-5" />,
  Appliances: <Zap className="h-5 w-5" />,
  Furniture: <Sofa className="h-5 w-5" />,
  Tools: <Wrench className="h-5 w-5" />,
  Kitchen: <UtensilsCrossed className="h-5 w-5" />,
  Automotive: <Car className="h-5 w-5" />,
  Clothing: <Shirt className="h-5 w-5" />,
  Other: <Package className="h-5 w-5" />,
}

const categoryColor: Record<string, string> = {
  Electronics: 'text-blue-600 bg-blue-50',
  Appliances: 'text-purple-600 bg-purple-50',
  Furniture: 'text-amber-600 bg-amber-50',
  Tools: 'text-stone-600 bg-stone-100',
  Kitchen: 'text-orange-600 bg-orange-50',
  Automotive: 'text-slate-600 bg-slate-100',
  Clothing: 'text-rose-600 bg-rose-50',
  Other: 'text-stone-500 bg-stone-50',
}

const MOCK_ITEMS = [
  { id: 1, name: 'Samsung 65" QLED TV', category: 'Electronics', location: 'Living Room', condition: 'excellent', brand: 'Samsung', model: 'QN65Q80C', purchase_price: 1299, purchase_date: '2022-11-25', serial_number: 'SN-TV-001' },
  { id: 2, name: 'KitchenAid Stand Mixer', category: 'Kitchen', location: 'Kitchen', condition: 'good', brand: 'KitchenAid', model: 'KSM150PS', purchase_price: 449, purchase_date: '2021-12-10', serial_number: 'SN-MX-002' },
  { id: 3, name: 'LG French Door Refrigerator', category: 'Appliances', location: 'Kitchen', condition: 'good', brand: 'LG', model: 'LRMVS3006S', purchase_price: 2199, purchase_date: '2020-06-15', serial_number: 'SN-RF-003' },
  { id: 4, name: 'MacBook Pro 16"', category: 'Electronics', location: 'Home Office', condition: 'excellent', brand: 'Apple', model: 'MK1E3LL/A', purchase_price: 2499, purchase_date: '2023-03-01', serial_number: 'SN-MB-004' },
  { id: 5, name: 'Sectional Sofa', category: 'Furniture', location: 'Living Room', condition: 'good', brand: 'Pottery Barn', model: 'Comfort Sectional', purchase_price: 3200, purchase_date: '2021-05-20', serial_number: null },
  { id: 6, name: 'Carrier HVAC Unit', category: 'Appliances', location: 'Utility Room', condition: 'good', brand: 'Carrier', model: '24ACC636A003', purchase_price: 3800, purchase_date: '2019-08-10', serial_number: 'SN-HVAC-006' },
  { id: 7, name: 'Dyson V15 Vacuum', category: 'Appliances', location: 'Hallway Closet', condition: 'new', brand: 'Dyson', model: 'V15 Detect', purchase_price: 749, purchase_date: '2024-01-05', serial_number: 'SN-VX-007' },
  { id: 8, name: 'Bosch Dishwasher', category: 'Appliances', location: 'Kitchen', condition: 'good', brand: 'Bosch', model: 'SHPM88Z75N', purchase_price: 1149, purchase_date: '2020-09-12', serial_number: 'SN-DW-008' },
  { id: 9, name: 'Milwaukee Drill Set', category: 'Tools', location: 'Garage', condition: 'good', brand: 'Milwaukee', model: 'M18 FUEL 2997', purchase_price: 389, purchase_date: '2022-04-22', serial_number: 'SN-DR-009' },
  { id: 10, name: 'Honda Accord 2022', category: 'Automotive', location: 'Garage', condition: 'excellent', brand: 'Honda', model: 'Accord EX-L', purchase_price: 32500, purchase_date: '2022-08-01', serial_number: '1HGCV2F37NA012345' },
  { id: 11, name: 'iPad Pro 12.9"', category: 'Electronics', location: 'Living Room', condition: 'excellent', brand: 'Apple', model: 'MNXR3LL/A', purchase_price: 1099, purchase_date: '2023-09-15', serial_number: 'SN-IP-011' },
  { id: 12, name: 'King Bed Frame', category: 'Furniture', location: 'Master Bedroom', condition: 'good', brand: 'West Elm', model: 'Mid-Century King', purchase_price: 1200, purchase_date: '2020-03-10', serial_number: null },
  { id: 13, name: 'Samsung Front Load Washer', category: 'Appliances', location: 'Laundry Room', condition: 'good', brand: 'Samsung', model: 'WF45R6100AW', purchase_price: 849, purchase_date: '2021-07-20', serial_number: 'SN-WS-013' },
  { id: 14, name: 'Traeger Pellet Grill', category: 'Appliances', location: 'Backyard', condition: 'good', brand: 'Traeger', model: 'Pro 780', purchase_price: 799, purchase_date: '2022-05-14', serial_number: 'SN-GR-014' },
  { id: 15, name: 'Sony WH-1000XM5 Headphones', category: 'Electronics', location: 'Home Office', condition: 'excellent', brand: 'Sony', model: 'WH-1000XM5', purchase_price: 349, purchase_date: '2023-07-04', serial_number: 'SN-HP-015' },
  { id: 16, name: 'IKEA Kallax Bookshelf', category: 'Furniture', location: 'Living Room', condition: 'good', brand: 'IKEA', model: 'Kallax 4x4', purchase_price: 179, purchase_date: '2019-11-30', serial_number: null },
  { id: 17, name: 'Weber Spirit II Grill', category: 'Appliances', location: 'Backyard', condition: 'fair', brand: 'Weber', model: 'Spirit II E-310', purchase_price: 499, purchase_date: '2018-06-15', serial_number: 'SN-WB-017' },
  { id: 18, name: 'Nest Thermostat', category: 'Electronics', location: 'Hallway', condition: 'good', brand: 'Google', model: 'Nest Learning 4th Gen', purchase_price: 249, purchase_date: '2022-01-15', serial_number: 'SN-NT-018' },
  { id: 19, name: 'Craftsman Toolbox', category: 'Tools', location: 'Garage', condition: 'good', brand: 'Craftsman', model: 'CMST22952', purchase_price: 229, purchase_date: '2020-12-25', serial_number: null },
  { id: 20, name: 'Casper King Mattress', category: 'Furniture', location: 'Master Bedroom', condition: 'excellent', brand: 'Casper', model: 'Original King', purchase_price: 1695, purchase_date: '2022-03-01', serial_number: null },
]

const LOCATION_OPTIONS = ['All', 'Living Room', 'Kitchen', 'Master Bedroom', 'Home Office', 'Garage', 'Laundry Room', 'Hallway', 'Utility Room', 'Backyard', 'Hallway Closet']

export default function InventoryPage() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [location, setLocation] = useState('All')
  const [condition, setCondition] = useState('All')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'Electronics', location: '', brand: '', model: '', serial: '', condition: 'good', price: '', date: '', notes: '' })

  const filtered = MOCK_ITEMS.filter((item) => {
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase()) || item.brand?.toLowerCase().includes(search.toLowerCase())
    const matchCat = category === 'All' || item.category === category
    const matchLoc = location === 'All' || item.location === location
    const matchCond = condition === 'All' || item.condition === condition
    return matchSearch && matchCat && matchLoc && matchCond
  })

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success(`"${form.name}" added to inventory`)
    setAddOpen(false)
    setForm({ name: '', category: 'Electronics', location: '', brand: '', model: '', serial: '', condition: 'good', price: '', date: '', notes: '' })
  }

  return (
    <div className="max-w-7xl mx-auto space-y-5 page-content">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Inventory</h2>
          <p className="text-sm text-stone-400 mt-0.5">{MOCK_ITEMS.length} items tracked</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setAddOpen(true)}>
          Add Item
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 bg-white border border-stone-100 rounded-xl p-3 shadow-card">
        <div className="flex-1 min-w-48">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
            <input
              type="text"
              placeholder="Search items..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-stone-200 rounded-lg bg-stone-50 focus:outline-none focus:ring-2 focus:ring-forest-600/20 focus:border-forest-600 focus:bg-white"
            />
          </div>
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="text-sm border border-stone-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-forest-600/20"
        >
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="text-sm border border-stone-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-forest-600/20"
        >
          {LOCATION_OPTIONS.map((l) => <option key={l}>{l}</option>)}
        </select>
        <select
          value={condition}
          onChange={(e) => setCondition(e.target.value)}
          className="text-sm border border-stone-200 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-forest-600/20"
        >
          {CONDITIONS.map((c) => <option key={c}>{c}</option>)}
        </select>

        {/* View toggle */}
        <div className="flex items-center border border-stone-200 rounded-lg overflow-hidden ml-auto">
          <button
            onClick={() => setView('grid')}
            className={cn('p-2 transition-colors', view === 'grid' ? 'bg-forest-600 text-white' : 'text-stone-400 hover:bg-stone-50')}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setView('list')}
            className={cn('p-2 transition-colors', view === 'list' ? 'bg-forest-600 text-white' : 'text-stone-400 hover:bg-stone-50')}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Count */}
      {search || category !== 'All' || location !== 'All' || condition !== 'All' ? (
        <p className="text-sm text-stone-500">{filtered.length} of {MOCK_ITEMS.length} items</p>
      ) : null}

      {/* Grid View */}
      {view === 'grid' && (
        filtered.length === 0 ? (
          <EmptyState preset="inventory" actionLabel="Add Item" onAction={() => setAddOpen(true)} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map((item, i) => {
              const iconColor = categoryColor[item.category] ?? 'text-stone-500 bg-stone-50'
              const icon = categoryIcon[item.category] ?? <Package className="h-5 w-5" />
              return (
                <div
                  key={item.id}
                  className="stagger-item bg-white rounded-xl border border-stone-100 shadow-card card-hover group cursor-pointer"
                  style={{ animationDelay: `${i * 25}ms` }}
                >
                  {/* Photo placeholder */}
                  <div className={cn('flex items-center justify-center h-32 rounded-t-xl', iconColor, 'bg-opacity-40')}>
                    <div className={cn('p-3 rounded-2xl', iconColor)}>
                      {icon}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h4 className="text-sm font-semibold text-stone-900 leading-tight line-clamp-2">{item.name}</h4>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={(e) => { e.stopPropagation(); toast('Edit coming soon') }}
                          className="p-1 rounded-md text-stone-400 hover:text-forest-600 hover:bg-forest-50"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); toast.error('Delete coming soon') }}
                          className="p-1 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {(item.brand || item.model) && (
                      <p className="text-xs text-stone-400 mb-2 truncate">{[item.brand, item.model].filter(Boolean).join(' · ')}</p>
                    )}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <div className={cn('flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium', iconColor)}>
                        <MapPin className="h-2.5 w-2.5" />
                        {item.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <span className={cn('w-2 h-2 rounded-full', getConditionDot(item.condition))} />
                        <span className="text-xs text-stone-400 capitalize">{item.condition}</span>
                      </div>
                    </div>
                    {item.purchase_price && (
                      <p className="text-xs font-semibold text-stone-600 mt-2">{formatCurrency(item.purchase_price)}</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )
      )}

      {/* List View */}
      {view === 'list' && (
        filtered.length === 0 ? (
          <EmptyState preset="inventory" actionLabel="Add Item" onAction={() => setAddOpen(true)} />
        ) : (
          <div className="bg-white rounded-xl border border-stone-100 shadow-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50/50">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Name</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden md:table-cell">Category</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden lg:table-cell">Location</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide">Condition</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden xl:table-cell">Purchase Date</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-stone-500 uppercase tracking-wide hidden lg:table-cell">Value</th>
                  <th className="px-4 py-3 w-20" />
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {filtered.map((item, i) => {
                  const iconColor = categoryColor[item.category] ?? 'text-stone-500 bg-stone-50'
                  const icon = categoryIcon[item.category] ?? <Package className="h-4 w-4" />
                  return (
                    <tr key={item.id} className={cn('hover:bg-stone-50/60 transition-colors stagger-item')} style={{ animationDelay: `${i * 20}ms` }}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={cn('p-1.5 rounded-lg shrink-0', iconColor)}>{icon}</div>
                          <div>
                            <p className="font-medium text-stone-800">{item.name}</p>
                            {item.brand && <p className="text-xs text-stone-400">{item.brand}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 hidden md:table-cell">
                        <Badge label={item.category} variant="category" />
                      </td>
                      <td className="px-4 py-3 text-stone-500 text-xs hidden lg:table-cell">{item.location}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <span className={cn('w-2 h-2 rounded-full', getConditionDot(item.condition))} />
                          <span className="text-xs capitalize text-stone-600">{item.condition}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-500 hidden xl:table-cell">{formatDate(item.purchase_date)}</td>
                      <td className="px-4 py-3 text-right font-medium text-stone-700 hidden lg:table-cell">{formatCurrency(item.purchase_price)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => toast('Edit coming soon')}
                            className="p-1.5 rounded-md text-stone-400 hover:text-forest-600 hover:bg-forest-50"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => toast.error('Delete coming soon')}
                            className="p-1.5 rounded-md text-stone-400 hover:text-red-500 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )
      )}

      {/* Add Item Modal */}
      <Modal
        open={addOpen}
        onOpenChange={setAddOpen}
        title="Add New Item"
        description="Add an item to your household inventory"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAdd}>Add Item</Button>
          </>
        }
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <Input label="Item Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Samsung 65&quot; TV" required />
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              options={CATEGORIES.slice(1).map((c) => ({ value: c, label: c }))}
            />
            <Select
              label="Condition"
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              options={CONDITIONS.slice(1).map((c) => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))}
            />
          </div>
          <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Living Room" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} placeholder="e.g. Samsung" />
            <Input label="Model" value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} placeholder="e.g. QN65Q80C" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input label="Serial Number" value={form.serial} onChange={(e) => setForm({ ...form, serial: e.target.value })} placeholder="Optional" />
            <Input label="Purchase Price" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
          </div>
          <Input label="Purchase Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          <Textarea label="Notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Any additional details..." />
        </form>
      </Modal>
    </div>
  )
}
