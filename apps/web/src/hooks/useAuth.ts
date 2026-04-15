'use client'

import { useState, useEffect, useCallback } from 'react'
import { getToken, setToken, removeToken, getMe } from '@/lib/api'
import type { User } from '@/types'

interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

interface AuthActions {
  login: (user: User, token: string) => void
  logout: () => void
  setUser: (user: User) => void
}

export function useAuth(): AuthState & AuthActions {
  const [user, setUserState] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    if (!token) {
      setIsLoading(false)
      return
    }

    // Try to load user from localStorage first for immediate render
    try {
      const stored = localStorage.getItem('hos_user')
      if (stored) {
        setUserState(JSON.parse(stored) as User)
      }
    } catch {
      // ignore
    }

    // Then validate with API
    getMe()
      .then((u) => {
        setUserState(u)
        localStorage.setItem('hos_user', JSON.stringify(u))
      })
      .catch(() => {
        removeToken()
        setUserState(null)
      })
      .finally(() => setIsLoading(false))
  }, [])

  const login = useCallback((u: User, token: string) => {
    setToken(token)
    localStorage.setItem('hos_user', JSON.stringify(u))
    setUserState(u)
  }, [])

  const logout = useCallback(() => {
    removeToken()
    setUserState(null)
  }, [])

  const setUser = useCallback((u: User) => {
    setUserState(u)
    localStorage.setItem('hos_user', JSON.stringify(u))
  }, [])

  return {
    user,
    isAuthenticated: !!user,
    isLoading,
    login,
    logout,
    setUser,
  }
}
