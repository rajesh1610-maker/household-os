'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Home,
  LayoutDashboard,
  Package,
  MapPin,
  FileText,
  Wrench,
  CheckSquare,
  Shield,
  CreditCard,
  Bell,
  Settings,
  Plus,
  ChevronDown,
  LogOut,
  Users,
  Mic2,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface NavItem {
  href: string
  icon: React.ReactNode
  label: string
  badge?: number
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', icon: <LayoutDashboard className="h-4.5 w-4.5" />, label: 'Dashboard' },
  { href: '/capture', icon: <Mic2 className="h-4.5 w-4.5" />, label: 'Home Brief' },
  { href: '/inventory', icon: <Package className="h-4.5 w-4.5" />, label: 'Inventory' },
  { href: '/locations', icon: <MapPin className="h-4.5 w-4.5" />, label: 'Locations' },
  { href: '/documents', icon: <FileText className="h-4.5 w-4.5" />, label: 'Document Vault' },
  { href: '/maintenance', icon: <Wrench className="h-4.5 w-4.5" />, label: 'Maintenance' },
  { href: '/tasks', icon: <CheckSquare className="h-4.5 w-4.5" />, label: 'Tasks' },
  { href: '/warranties', icon: <Shield className="h-4.5 w-4.5" />, label: 'Warranties' },
  { href: '/subscriptions', icon: <CreditCard className="h-4.5 w-4.5" />, label: 'Subscriptions' },
  { href: '/notifications', icon: <Bell className="h-4.5 w-4.5" />, label: 'Notifications', badge: 3 },
]

interface SidebarProps {
  userName?: string
  householdName?: string
  onAddItem?: () => void
  onLogout?: () => void
  unreadNotifications?: number
}

export function Sidebar({ userName = 'Demo User', householdName = 'The Murphy Household', onLogout, unreadNotifications = 3 }: SidebarProps) {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 w-60 flex flex-col z-30 shadow-sidebar" style={{ backgroundColor: '#1B4332' }}>
      {/* Logo / Brand */}
      <div className="flex items-center gap-2.5 px-5 py-5 border-b border-white/10">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/10">
          <Home className="h-4 w-4 text-emerald-300" />
        </div>
        <div>
          <span className="text-white font-semibold text-base leading-none">HomeOS</span>
          <p className="text-emerald-400/70 text-[10px] font-medium mt-0.5">Household Operating System</p>
        </div>
      </div>

      {/* Quick Add */}
      <div className="px-3 py-3">
        <Link
          href="/inventory"
          className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-emerald-200 text-sm font-medium transition-colors"
        >
          <Plus className="h-4 w-4" />
          Quick Add
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-1 overflow-y-auto space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          const badgeCount = item.href === '/notifications' ? unreadNotifications : item.badge

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
                isActive
                  ? 'bg-white/15 text-white'
                  : 'text-emerald-200/70 hover:text-emerald-100 hover:bg-white/8'
              )}
            >
              <span className={cn(isActive ? 'text-emerald-300' : 'text-emerald-400/70')}>
                {item.icon}
              </span>
              <span className="flex-1">{item.label}</span>
              {badgeCount && badgeCount > 0 ? (
                <span className="flex items-center justify-center min-w-[18px] h-4.5 px-1 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                  {badgeCount}
                </span>
              ) : null}
              {isActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
              )}
            </Link>
          )
        })}

        <div className="my-3 border-t border-white/10" />

        <Link
          href="/settings"
          className={cn(
            'nav-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium',
            pathname === '/settings'
              ? 'bg-white/15 text-white'
              : 'text-emerald-200/70 hover:text-emerald-100 hover:bg-white/8'
          )}
        >
          <span className="text-emerald-400/70">
            <Settings className="h-4.5 w-4.5" />
          </span>
          Settings
        </Link>
      </nav>

      {/* Household Switcher */}
      <div className="px-3 pb-2">
        <button className="flex items-center gap-2 w-full px-3 py-2.5 rounded-xl hover:bg-white/8 transition-colors text-left">
          <div className="flex items-center justify-center w-6 h-6 rounded-md bg-emerald-600 shrink-0">
            <Home className="h-3 w-3 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-emerald-200/60 leading-none mb-0.5">Household</p>
            <p className="text-sm font-medium text-emerald-100 truncate leading-tight">{householdName}</p>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-emerald-400/60 shrink-0" />
        </button>
      </div>

      {/* User */}
      <div className="px-3 pb-4 pt-1 border-t border-white/10">
        <div className="flex items-center gap-2.5 px-3 py-2">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-forest-600 shrink-0">
            <span className="text-xs font-semibold text-white">
              {userName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate leading-tight">{userName}</p>
            <p className="text-xs text-emerald-400/60 leading-tight">Member</p>
          </div>
          <button
            onClick={onLogout}
            className="p-1.5 rounded-lg text-emerald-400/60 hover:text-emerald-200 hover:bg-white/8 transition-colors"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
