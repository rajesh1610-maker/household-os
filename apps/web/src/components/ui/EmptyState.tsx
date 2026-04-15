import React from 'react'
import { cn } from '@/lib/utils'
import { Package, FileText, CheckSquare, Shield, Wrench, CreditCard, MapPin, Bell } from 'lucide-react'
import { Button } from './Button'
import { Plus } from 'lucide-react'

type EmptyPreset = 'inventory' | 'documents' | 'tasks' | 'warranties' | 'maintenance' | 'subscriptions' | 'locations' | 'notifications' | 'generic'

interface EmptyStateProps {
  preset?: EmptyPreset
  title?: string
  description?: string
  actionLabel?: string
  onAction?: () => void
  className?: string
}

const presets: Record<EmptyPreset, { icon: React.ReactNode; title: string; description: string }> = {
  inventory: {
    icon: <Package className="h-12 w-12" />,
    title: 'No items yet',
    description: 'Start building your household inventory by adding your first item.',
  },
  documents: {
    icon: <FileText className="h-12 w-12" />,
    title: 'No documents',
    description: 'Upload receipts, warranties, manuals, and other important documents.',
  },
  tasks: {
    icon: <CheckSquare className="h-12 w-12" />,
    title: 'All caught up!',
    description: 'No tasks here. Create a new task to stay organized.',
  },
  warranties: {
    icon: <Shield className="h-12 w-12" />,
    title: 'No warranties tracked',
    description: 'Track warranties for your appliances, electronics, and more.',
  },
  maintenance: {
    icon: <Wrench className="h-12 w-12" />,
    title: 'No maintenance plans',
    description: 'Set up recurring maintenance reminders for your home.',
  },
  subscriptions: {
    icon: <CreditCard className="h-12 w-12" />,
    title: 'No subscriptions tracked',
    description: 'Keep track of all your recurring bills and subscriptions.',
  },
  locations: {
    icon: <MapPin className="h-12 w-12" />,
    title: 'No locations yet',
    description: 'Add rooms and storage locations to organize your inventory.',
  },
  notifications: {
    icon: <Bell className="h-12 w-12" />,
    title: "You're all caught up",
    description: 'No notifications at this time.',
  },
  generic: {
    icon: <Package className="h-12 w-12" />,
    title: 'Nothing here yet',
    description: 'Get started by adding your first entry.',
  },
}

export function EmptyState({ preset = 'generic', title, description, actionLabel, onAction, className }: EmptyStateProps) {
  const config = presets[preset]
  const displayTitle = title ?? config.title
  const displayDescription = description ?? config.description

  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-8 text-center', className)}>
      <div className="p-4 rounded-full bg-stone-100 text-stone-300 mb-4">
        {config.icon}
      </div>
      <h3 className="text-base font-semibold text-stone-700 mb-1">{displayTitle}</h3>
      <p className="text-sm text-stone-400 max-w-xs">{displayDescription}</p>
      {actionLabel && onAction && (
        <Button
          variant="primary"
          size="sm"
          className="mt-6"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={onAction}
        >
          {actionLabel}
        </Button>
      )}
    </div>
  )
}
