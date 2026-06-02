'use client'

import { cn } from '@/lib/utils'

const SUBJECTS = [
  'All',
  'Math',
  'ELA',
  'Science',
  'Social Studies',
  'PE',
  'Technology',
]

interface SubjectSelectorProps {
  selected: string
  onChange: (subject: string) => void
}

export function SubjectSelector({ selected, onChange }: SubjectSelectorProps) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
      {SUBJECTS.map((subject) => (
        <button
          key={subject}
          onClick={() => onChange(subject)}
          className={cn(
            'flex-shrink-0 px-3 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap',
            selected === subject
              ? 'bg-[#3D6B4F] text-white'
              : 'bg-[#F5F1EB] text-[#8A827B] hover:bg-[#E8DFD1] hover:text-[#3D3935]'
          )}
        >
          {subject}
        </button>
      ))}
    </div>
  )
}
