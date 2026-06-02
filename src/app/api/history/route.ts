import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const childId = searchParams.get('childId')
  const standardCode = searchParams.get('standardCode')

  if (!childId || !standardCode) {
    return NextResponse.json({ history: [] })
  }

  const supabase = createServiceClient()
  const { data } = await supabase
    .from('mm_mastery_history')
    .select('*')
    .eq('child_id', childId)
    .eq('standard_code', standardCode)
    .order('changed_at', { ascending: false })

  return NextResponse.json({ history: data ?? [] })
}
