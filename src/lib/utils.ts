import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateGrade(birthdate: string): number {
  const birth = new Date(birthdate)
  const today = new Date()
  const cutoff = new Date(today.getFullYear(), 6, 1) // July 1
  const schoolYear = today >= cutoff ? today.getFullYear() : today.getFullYear() - 1
  const age = schoolYear - birth.getFullYear()
  return Math.max(0, age - 5) // K=0, 1st=1, etc.
}

export function gradeLabel(grade: number): string {
  if (grade === 0) return 'Kindergarten'
  return `Grade ${grade}`
}

export function gradeShortLabel(grade: number): string {
  if (grade === 0) return 'K'
  return `${grade}`
}

export function childInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const STATUS_LABELS: Record<string, string> = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  mastered: 'Mastered',
  skipped: 'Skipped by Parent',
}

export function statusLabel(status: string): string {
  return STATUS_LABELS[status] ?? status
}
