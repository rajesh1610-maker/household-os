'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Package, Wrench, Shield, CheckSquare, Plus, AlertTriangle,
  Calendar, CreditCard, ArrowRight, Clock, User,
  TrendingUp, Home, Bell, FileText
} from 'lucide-react'
import { StatsCard } from '@/components/ui/StatsCard'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { formatDate, formatCurrency, formatRelative, getGreeting } from '@/lib/utils'
import { cn } from '@/lib/utils'

const MOCK_STATS = {
  total_items: 147,
  maintenance_due: 4,
  expiring_warranties: 3,
  pending_tasks: 8,
  monthly_subscriptions: 382.47,
}

const MOCK_UPCOMING = [
  { id: 1, type: 'maintenance', title: 'HVAC Filter Replacement', due_date: '2026-04-17', severity: 'alert', item_name: 'Carrier HVAC Unit' },
  { id: 2, type: 'task', title: 'Fix leaky bathroom faucet', due_date: '2026-04-16', severity: 'warning', item_name: null },
  { id: 3, type: 'warranty', title: 'Samsung 65" TV warranty expires', due_date: '2026-04-28', severity: 'warning', item_name: 'Samsung QN65Q80C' },
  { id: 4, type: 'subscription', title: 'Amazon Prime renewal', due_date: '2026-04-22', severity: 'info', item_name: null },
  { id: 5, type: 'maintenance', title: 'Smoke Detector Battery Check', due_date: '2026-04-20', severity: 'info', item_name: 'Kidde Smoke Detectors' },
  { id: 6, type: 'task', title: 'Schedule HVAC tune-up', due_date: '2026-04-18', severity: 'warning', item_name: null },
  { id: 7, type: 'warranty', title: 'LG Refrigerator warranty', due_date: '2026-05-15', severity: 'info', item_name: 'LG LRMVS3006S' },
  { id: 8, type: 'subscription', title: 'Home Security monthly', due_date: '2026-04-30', severity: 'info', item_name: null },
]

const MOCK_ACTIVITY = [
  { id: 1, action: 'Added', entity: 'Dyson V15 Vacuum', type: 'item', user: 'Ciarán', time: '2026-04-15T10:23:00Z' },
  { id: 2, action: 'Completed', entity: 'Gutter cleaning', type: 'task', user: 'Ciarán', time: '2026-04-14T16:10:00Z' },
  { id: 3, action: 'Uploaded', entity: 'Insurance Policy 2026.pdf', type: 'document', user: 'Aoife', time: '2026-04-13T09:45:00Z' },
  { id: 4, action: 'Added warranty', entity: 'Samsung Washer', type: 'warranty', user: 'Ciarán', time: '2026-04-12T14:30:00Z' },
  { id: 5, action: 'Completed', entity: 'Lawn mowing', type: 'task', user: 'Aoife', time: '2026-04-11T11:00:00Z' },
  { id: 6, action: 'Added', entity: 'KitchenAid Mixer', type: 'item', user: 'Aoife', time: '2026-04-10T18:20:00Z' },
]

const MOCK_QUICK_ACTIONS = [
  { label: 'Add Item', icon: <Package className="h-4 w-4" />, href: '/inventory', color: 'bg-blue-50 text-blue-600 hover:bg-blue-100' },
  { label: 'Add Task', icon: <CheckSquare className="h-4 w-4" />, href: '/tasks', color: 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' },
  { label: 'Log Maintenance', icon: <Wrench className="h-4 w-4" />, href: '/maintenance', color: 'bg-amber-50 text-amber-600 hover:bg-amber-100' },
  { label: 'Upload Doc', icon: <FileText className="h-4 w-4" />, href: '/documents', color: 'bg-purple-50 text-purple-600 hover:bg-purple-100' },
]

const typeIcons: Record<string, React.ReactNode> = {
  maintenance: <Wrench className="h-3.5 w-3.5" />,
  task: <CheckSquare className="h-3.5 w-3.5" />,
  warranty: <Shield className="h-3.5 w-3.5" />,
  subscription: <CreditCard className="h-3.5 w-3.5" />,
}

const severityStyles: Record<string, { dot: string; icon: string; border: string }> = {
  critical: { dot: 'bg-red-500', icon: 'text-red-500 bg-red-50', border: 'border-l-red-400' },
  alert: { dot: 'bg-orange-500', icon: 'text-orange-500 bg-orange-50', border: 'border-l-orange-400' },
  warning: { dot: 'bg-amber-500', icon: 'text-amber-500 bg-amber-50', border: 'border-l-amber-400' },
  info: { dot: 'bg-blue-400', icon: 'text-blue-500 bg-blue-50', border: 'border-l-blue-300' },
}

const activityTypeStyle: Record<string, { icon: React.ReactNode; color: string }> = {
  item: { icon: <Package className="h-3.5 w-3.5" />, color: 'text-blue-600 bg-blue-50' },
  task: { icon: <CheckSquare className="h-3.5 w-3.5" />, color: 'text-emerald-600 bg-emerald-50' },
  document: { icon: <FileText className="h-3.5 w-3.5" />, color: 'text-purple-600 bg-purple-50' },
  warranty: { icon: <Shield className="h-3.5 w-3.5" />, color: 'text-orange-600 bg-orange-50' },
}

export default function DashboardPage() {
  const router = useRouter()
  const [currentTime, setCurrentTime] = useState(new Date())
  const [userName, setUserName] = useState('Ciarán')

  useEffect(() => {
    try {
      const stored = localStorage.getItem('hos_user')
      if (stored) {
        const user = JSON.parse(stored)
        setUserName(user.first_name ?? 'there')
      }
    } catch { /* ignore */ }
    const timer = setInterval(() => setCurrentTime(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])

  const greeting = getGreeting()
  const today = currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })

  return (
    <div className="max-w-7xl mx-auto space-y-6 page-content">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-stone-900">{greeting}, {userName}</h2>
          <p className="text-stone-400 text-sm mt-0.5 flex items-center gap-1.5">
            <Home className="h-3.5 w-3.5" />
            The Murphy Household &nbsp;·&nbsp;
            <Clock className="h-3.5 w-3.5" />
            {today}
          </p>
        </div>
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="h-4 w-4" />}
          onClick={() => router.push('/inventory')}
        >
          Add Item
        </Button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          icon={<Package className="h-5 w-5" />}
          label="Total Items"
          value={MOCK_STATS.total_items}
          color="green"
          trend="up"
          trendValue="+5 this month"
          onClick={() => router.push('/inventory')}
        />
        <StatsCard
          icon={<Wrench className="h-5 w-5" />}
          label="Maintenance Due"
          value={MOCK_STATS.maintenance_due}
          color="amber"
          onClick={() => router.push('/maintenance')}
        />
        <StatsCard
          icon={<Shield className="h-5 w-5" />}
          label="Expiring Warranties"
          value={MOCK_STATS.expiring_warranties}
          color="red"
          onClick={() => router.push('/warranties')}
        />
        <StatsCard
          icon={<CheckSquare className="h-5 w-5" />}
          label="Pending Tasks"
          value={MOCK_STATS.pending_tasks}
          color="blue"
          onClick={() => router.push('/tasks')}
        />
      </div>

      {/* Main content: two columns */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Left: Upcoming */}
        <div className="lg:col-span-3">
          <Card variant="flush">
            <div className="px-5 pt-5 pb-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-stone-900 text-base">Upcoming This Week</h3>
                <p className="text-xs text-stone-400 mt-0.5">Maintenance, tasks, and renewals</p>
              </div>
              <button
                onClick={() => router.push('/tasks')}
                className="text-xs text-forest-600 hover:text-forest-700 font-medium flex items-center gap-1"
              >
                View all <ArrowRight className="h-3 w-3" />
              </button>
            </div>
            <div className="divide-y divide-stone-50">
              {MOCK_UPCOMING.map((item, i) => {
                const sev = severityStyles[item.severity] ?? severityStyles.info
                return (
                  <div
                    key={item.id}
                    className={cn(
                      'stagger-item flex items-start gap-3 px-5 py-3.5 hover:bg-stone-50/60 transition-colors cursor-pointer',
                      'border-l-2',
                      sev.border
                    )}
                    style={{ animationDelay: `${i * 40}ms` }}
                    onClick={() => router.push(`/${item.type === 'subscription' ? 'subscriptions' : item.type === 'task' ? 'tasks' : item.type === 'maintenance' ? 'maintenance' : 'warranties'}`)}
                  >
                    <div className={cn('p-1.5 rounded-lg mt-0.5 shrink-0', sev.icon)}>
                      {typeIcons[item.type]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-stone-800 leading-tight">{item.title}</p>
                      {item.item_name && (
                        <p className="text-xs text-stone-400 mt-0.5">{item.item_name}</p>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-medium text-stone-600">
                        {formatDate(item.due_date)}
                      </p>
                      <Badge
                        label={item.type}
                        variant="category"
                        className="mt-1 capitalize text-[10px]"
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>

        {/* Right: Activity + Subscription summary */}
        <div className="lg:col-span-2 space-y-5">
          {/* Recent Activity */}
          <Card variant="flush">
            <div className="px-5 pt-5 pb-4 border-b border-stone-100">
              <h3 className="font-semibold text-stone-900 text-base">Recent Activity</h3>
              <p className="text-xs text-stone-400 mt-0.5">Last 7 days</p>
            </div>
            <div className="px-5 py-3 space-y-3">
              {MOCK_ACTIVITY.map((event, i) => {
                const style = activityTypeStyle[event.type] ?? activityTypeStyle.item
                return (
                  <div key={event.id} className={cn('stagger-item flex items-start gap-3')} style={{ animationDelay: `${i * 40}ms` }}>
                    <div className={cn('p-1.5 rounded-lg shrink-0 mt-0.5', style.color)}>
                      {style.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-stone-700 leading-relaxed">
                        <span className="font-medium">{event.user}</span> {event.action.toLowerCase()}{' '}
                        <span className="font-medium">{event.entity}</span>
                      </p>
                      <p className="text-[11px] text-stone-400 mt-0.5">{formatRelative(event.time)}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>

          {/* Subscription summary */}
          <Card>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-xl bg-violet-50">
                <CreditCard className="h-5 w-5 text-violet-600" />
              </div>
              <div>
                <p className="text-xs text-stone-400 font-medium">Monthly Subscriptions</p>
                <p className="text-2xl font-bold text-stone-900">{formatCurrency(MOCK_STATS.monthly_subscriptions)}</p>
              </div>
            </div>
            <div className="space-y-2">
              {[
                { label: 'Streaming', amount: 76.97, color: 'bg-violet-400' },
                { label: 'Utilities', amount: 185.00, color: 'bg-blue-400' },
                { label: 'Insurance', amount: 78.50, color: 'bg-emerald-400' },
                { label: 'Software', amount: 42.00, color: 'bg-orange-400' },
              ].map((cat) => (
                <div key={cat.label} className="flex items-center gap-2.5">
                  <span className={cn('w-2 h-2 rounded-full shrink-0', cat.color)} />
                  <span className="text-xs text-stone-600 flex-1">{cat.label}</span>
                  <span className="text-xs font-medium text-stone-700">{formatCurrency(cat.amount)}</span>
                </div>
              ))}
            </div>
            <button
              onClick={() => router.push('/subscriptions')}
              className="mt-4 w-full text-xs text-forest-600 hover:text-forest-700 font-medium flex items-center justify-center gap-1 pt-3 border-t border-stone-100"
            >
              Manage subscriptions <ArrowRight className="h-3 w-3" />
            </button>
          </Card>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <h3 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {MOCK_QUICK_ACTIONS.map((action) => (
            <button
              key={action.label}
              onClick={() => router.push(action.href)}
              className={cn(
                'flex items-center gap-2.5 px-4 py-3.5 rounded-xl font-medium text-sm',
                'border border-stone-100 bg-white shadow-card card-hover',
                'transition-colors'
              )}
            >
              <span className={cn('p-2 rounded-lg', action.color)}>
                {action.icon}
              </span>
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
