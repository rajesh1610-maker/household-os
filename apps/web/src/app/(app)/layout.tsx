'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Bell, Search, Menu, X, ChevronRight } from 'lucide-react'
import { Sidebar } from '@/components/layout/Sidebar'
import { SearchModal } from '@/components/ui/SearchModal'
import { PageLoader } from '@/components/ui/LoadingState'
import { getToken } from '@/lib/api'
import { cn } from '@/lib/utils'

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/capture': 'Home Brief',
  '/inventory': 'Inventory',
  '/locations': 'Locations',
  '/documents': 'Document Vault',
  '/maintenance': 'Maintenance',
  '/tasks': 'Tasks',
  '/warranties': 'Warranties',
  '/subscriptions': 'Subscriptions',
  '/notifications': 'Notifications',
  '/settings': 'Settings',
}

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  // Handle dynamic routes
  const parts = pathname.split('/')
  if (parts[1] === 'inventory' && parts[2]) return 'Item Details'
  return 'HomeOS'
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [isAuthChecked, setIsAuthChecked] = useState(false)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [userName, setUserName] = useState('Demo User')

  useEffect(() => {
    const token = getToken()
    if (!token) {
      router.replace('/login')
      return
    }
    // Load user from localStorage
    try {
      const stored = localStorage.getItem('hos_user')
      if (stored) {
        const user = JSON.parse(stored)
        setUserName(user.display_name ?? `${user.first_name} ${user.last_name}`)
      }
    } catch {
      // ignore
    }
    setIsAuthenticated(true)
    setIsAuthChecked(true)
  }, [router])

  // Cmd+K shortcut
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('hos_token')
    localStorage.removeItem('hos_user')
    router.push('/login')
  }

  if (!isAuthChecked) return <PageLoader />
  if (!isAuthenticated) return null

  const pageTitle = getPageTitle(pathname)

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#F8F7F2' }}>
      {/* Sidebar — desktop */}
      <div className="hidden lg:block">
        <Sidebar
          userName={userName}
          householdName="The Murphy Household"
          onLogout={handleLogout}
          unreadNotifications={3}
        />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <div className="relative">
            <Sidebar
              userName={userName}
              householdName="The Murphy Household"
              onLogout={handleLogout}
              unreadNotifications={3}
            />
          </div>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 flex flex-col lg:ml-60 min-w-0">
        {/* Top bar */}
        <header className="sticky top-0 z-20 flex items-center h-16 px-5 bg-white border-b border-stone-200 shadow-sm shrink-0">
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 mr-3 rounded-lg text-stone-500 hover:bg-stone-100"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Breadcrumb / page title */}
          <div className="flex items-center gap-2 min-w-0">
            <h1 className="text-base font-semibold text-stone-800">{pageTitle}</h1>
            {pathname.split('/').length > 2 && (
              <>
                <ChevronRight className="h-3.5 w-3.5 text-stone-300" />
                <span className="text-sm text-stone-400 truncate">
                  {pathname.split('/')[pathname.split('/').length - 1]}
                </span>
              </>
            )}
          </div>

          <div className="flex-1" />

          {/* Search */}
          <button
            onClick={() => setSearchOpen(true)}
            className={cn(
              'hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl border border-stone-200',
              'text-sm text-stone-400 hover:border-stone-300 hover:text-stone-600',
              'bg-stone-50 hover:bg-stone-100 transition-colors mr-3'
            )}
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search...</span>
            <kbd className="hidden md:inline text-xs bg-white border border-stone-200 rounded px-1">⌘K</kbd>
          </button>

          {/* Notification bell */}
          <button
            onClick={() => router.push('/notifications')}
            className="relative p-2 rounded-xl text-stone-500 hover:bg-stone-100 hover:text-stone-700 transition-colors mr-1"
          >
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute -top-0.5 -right-0.5 flex items-center justify-center w-4 h-4 rounded-full text-[9px] font-bold text-white bg-red-500">
              3
            </span>
          </button>

          {/* User avatar */}
          <button
            onClick={() => router.push('/settings')}
            className="flex items-center justify-center w-8 h-8 rounded-full text-white text-xs font-semibold ml-1"
            style={{ backgroundColor: '#2D6A4F' }}
            title={userName}
          >
            {userName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
          </button>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 overflow-y-auto page-content">
          {children}
        </main>
      </div>

      {/* Search modal */}
      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={(url) => router.push(url)}
      />
    </div>
  )
}
