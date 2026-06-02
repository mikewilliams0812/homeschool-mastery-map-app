import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const childId = searchParams.get('childId')
  const standardCode = searchParams.get('standardCode')

  if (!childId || !standardCode) {
    return NextResponse.json({ notes: [] })
  }

  const supabase = createServiceClient()
  const { data } = await supabase
    .from('mm_standard_notes')
    .select('*')
    .eq('child_id', childId)
    .eq('standard_code', standardCode)
    .order('created_at')

  return NextResponse.json({ notes: data ?? [] })
}

export async function POST(req: NextRequest) {
  const { childId, standardCode, noteText } = await req.json()

  if (!childId || !standardCode || !noteText?.trim()) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('mm_standard_notes')
    .insert({ child_id: childId, standard_code: standardCode, note_text: noteText.trim() })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ note: data })
}
