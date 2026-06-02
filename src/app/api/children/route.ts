import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl
  const familyId = searchParams.get('familyId')

  if (!familyId) {
    return NextResponse.json({ children: [] })
  }

  const supabase = createServiceClient()
  const { data } = await supabase
    .from('mm_children')
    .select('*')
    .eq('family_id', familyId)
    .order('created_at')

  return NextResponse.json({ children: data ?? [] })
}

export async function POST(req: NextRequest) {
  const { familyId, name, birthdate, color } = await req.json()

  if (!familyId || !name || !birthdate) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const supabase = createServiceClient()
  const { data, error } = await supabase
    .from('mm_children')
    .insert({
      family_id: familyId,
      name: name.trim(),
      birthdate,
      color: color ?? '#3D6B4F',
    })
    .select()
    .single()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ child: data })
}
