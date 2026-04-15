'use client'

import React, { useState } from 'react'
import {
  Bell, Check, CheckCheck, AlertTriangle, Info, AlertCircle,
  Wrench, Shield, CreditCard, CheckSquare, Users, Package
} from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { EmptyState } from '@/components/ui/EmptyState'
import { cn, formatRelative } from '@/lib/utils'
import toast from 'react-hot-toast'

type Severity = 'info' | 'warning' | 'alert' | 'critical'
type NotifType = 'maintenance_due' | 'warranty_expiring' | 'subscription_renewal' | 'task_due' | 'task_assigned' | 'member_joined' | 'item_added' | 'system'

const MOCK_NOTIFICATIONS = [
  { id: 1, type: 'maintenance_due' as NotifType, severity: 'critical' as Severity, title: 'HVAC Filter Overdue', body: 'Your HVAC filter replacement is 3 days overdue. Replace it soon for optimal air quality.', is_read: false, created_at: '2026-04-15T08:00:00Z' },
  { id: 2, type: 'warranty_expiring' as NotifType, severity: 'warning' as Severity, title: 'Warranty Expiring Soon', body: 'Samsung 65" TV warranty expires in 13 days (April 28). Consider purchasing extended coverage.', is_read: false, created_at: '2026-04-15T07:30:00Z' },
  { id: 3, type: 'task_due' as NotifType, severity: 'alert' as Severity, title: 'Task Overdue', body: 'Fix leaky bathroom faucet was due yesterday. Prevent water damage by addressing this soon.', is_read: false, created_at: '2026-04-15T06:00:00Z' },
  { id: 4, type: 'subscription_renewal' as NotifType, severity: 'info' as Severity, title: 'Amazon Prime Renews Soon', body: 'Your Amazon Prime subscription of $14.99 renews on April 22.', is_read: true, created_at: '2026-04-14T12:00:00Z' },
  { id: 5, type: 'maintenance_due' as NotifType, severity: 'warning' as Severity, title: 'Pest Control Due', body: 'Annual pest control inspection is overdue. Contact Orkin to schedule.', is_read: true, created_at: '2026-04-14T09:00:00Z' },
  { id: 6, type: 'task_assigned' as NotifType, severity: 'info' as Severity, title: 'Task Assigned to You', body: 'Aoife assigned you "Schedule HVAC annual tune-up" due April 18.', is_read: false, created_at: '2026-04-13T16:00:00Z' },
  { id: 7, type: 'warranty_expiring' as NotifType, severity: 'warning' as Severity, title: 'Dyson Warranty Expiring', body: 'Dyson V15 Vacuum warranty expires in 81 days. Manufacturer warranty only.', is_read: true, created_at: '2026-04-12T10:00:00Z' },
  { id: 8, type: 'maintenance_due' as NotifType, severity: 'info' as Severity, title: 'Lawn Fertilization Due', body: 'Quarterly lawn fertilization is due by April 25. Buy Scott\'s Turf Builder.', is_read: true, created_at: '2026-04-11T08:00:00Z' },
  { id: 9, type: 'item_added' as NotifType, severity: 'info' as Severity, title: 'New Item Added', body: 'Aoife added KitchenAid Stand Mixer to your inventory.', is_read: true, created_at: '2026-04-10T18:00:00Z' },
  { id: 10, type: 'subscription_renewal' as NotifType, severity: 'info' as Severity, title: 'Internet Bill Due', body: 'Comcast internet bill of $75.00 is due April 15.', is_read: true, created_at: '2026-04-10T09:00:00Z' },
  { id: 11, type: 'system' as NotifType, severity: 'info' as Severity, title: 'Welcome to HomeOS!', body: 'Your household is set up. Start by adding your inventory items and setting up maintenance reminders.', is_read: true, created_at: '2026-04-08T12:00:00Z' },
  { id: 12, type: 'member_joined' as NotifType, severity: 'info' as Severity, title: 'Aoife Joined Your Household', body: 'Aoife Murphy accepted your invitation and joined The Murphy Household.', is_read: true, created_at: '2026-04-07T15:00:00Z' },
  { id: 13, type: 'warranty_expiring' as NotifType, severity: 'warning' as Severity, title: 'LG Refrigerator Warranty', body: 'Your extended warranty expires in 61 days (June 15).', is_read: true, created_at: '2026-04-06T09:00:00Z' },
  { id: 14, type: 'maintenance_due' as NotifType, severity: 'info' as Severity, title: 'Garage Door Lubrication', body: 'Spring lubrication of garage door hinges and rollers is due April 22.', is_read: true, created_at: '2026-04-05T08:00:00Z' },
  { id: 15, type: 'task_due' as NotifType, severity: 'warning' as Severity, title: 'Car Registration Renewal', body: 'Honda Accord registration renewal is due April 30. Don\'t forget to update your DMV info.', is_read: true, created_at: '2026-04-04T09:00:00Z' },
  { id: 16, type: 'subscription_renewal' as NotifType, severity: 'info' as Severity, title: 'Netflix Renews April 22', body: 'Netflix subscription of $22.99 renews in 7 days.', is_read: true, created_at: '2026-04-03T12:00:00Z' },
  { id: 17, type: 'item_added' as NotifType, severity: 'info' as Severity, title: 'New Item Added', body: 'Ciarán added Dyson V15 Vacuum to inventory.', is_read: true, created_at: '2026-04-01T10:00:00Z' },
  { id: 18, type: 'system' as NotifType, severity: 'info' as Severity, title: 'Monthly Summary', body: '4 maintenance tasks completed, 2 warranties expiring soon, $382/month in subscriptions tracked.', is_read: true, created_at: '2026-04-01T08:00:00Z' },
  { id: 19, type: 'maintenance_due' as NotifType, severity: 'info' as Severity, title: 'Smoke Detector Check Overdue', body: 'Biannual smoke detector battery check is 14 days overdue.', is_read: false, created_at: '2026-04-01T07:00:00Z' },
  { id: 20, type: 'task_assigned' as NotifType, severity: 'info' as Severity, title: 'Task Reminder', body: 'Reminder: Replace smoke detector batteries is urgent and overdue.', is_read: true, created_at: '2026-03-31T09:00:00Z' },
]

const typeIcons: Record<NotifType, React.ReactNode> = {
  maintenance_due: <Wrench className="h-4 w-4" />,
  warranty_expiring: <Shield className="h-4 w-4" />,
  subscription_renewal: <CreditCard className="h-4 w-4" />,
  task_due: <CheckSquare className="h-4 w-4" />,
  task_assigned: <CheckSquare className="h-4 w-4" />,
  member_joined: <Users className="h-4 w-4" />,
  item_added: <Package className="h-4 w-4" />,
  system: <Bell className="h-4 w-4" />,
}

const severityConfig: Record<Severity, { icon: React.ReactNode; bg: string; text: string }> = {
  info: { icon: <Info className="h-3.5 w-3.5" />, bg: 'bg-blue-50', text: 'text-blue-600' },
  warning: { icon: <AlertCircle className="h-3.5 w-3.5" />, bg: 'bg-amber-50', text: 'text-amber-600' },
  alert: { icon: <AlertTriangle className="h-3.5 w-3.5" />, bg: 'bg-orange-50', text: 'text-orange-600' },
  critical: { icon: <AlertTriangle className="h-3.5 w-3.5" />, bg: 'bg-red-50', text: 'text-red-600' },
}

function groupByDate(notifications: typeof MOCK_NOTIFICATIONS) {
  const today = new Date().toDateString()
  const yesterday = new Date(Date.now() - 86400000).toDateString()
  const groups: Record<string, typeof MOCK_NOTIFICATIONS> = {}

  notifications.forEach((n) => {
    const d = new Date(n.created_at).toDateString()
    const label = d === today ? 'Today' : d === yesterday ? 'Yesterday' : 'This Week'
    if (!groups[label]) groups[label] = []
    groups[label].push(n)
  })
  return groups
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(MOCK_NOTIFICATIONS)
  const [filterMode, setFilterMode] = useState<'all' | 'unread' | 'alerts'>('all')

  const unreadCount = notifications.filter((n) => !n.is_read).length

  const filtered = notifications.filter((n) => {
    if (filterMode === 'unread') return !n.is_read
    if (filterMode === 'alerts') return n.severity === 'alert' || n.severity === 'critical' || n.severity === 'warning'
    return true
  })

  const grouped = groupByDate(filtered)

  const markRead = (id: number) => {
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n))
  }

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })))
    toast.success('All notifications marked as read')
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 page-content">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-stone-900">Notifications</h2>
          <p className="text-sm text-stone-400 mt-0.5">
            {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" leftIcon={<CheckCheck className="h-4 w-4" />} onClick={markAllRead}>
            Mark all read
          </Button>
        )}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        {([
          { key: 'all', label: 'All' },
          { key: 'unread', label: `Unread (${unreadCount})` },
          { key: 'alerts', label: 'Alerts' },
        ] as const).map((f) => (
          <button
            key={f.key}
            onClick={() => setFilterMode(f.key)}
            className={cn(
              'px-3.5 py-1.5 rounded-xl text-sm font-medium transition-colors',
              filterMode === f.key
                ? 'bg-forest-600 text-white'
                : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-50'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState preset="notifications" />
      ) : (
        Object.entries(grouped).map(([group, items]) => (
          <div key={group}>
            <h3 className="text-xs font-semibold text-stone-400 uppercase tracking-wide mb-3">{group}</h3>
            <div className="space-y-2">
              {items.map((notif, i) => {
                const sev = severityConfig[notif.severity]
                return (
                  <div
                    key={notif.id}
                    className={cn(
                      'stagger-item flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer',
                      notif.is_read
                        ? 'bg-white border-stone-100'
                        : 'bg-white border-stone-200 shadow-card'
                    )}
                    style={{ animationDelay: `${i * 25}ms` }}
                    onClick={() => markRead(notif.id)}
                  >
                    {/* Unread dot */}
                    <div className="flex flex-col items-center gap-1 shrink-0 mt-1">
                      <div className={cn(
                        'w-2 h-2 rounded-full shrink-0',
                        notif.is_read ? 'bg-transparent' : 'bg-forest-500'
                      )} />
                    </div>

                    {/* Icon */}
                    <div className={cn('p-2 rounded-xl shrink-0', sev.bg)}>
                      <span className={sev.text}>{typeIcons[notif.type]}</span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={cn('text-sm font-medium', notif.is_read ? 'text-stone-700' : 'text-stone-900')}>
                          {notif.title}
                        </p>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge label={notif.severity} variant="severity" />
                        </div>
                      </div>
                      {notif.body && (
                        <p className="text-xs text-stone-400 mt-1 leading-relaxed">{notif.body}</p>
                      )}
                      <p className="text-[10px] text-stone-300 mt-1.5">{formatRelative(notif.created_at)}</p>
                    </div>

                    {/* Mark read */}
                    {!notif.is_read && (
                      <button
                        onClick={(e) => { e.stopPropagation(); markRead(notif.id) }}
                        className="p-1.5 rounded-lg text-stone-300 hover:text-forest-600 hover:bg-forest-50 shrink-0 transition-colors"
                        title="Mark as read"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
