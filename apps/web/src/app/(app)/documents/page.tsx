'use client'

import React, { useState } from 'react'
import { FileText, Upload, Search, File, Image, FileSpreadsheet, Trash2, Download, Plus } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Modal } from '@/components/ui/Modal'
import { Input, Select, Textarea } from '@/components/ui/Input'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn, formatDate, formatFileSize } from '@/lib/utils'
import toast from 'react-hot-toast'

type DocCategory = 'all' | 'receipt' | 'warranty' | 'manual' | 'insurance' | 'id' | 'contract' | 'other'

const CATEGORY_TABS: { key: DocCategory; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'receipt', label: 'Receipts' },
  { key: 'warranty', label: 'Warranties' },
  { key: 'manual', label: 'Manuals' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'id', label: 'IDs' },
  { key: 'contract', label: 'Contracts' },
  { key: 'other', label: 'Other' },
]

const docColors: Record<string, { bg: string; icon: string }> = {
  receipt: { bg: 'bg-green-50', icon: 'text-green-600' },
  warranty: { bg: 'bg-orange-50', icon: 'text-orange-600' },
  manual: { bg: 'bg-blue-50', icon: 'text-blue-600' },
  insurance: { bg: 'bg-teal-50', icon: 'text-teal-600' },
  id: { bg: 'bg-purple-50', icon: 'text-purple-600' },
  contract: { bg: 'bg-indigo-50', icon: 'text-indigo-600' },
  other: { bg: 'bg-stone-100', icon: 'text-stone-500' },
}

const MOCK_DOCS = [
  { id: 1, name: 'Samsung TV Receipt.pdf', category: 'receipt', size: 245000, date: '2022-11-25', item: 'Samsung 65" TV', file_type: 'pdf' },
  { id: 2, name: 'Home Insurance Policy 2026.pdf', category: 'insurance', size: 2800000, date: '2026-01-01', item: null, file_type: 'pdf' },
  { id: 3, name: 'LG Refrigerator Warranty.pdf', category: 'warranty', size: 380000, date: '2020-06-15', item: 'LG Refrigerator', file_type: 'pdf' },
  { id: 4, name: 'Car Registration 2026.pdf', category: 'id', size: 520000, date: '2026-01-15', item: 'Honda Accord', file_type: 'pdf' },
  { id: 5, name: 'KitchenAid Mixer Manual.pdf', category: 'manual', size: 4200000, date: '2021-12-10', item: 'KitchenAid Mixer', file_type: 'pdf' },
  { id: 6, name: 'HVAC Service Contract.pdf', category: 'contract', size: 650000, date: '2025-08-01', item: 'Carrier HVAC', file_type: 'pdf' },
  { id: 7, name: 'Bosch Dishwasher Receipt.jpg', category: 'receipt', size: 890000, date: '2020-09-12', item: 'Bosch Dishwasher', file_type: 'jpg' },
  { id: 8, name: 'Passport Scan.jpg', category: 'id', size: 1200000, date: '2023-06-01', item: null, file_type: 'jpg' },
  { id: 9, name: 'Auto Insurance Policy.pdf', category: 'insurance', size: 1800000, date: '2026-01-20', item: 'Honda Accord', file_type: 'pdf' },
  { id: 10, name: 'Samsung Washer Manual.pdf', category: 'manual', size: 3500000, date: '2021-07-20', item: 'Samsung Washer', file_type: 'pdf' },
  { id: 11, name: 'MacBook AppleCare Receipt.pdf', category: 'receipt', size: 190000, date: '2023-03-01', item: 'MacBook Pro', file_type: 'pdf' },
  { id: 12, name: 'Home Warranty Plan.pdf', category: 'warranty', size: 920000, date: '2024-01-01', item: null, file_type: 'pdf' },
  { id: 13, name: 'Lease Agreement 2025.pdf', category: 'contract', size: 1400000, date: '2025-01-01', item: null, file_type: 'pdf' },
  { id: 14, name: 'Dyson Vacuum Receipt.pdf', category: 'receipt', size: 215000, date: '2024-01-05', item: 'Dyson V15', file_type: 'pdf' },
  { id: 15, name: 'Life Insurance Policy.pdf', category: 'insurance', size: 2200000, date: '2023-09-01', item: null, file_type: 'pdf' },
]

const CATEGORY_OPTIONS = [
  { value: 'receipt', label: 'Receipt' },
  { value: 'warranty', label: 'Warranty' },
  { value: 'manual', label: 'Manual' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'id', label: 'ID / Registration' },
  { value: 'contract', label: 'Contract' },
  { value: 'other', label: 'Other' },
]

function FileIcon({ type, category }: { type: string; category: string }) {
  const colors = docColors[category] ?? docColors.other
  if (type === 'jpg' || type === 'png') {
    return (
      <div className={cn('p-2.5 rounded-xl shrink-0', colors.bg)}>
        <Image className={cn('h-5 w-5', colors.icon)} />
      </div>
    )
  }
  if (type === 'xlsx' || type === 'csv') {
    return (
      <div className={cn('p-2.5 rounded-xl shrink-0', colors.bg)}>
        <FileSpreadsheet className={cn('h-5 w-5', colors.icon)} />
      </div>
    )
  }
  return (
    <div className={cn('p-2.5 rounded-xl shrink-0', colors.bg)}>
      <FileText className={cn('h-5 w-5', colors.icon)} />
    </div>
  )
}

export default function DocumentsPage() {
  const [activeCategory, setActiveCategory] = useState<DocCategory>('all')
  const [search, setSearch] = useState('')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [form, setForm] = useState({ name: '', category: 'receipt', notes: '', item: '' })

  const filtered = MOCK_DOCS.filter((doc) => {
    const matchCat = activeCategory === 'all' || doc.category === activeCategory
    const matchSearch = !search || doc.name.toLowerCase().includes(search.toLowerCase()) || (doc.item?.toLowerCase().includes(search.toLowerCase()) ?? false)
    return matchCat && matchSearch
  })

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Document uploaded successfully')
    setUploadOpen(false)
  }

  return (
    <div className="max-w-6xl mx-auto space-y-5 page-content">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Document Vault</h2>
          <p className="text-sm text-stone-400 mt-0.5">{MOCK_DOCS.length} documents stored securely</p>
        </div>
        <Button variant="primary" size="sm" leftIcon={<Upload className="h-4 w-4" />} onClick={() => setUploadOpen(true)}>
          Upload Document
        </Button>
      </div>

      {/* Category tabs */}
      <div className="flex items-center gap-1 overflow-x-auto pb-1">
        {CATEGORY_TABS.map((tab) => {
          const count = tab.key === 'all' ? MOCK_DOCS.length : MOCK_DOCS.filter((d) => d.category === tab.key).length
          return (
            <button
              key={tab.key}
              onClick={() => setActiveCategory(tab.key)}
              className={cn(
                'flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors',
                activeCategory === tab.key
                  ? 'bg-forest-600 text-white'
                  : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
              )}
            >
              {tab.label}
              {count > 0 && (
                <span className={cn(
                  'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                  activeCategory === tab.key ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-500'
                )}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-stone-400" />
        <input
          type="text"
          placeholder="Search documents..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm border border-stone-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-forest-600/20 focus:border-forest-600"
        />
      </div>

      {/* Document grid */}
      {filtered.length === 0 ? (
        <EmptyState preset="documents" actionLabel="Upload Document" onAction={() => setUploadOpen(true)} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((doc, i) => (
            <div
              key={doc.id}
              className={cn('stagger-item bg-white rounded-xl border border-stone-100 shadow-card card-hover group cursor-pointer p-4')}
              style={{ animationDelay: `${i * 25}ms` }}
            >
              <div className="flex items-start gap-3 mb-3">
                <FileIcon type={doc.file_type} category={doc.category} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-stone-800 line-clamp-2 leading-tight">{doc.name}</p>
                  {doc.item && <p className="text-xs text-stone-400 mt-0.5 truncate">{doc.item}</p>}
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge label={doc.category} variant="category" />
                  <span className="text-[10px] text-stone-400">{formatFileSize(doc.size)}</span>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => toast.success('Download started')}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-forest-600 hover:bg-forest-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => toast.error('Delete coming soon')}
                    className="p-1.5 rounded-lg text-stone-400 hover:text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-stone-300 mt-2">{formatDate(doc.date)}</p>
            </div>
          ))}
        </div>
      )}

      {/* Upload Modal */}
      <Modal
        open={uploadOpen}
        onOpenChange={setUploadOpen}
        title="Upload Document"
        description="Add a document to your household vault"
        footer={
          <>
            <Button variant="secondary" onClick={() => setUploadOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleUpload}>Upload</Button>
          </>
        }
      >
        <form onSubmit={handleUpload} className="space-y-4">
          {/* Drag & drop area */}
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => { e.preventDefault(); setIsDragging(false); toast.success('File selected') }}
            className={cn(
              'flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 transition-colors cursor-pointer',
              isDragging ? 'border-forest-400 bg-forest-50' : 'border-stone-200 bg-stone-50/50 hover:border-forest-300 hover:bg-forest-50/30'
            )}
          >
            <Upload className="h-8 w-8 text-stone-300 mb-2" />
            <p className="text-sm font-medium text-stone-600">Drop files here or click to browse</p>
            <p className="text-xs text-stone-400 mt-1">PDF, JPG, PNG, XLSX up to 20MB</p>
          </div>
          <Input
            label="Document Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Home Insurance Policy 2026"
          />
          <Select
            label="Category"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            options={CATEGORY_OPTIONS}
          />
          <Input
            label="Linked Item (optional)"
            value={form.item}
            onChange={(e) => setForm({ ...form, item: e.target.value })}
            placeholder="e.g. Samsung 65&quot; TV"
          />
          <Textarea
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
            placeholder="Any notes about this document..."
          />
        </form>
      </Modal>
    </div>
  )
}
