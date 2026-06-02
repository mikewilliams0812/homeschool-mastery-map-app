import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function POST(req: NextRequest) {
  const { childId, standardCode, status, priority } = await req.json()

  if (!childId || !standardCode || !status) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const supabase = createServiceClient()

  // Get current status for history
  const { data: existing } = await supabase
    .from('mm_mastery')
    .select('status')
    .eq('child_id', childId)
    .eq('standard_code', standardCode)
    .single()

  const oldStatus = existing?.status ?? null

  // Upsert mastery
  const { error } = await supabase.from('mm_mastery').upsert(
    {
      child_id: childId,
      standard_code: standardCode,
      status,
      priority: priority ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'child_id,standard_code' }
  )

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  // Write history if status changed
  if (oldStatus !== status) {
    await supabase.from('mm_mastery_history').insert({
      child_id: childId,
      standard_code: standardCode,
      old_status: oldStatus,
      new_status: status,
      source_type: 'parent',
    })
  }

  return NextResponse.json({ ok: true })
}

export async function PUT(req: NextRequest) {
  // Bulk upsert
  const { childId, standardCodes, status } = await req.json()

  if (!childId || !standardCodes?.length || !status) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  const supabase = createServiceClient()

  const rows = standardCodes.map((code: string) => ({
    child_id: childId,
    standard_code: code,
    status,
    updated_at: new Date().toISOString(),
  }))

  const { error } = await supabase
    .from('mm_mastery')
    .upsert(rows, { onConflict: 'child_id,standard_code' })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
