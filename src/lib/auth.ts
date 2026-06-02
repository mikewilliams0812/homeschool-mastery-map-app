import { createServiceClient } from './supabase/server'
import type { Session } from '@/types'

const SESSION_KEY = 'mm_session'

export function getSession(): Session | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as Session
  } catch {
    return null
  }
}

export function setSession(session: Session): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}

export async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(pin)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function loginWithPin(
  username: string,
  pin: string
): Promise<{ session: Session; error: null } | { session: null; error: string }> {
  const supabase = createServiceClient()
  const pinHash = await hashPin(pin)

  const { data, error } = await supabase
    .from('mm_families')
    .select('id, name, state, pin_hash')
    .eq('username', username.toLowerCase().trim())
    .single()

  if (error || !data) {
    return { session: null, error: 'Invalid username or PIN' }
  }

  if (data.pin_hash !== pinHash) {
    return { session: null, error: 'Invalid username or PIN' }
  }

  return {
    session: {
      familyId: data.id,
      familyName: data.name,
      familyState: data.state,
    },
    error: null,
  }
}
