'use client'

import { createContext, useContext } from 'react'

/** A pre-filled Trade Experts search, opened from any item card, Search, or category. */
export interface AskSeed {
  item?: string
  category?: string
  micro?: string
  brand?: string
  size?: string
  weight?: string
  description?: string
  area?: string
}

const AskContext = createContext<((seed: AskSeed) => void) | null>(null)
export const AskProvider = AskContext.Provider
export const useAskExperts = () => useContext(AskContext)
