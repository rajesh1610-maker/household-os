import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow, isAfter, isBefore, addDays, parseISO } from 'date-fns'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

function toDate(date: string | Date | null): Date | null {
  if (!date) return null
  if (date instanceof Date) return date
  try {
    return parseISO(date)
  } catch {
    return new Date(date)
  }
}

export function formatDate(date: string | Date | null): string {
  const d = toDate(date)
  if (!d) return '—'
  try {
    return format(d, 'MMM d, yyyy')
  } catch {
    return '—'
  }
}

export function formatDateShort(date: string | Date | null): string {
  const d = toDate(date)
  if (!d) return '—'
  try {
    return format(d, 'MMM d')
  } catch {
    return '—'
  }
}

export function formatRelative(date: string | Date | null): string {
  const d = toDate(date)
  if (!d) return '—'
  try {
    return formatDistanceToNow(d, { addSuffix: true })
  } catch {
    return '—'
  }
}

export function formatCurrency(amount: number | null, currency = 'USD'): string {
  if (amount === null || amount === undefined) return '—'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function isExpiringSoon(date: string | Date | null, days = 30): boolean {
  const d = toDate(date)
  if (!d) return false
  const now = new Date()
  const threshold = addDays(now, days)
  return isAfter(d, now) && isBefore(d, threshold)
}

export function isOverdue(date: string | Date | null): boolean {
  const d = toDate(date)
  if (!d) return false
  return isBefore(d, new Date())
}

export function getDaysUntil(date: string | Date | null): number | null {
  const d = toDate(date)
  if (!d) return null
  const now = new Date()
  const diff = d.getTime() - now.getTime()
  return Math.ceil(diff / (1000 * 60 * 60 * 24))
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    active: 'bg-green-100 text-green-700 border-green-200',
    inactive: 'bg-gray-100 text-gray-600 border-gray-200',
    paused: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    cancelled: 'bg-red-100 text-red-600 border-red-200',
    completed: 'bg-blue-100 text-blue-700 border-blue-200',
    todo: 'bg-gray-100 text-gray-600 border-gray-200',
    in_progress: 'bg-blue-100 text-blue-700 border-blue-200',
    done: 'bg-green-100 text-green-700 border-green-200',
    overdue: 'bg-red-100 text-red-600 border-red-200',
    expiring: 'bg-amber-100 text-amber-700 border-amber-200',
    expired: 'bg-red-100 text-red-600 border-red-200',
    new: 'bg-purple-100 text-purple-700 border-purple-200',
  }
  return map[status?.toLowerCase()] ?? 'bg-gray-100 text-gray-600 border-gray-200'
}

export function getPriorityColor(priority: string): string {
  const map: Record<string, string> = {
    low: 'bg-gray-100 text-gray-600 border-gray-200',
    medium: 'bg-blue-100 text-blue-700 border-blue-200',
    high: 'bg-orange-100 text-orange-700 border-orange-200',
    urgent: 'bg-red-100 text-red-700 border-red-200',
  }
  return map[priority?.toLowerCase()] ?? 'bg-gray-100 text-gray-600'
}

export function getSeverityColor(severity: string): string {
  const map: Record<string, string> = {
    info: 'text-green-600 bg-green-50',
    warning: 'text-amber-600 bg-amber-50',
    alert: 'text-orange-600 bg-orange-50',
    critical: 'text-red-600 bg-red-50',
  }
  return map[severity?.toLowerCase()] ?? 'text-gray-600 bg-gray-50'
}

export function truncate(str: string, maxLength: number): string {
  if (!str) return ''
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength - 3) + '...'
}

export function formatFileSize(bytes: number | null): string {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}

export const CATEGORY_ICONS: Record<string, string> = {
  Electronics: 'Monitor',
  Appliances: 'Zap',
  Furniture: 'Sofa',
  Tools: 'Wrench',
  Clothing: 'Shirt',
  Sports: 'Activity',
  Kitchen: 'UtensilsCrossed',
  Garden: 'Flower2',
  Automotive: 'Car',
  Books: 'BookOpen',
  Toys: 'Gamepad2',
  Art: 'Palette',
  Music: 'Music',
  Health: 'Heart',
  Office: 'Briefcase',
  Outdoor: 'Tent',
  Other: 'Package',
}

export const LOCATION_TYPES = ['room', 'closet', 'cabinet', 'shelf', 'zone', 'garage', 'outdoor'] as const

export function getConditionDot(condition: string): string {
  const map: Record<string, string> = {
    new: 'bg-purple-500',
    excellent: 'bg-green-500',
    good: 'bg-blue-500',
    fair: 'bg-yellow-500',
    poor: 'bg-orange-500',
    broken: 'bg-red-500',
  }
  return map[condition?.toLowerCase()] ?? 'bg-gray-400'
}

export function getGreeting(): string {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}
