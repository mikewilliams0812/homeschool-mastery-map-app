import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const childId = searchParams.get('childId')
  const grade = searchParams.get('grade')
  const subject = searchParams.get('subject')

  const supabase = createServiceClient()

  let query = supabase
    .from('mm_standards')
    .select('*')
    .eq('is_active', true)
    .order('domain')
    .order('code')

  if (grade && grade !== 'all') {
    query = query.eq('grade', parseInt(grade))
  }
  if (subject && subject !== 'All') {
    query = query.eq('subject', subject)
  }

  const { data: standards, error } = await query

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!childId || !standards?.length) {
    return NextResponse.json({ standards: standards ?? [] })
  }

  // Merge with mastery
  const codes = standards.map((s) => s.code)
  const { data: masteryRows } = await supabase
    .from('mm_mastery')
    .select('*')
    .eq('child_id', childId)
    .in('standard_code', codes)

  const masteryByCode: Record<string, unknown> = {}
  for (const m of masteryRows ?? []) {
    masteryByCode[(m as { standard_code: string }).standard_code] = m
  }

  const merged = standards.map((s) => ({
    ...s,
    mastery: masteryByCode[s.code] ?? null,
  }))

  return NextResponse.json({ standards: merged })
}
