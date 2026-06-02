import { createServiceClient } from './supabase/server'
import type {
  Child,
  Family,
  Mastery,
  MasteryHistory,
  MasteryStatus,
  Priority,
  Standard,
  StandardNote,
  StandardWithMastery,
} from '@/types'
import { hashPin } from './auth'

const supabase = createServiceClient()

// ── Families ──────────────────────────────────────────────────────────────────

export async function getFamilyById(id: string): Promise<Family | null> {
  const { data } = await supabase
    .from('mm_families')
    .select('*')
    .eq('id', id)
    .single()
  return data ?? null
}

export async function createFamily(
  name: string,
  state: string,
  username: string,
  pin: string
): Promise<Family | null> {
  const pin_hash = await hashPin(pin)
  const { data } = await supabase
    .from('mm_families')
    .insert({ name, state, username: username.toLowerCase().trim(), pin_hash })
    .select()
    .single()
  return data ?? null
}

export async function updateFamily(id: string, name: string, state: string): Promise<void> {
  await supabase.from('mm_families').update({ name, state }).eq('id', id)
}

// ── Children ──────────────────────────────────────────────────────────────────

export async function getChildren(familyId: string): Promise<Child[]> {
  const { data } = await supabase
    .from('mm_children')
    .select('*')
    .eq('family_id', familyId)
    .order('created_at')
  return data ?? []
}

export async function createChild(
  familyId: string,
  name: string,
  birthdate: string,
  color: string = '#3D6B4F'
): Promise<Child | null> {
  const { data } = await supabase
    .from('mm_children')
    .insert({ family_id: familyId, name, birthdate, color })
    .select()
    .single()
  return data ?? null
}

export async function updateChild(
  id: string,
  updates: Partial<Pick<Child, 'name' | 'birthdate' | 'grade_override' | 'color'>>
): Promise<void> {
  await supabase.from('mm_children').update(updates).eq('id', id)
}

// ── Standards ─────────────────────────────────────────────────────────────────

export async function getStandards(filters: {
  grade?: number
  subject?: string
  state?: string
}): Promise<Standard[]> {
  let query = supabase
    .from('mm_standards')
    .select('*')
    .eq('is_active', true)
    .order('domain')
    .order('code')

  if (filters.grade !== undefined) query = query.eq('grade', filters.grade)
  if (filters.subject) query = query.eq('subject', filters.subject)
  if (filters.state) query = query.eq('state', filters.state)

  const { data } = await query
  return data ?? []
}

export async function getStandardsWithMastery(
  childId: string,
  filters: { grade?: number; subject?: string; state?: string }
): Promise<StandardWithMastery[]> {
  const standards = await getStandards(filters)
  if (standards.length === 0) return []

  const codes = standards.map((s) => s.code)
  const { data: masteryRows } = await supabase
    .from('mm_mastery')
    .select('*')
    .eq('child_id', childId)
    .in('standard_code', codes)

  const masteryByCode: Record<string, Mastery> = {}
  for (const m of masteryRows ?? []) {
    masteryByCode[m.standard_code] = m
  }

  return standards.map((s) => ({
    ...s,
    mastery: masteryByCode[s.code] ?? null,
  }))
}

// ── Mastery ───────────────────────────────────────────────────────────────────

export async function upsertMastery(
  childId: string,
  standardCode: string,
  status: MasteryStatus,
  priority?: Priority
): Promise<void> {
  const { data: existing } = await supabase
    .from('mm_mastery')
    .select('status')
    .eq('child_id', childId)
    .eq('standard_code', standardCode)
    .single()

  const oldStatus = existing?.status ?? null

  await supabase.from('mm_mastery').upsert(
    {
      child_id: childId,
      standard_code: standardCode,
      status,
      priority: priority ?? null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'child_id,standard_code' }
  )

  // Write history only if status changed
  if (oldStatus !== status) {
    await supabase.from('mm_mastery_history').insert({
      child_id: childId,
      standard_code: standardCode,
      old_status: oldStatus,
      new_status: status,
      source_type: 'parent',
    })
  }
}

export async function bulkUpsertMastery(
  childId: string,
  standardCodes: string[],
  status: MasteryStatus
): Promise<void> {
  await Promise.all(standardCodes.map((code) => upsertMastery(childId, code, status)))
}

// ── Notes ─────────────────────────────────────────────────────────────────────

export async function getNotes(childId: string, standardCode: string): Promise<StandardNote[]> {
  const { data } = await supabase
    .from('mm_standard_notes')
    .select('*')
    .eq('child_id', childId)
    .eq('standard_code', standardCode)
    .order('created_at')
  return data ?? []
}

export async function addNote(
  childId: string,
  standardCode: string,
  noteText: string
): Promise<StandardNote | null> {
  const { data } = await supabase
    .from('mm_standard_notes')
    .insert({ child_id: childId, standard_code: standardCode, note_text: noteText })
    .select()
    .single()
  return data ?? null
}

// ── History ───────────────────────────────────────────────────────────────────

export async function getMasteryHistory(
  childId: string,
  standardCode: string
): Promise<MasteryHistory[]> {
  const { data } = await supabase
    .from('mm_mastery_history')
    .select('*')
    .eq('child_id', childId)
    .eq('standard_code', standardCode)
    .order('changed_at', { ascending: false })
  return data ?? []
}
