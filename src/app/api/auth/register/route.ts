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
  const { username, pin, familyName, state } = await req.json()

  if (!username || !pin || !familyName || !state) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const pinHash = await hashPin(String(pin))

  const { data, error } = await supabase
    .from('mm_families')
    .insert({
      username: username.toLowerCase().trim(),
      pin_hash: pinHash,
      name: familyName,
      state,
    })
    .select('id, name, state')
    .single()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Username already taken' }, { status: 409 })
    }
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    session: {
      familyId: data.id,
      familyName: data.name,
      familyState: data.state,
    },
  })
}
