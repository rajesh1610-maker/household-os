'use client'

import { useState, useEffect, useCallback } from 'react'
import { getHouseholds } from '@/lib/api'
import type { Household } from '@/types'

interface HouseholdState {
  household: Household | null
  households: Household[]
  currentHouseholdId: number | null
  isLoading: boolean
  setCurrentHousehold: (id: number) => void
  refreshHouseholds: () => Promise<void>
}

export function useHousehold(): HouseholdState {
  const [households, setHouseholds] = useState<Household[]>([])
  const [currentHouseholdId, setCurrentHouseholdId] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadHouseholds = useCallback(async () => {
    try {
      const data = await getHouseholds()
      setHouseholds(data)

      // Restore saved household or default to first
      const saved = localStorage.getItem('hos_household_id')
      if (saved) {
        const savedId = parseInt(saved, 10)
        const found = data.find((h) => h.id === savedId)
        if (found) {
          setCurrentHouseholdId(savedId)
        } else if (data.length > 0) {
          setCurrentHouseholdId(data[0].id)
        }
      } else if (data.length > 0) {
        setCurrentHouseholdId(data[0].id)
      }
    } catch {
      // ignore — will use mock data
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadHouseholds()
  }, [loadHouseholds])

  const setCurrentHousehold = useCallback((id: number) => {
    setCurrentHouseholdId(id)
    localStorage.setItem('hos_household_id', String(id))
  }, [])

  const household = households.find((h) => h.id === currentHouseholdId) ?? null

  return {
    household,
    households,
    currentHouseholdId,
    isLoading,
    setCurrentHousehold,
    refreshHouseholds: loadHouseholds,
  }
}
