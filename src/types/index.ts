export type MasteryStatus = 'not_started' | 'in_progress' | 'mastered' | 'skipped'
export type Priority = 'essential' | 'useful' | 'optional' | 'skip'

export interface Family {
  id: string
  name: string
  state: string
  username: string
  pin_hash: string
  created_at: string
}

export interface Child {
  id: string
  family_id: string
  name: string
  birthdate: string
  grade_override: number | null
  color: string
  created_at: string
}

export interface Standard {
  code: string
  description: string
  parent_friendly_title: string | null
  parent_friendly_explanation: string | null
  subject: string
  grade: number
  domain: string
  category: string | null
  state: string
  is_active: boolean
  created_at: string
}

export interface Mastery {
  id: string
  child_id: string
  standard_code: string
  status: MasteryStatus
  priority: Priority | null
  is_hidden: boolean
  updated_at: string
}

export interface StandardNote {
  id: string
  child_id: string
  standard_code: string
  note_text: string
  created_at: string
}

export interface MasteryHistory {
  id: string
  child_id: string
  standard_code: string
  old_status: MasteryStatus | null
  new_status: MasteryStatus
  source_type: string
  changed_at: string
}

export interface StandardWithMastery extends Standard {
  mastery: Mastery | null
}

export interface Session {
  familyId: string
  familyName: string
  familyState: string
}
