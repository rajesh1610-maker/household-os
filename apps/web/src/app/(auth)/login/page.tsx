'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Home, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import toast from 'react-hot-toast'

const DEMO_USER = {
  id: 1,
  email: 'admin@household.demo',
  first_name: 'Ciarán',
  last_name: 'Murphy',
  display_name: 'Ciarán Murphy',
  avatar_url: null,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
}

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Login form
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // Register form
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [householdName, setHouseholdName] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    await new Promise((r) => setTimeout(r, 700))

    if (email === 'admin@household.demo' && password === 'demo1234') {
      localStorage.setItem('hos_token', 'demo-token-abc123')
      localStorage.setItem('hos_user', JSON.stringify(DEMO_USER))
      toast.success('Welcome back, Ciarán!')
      router.push('/dashboard')
    } else {
      toast.error('Invalid credentials. Try admin@household.demo / demo1234')
    }
    setIsLoading(false)
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    await new Promise((r) => setTimeout(r, 800))

    const newUser = {
      ...DEMO_USER,
      email: regEmail,
      first_name: firstName,
      last_name: lastName,
      display_name: `${firstName} ${lastName}`,
    }
    localStorage.setItem('hos_token', 'demo-token-new123')
    localStorage.setItem('hos_user', JSON.stringify(newUser))
    toast.success(`Household "${householdName}" created!`)
    router.push('/dashboard')
    setIsLoading(false)
  }

  const inputClass = cn(
    'w-full rounded-xl border border-stone-200 bg-white text-stone-900 placeholder:text-stone-400',
    'text-sm px-3.5 py-2.5 transition-all duration-150',
    'focus:outline-none focus:ring-2 focus:ring-forest-600/20 focus:border-forest-600',
    'hover:border-stone-300'
  )

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8 text-center lg:text-left">
        <div className="flex items-center justify-center lg:justify-start w-12 h-12 rounded-xl mb-4 mx-auto lg:mx-0" style={{ backgroundColor: '#1B4332' }}>
          <Home className="h-6 w-6 text-emerald-300" />
        </div>
        <h1 className="text-2xl font-bold text-stone-900">
          {mode === 'login' ? 'Welcome to HomeOS' : 'Set up your household'}
        </h1>
        <p className="text-stone-500 text-sm mt-1">
          {mode === 'login'
            ? 'Sign in to your household account'
            : 'Create a new household to get started'}
        </p>
      </div>

      {/* Card */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-card p-7">
        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={cn(inputClass, 'pr-10')}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Demo hint */}
            <div className="bg-stone-50 rounded-xl px-4 py-3 border border-stone-100">
              <p className="text-xs text-stone-400 font-medium mb-1">Demo credentials</p>
              <button
                type="button"
                className="text-xs text-forest-600 hover:text-forest-700 font-mono"
                onClick={() => { setEmail('admin@household.demo'); setPassword('demo1234') }}
              >
                admin@household.demo / demo1234 →
              </button>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-sm text-white',
                'transition-all duration-150',
                isLoading ? 'opacity-60 cursor-not-allowed' : 'hover:opacity-90',
              )}
              style={{ backgroundColor: '#2D6A4F' }}
            >
              {isLoading ? (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <>Sign In <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">First Name</label>
                <input
                  type="text"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="Alex"
                  className={inputClass}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-1.5">Last Name</label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Chen"
                  className={inputClass}
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Email</label>
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="you@example.com"
                className={inputClass}
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Min 8 characters"
                  className={cn(inputClass, 'pr-10')}
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-1.5">Household Name</label>
              <input
                type="text"
                value={householdName}
                onChange={(e) => setHouseholdName(e.target.value)}
                placeholder="e.g. The Smith Household"
                className={inputClass}
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-medium text-sm text-white',
                'transition-all duration-150',
                isLoading ? 'opacity-60 cursor-not-allowed' : 'hover:opacity-90',
              )}
              style={{ backgroundColor: '#2D6A4F' }}
            >
              {isLoading ? (
                <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              ) : (
                <>Create my household <ArrowRight className="h-4 w-4" /></>
              )}
            </button>
          </form>
        )}

        <div className="mt-5 pt-4 border-t border-stone-100 text-center">
          {mode === 'login' ? (
            <p className="text-sm text-stone-500">
              Don&apos;t have an account?{' '}
              <button
                onClick={() => setMode('register')}
                className="font-medium text-forest-600 hover:text-forest-700"
              >
                Set up your household
              </button>
            </p>
          ) : (
            <p className="text-sm text-stone-500">
              Already have an account?{' '}
              <button
                onClick={() => setMode('login')}
                className="font-medium text-forest-600 hover:text-forest-700"
              >
                Sign in
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
