import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

async function hashPin(pin: string): Promise<string> {
  const encoder = new TextEncoder()
  const data = encoder.encode(pin)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

export async function POST(req: NextRequest) {
  const { username, pin } = await req.json()

  if (!username || !pin) {
    return NextResponse.json({ error: 'Missing username or PIN' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const pinHash = await hashPin(String(pin))

  const { data, error } = await supabase
    .from('mm_families')
    .select('id, name, state, pin_hash')
    .eq('username', username.toLowerCase().trim())
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Invalid username or PIN' }, { status: 401 })
  }

  if (data.pin_hash !== pinHash) {
    return NextResponse.json({ error: 'Invalid username or PIN' }, { status: 401 })
  }

  return NextResponse.json({
    session: {
      familyId: data.id,
      familyName: data.name,
      familyState: data.state,
    },
  })
}
