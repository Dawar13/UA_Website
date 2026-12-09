'use client'

import { useSyncExternalStore } from 'react'
import { CURRENCY_KEYS, type CurrencyKey } from '@/lib/roi'

/**
 * The ROI calculator's currency (founder: "a currency toggle ... INR, USD,
 * JPY"): one choice for both views, remembered in localStorage (read and
 * written in try/catch, like the view in lib/view.ts), INR by default. The
 * server and the hydrating render always see INR, so the markup matches; the
 * stored choice follows straight after.
 */
export const CURRENCY_STORAGE_KEY = 'ua-currency'

let current: CurrencyKey | null = null
const listeners = new Set<() => void>()

function isCurrency(v: unknown): v is CurrencyKey {
  return typeof v === 'string' && (CURRENCY_KEYS as readonly string[]).includes(v)
}

/** The chosen currency on the client (localStorage on first read) */
export function readCurrency(): CurrencyKey {
  if (current) return current
  let stored: string | null = null
  try {
    stored = localStorage.getItem(CURRENCY_STORAGE_KEY)
  } catch {}
  current = isCurrency(stored) ? stored : 'INR'
  return current
}

export function setCurrency(c: CurrencyKey) {
  if (c === current) return
  current = c
  try {
    localStorage.setItem(CURRENCY_STORAGE_KEY, c)
  } catch {}
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab's choice
  const onStorage = (e: StorageEvent) => {
    if (e.key !== CURRENCY_STORAGE_KEY) return
    current = null
    listener()
  }
  addEventListener('storage', onStorage)
  return () => {
    listeners.delete(listener)
    removeEventListener('storage', onStorage)
  }
}

const serverCurrency = (): CurrencyKey => 'INR'

export function useCurrency(): CurrencyKey {
  return useSyncExternalStore(subscribe, readCurrency, serverCurrency)
}
