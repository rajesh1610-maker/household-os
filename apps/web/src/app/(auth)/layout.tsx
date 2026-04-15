import React from 'react'
import { Home, Lock, Shield, Clock } from 'lucide-react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex" style={{ backgroundColor: '#F8F7F2' }}>
      {/* Left panel — branding */}
      <div
        className="hidden lg:flex flex-col justify-between w-2/5 p-12"
        style={{ backgroundColor: '#1B4332' }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/10">
            <Home className="h-5 w-5 text-emerald-300" />
          </div>
          <div>
            <span className="text-white font-bold text-xl">HomeOS</span>
            <p className="text-emerald-400/70 text-xs">Household Operating System</p>
          </div>
        </div>

        {/* Main copy */}
        <div>
          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            Your home,
            <br />
            <span style={{ color: '#52B788' }}>organized.</span>
          </h1>
          <p className="text-emerald-200/70 text-lg leading-relaxed mb-8">
            Track inventory, warranties, maintenance, and subscriptions — all in one calm, beautiful place.
          </p>

          {/* Feature pills */}
          <div className="space-y-3">
            {[
              { icon: <Package />, text: 'Full household inventory' },
              { icon: <Shield />, text: 'Warranty & document vault' },
              { icon: <Clock />, text: 'Maintenance reminders' },
              { icon: <Lock />, text: 'Your data, always private' },
            ].map(({ icon, text }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="flex items-center justify-center w-7 h-7 rounded-lg bg-white/10 text-emerald-300">
                  {React.cloneElement(icon as React.ReactElement, { className: 'h-3.5 w-3.5' })}
                </div>
                <span className="text-emerald-100/80 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Footer note */}
        <p className="text-emerald-400/50 text-xs">
          Your household data is always private and stored securely.
        </p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg" style={{ backgroundColor: '#1B4332' }}>
              <Home className="h-4 w-4 text-emerald-300" />
            </div>
            <span className="font-bold text-lg" style={{ color: '#1B4332' }}>HomeOS</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

function Package({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 10V7" />
    </svg>
  )
}
