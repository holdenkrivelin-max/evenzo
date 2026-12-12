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
  model?: string
  year?: string
  itemType?: string
  condition?: string
  description?: string
  area?: string
  valueRef?: string | number
  /** Which expert to open: Beck (trade matches) or Becka (brand & area value read). */
  expert?: 'beck' | 'becka'
}

const AskContext = createContext<((seed: AskSeed) => void) | null>(null)
export const AskProvider = AskContext.Provider
export const useAskExperts = () => useContext(AskContext)
