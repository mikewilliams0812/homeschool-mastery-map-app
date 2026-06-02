'use client'

import { cn } from '@/lib/utils'
import { InfoBubble } from '@/components/ui/InfoBubble'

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
    <div className="flex items-center gap-2">
      <span className="flex-shrink-0 flex items-center gap-1 text-xs font-medium text-[#8A827B]">
        Subject
        <InfoBubble text="A broad learning area like Math, Reading, Science, or Social Studies." />
      </span>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none flex-1">
        {SUBJECTS.map((subject) => (
          <button
            key={subject}
            onClick={() => onChange(subject)}
            className={cn(
              'flex-shrink-0 px-3 h-8 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap',
              selected === subject
                ? 'bg-[#7B9E87] text-white'
                : 'bg-[#F5F1EB] text-[#8A827B] hover:bg-[#E8DFD1] hover:text-[#3D3935]'
            )}
          >
            {subject}
          </button>
        ))}
      </div>
    </div>
  )
}
