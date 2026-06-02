'use client'

import { cn } from '@/lib/utils'

const GRADES = [
  { value: 'all', label: 'All' },
  { value: '0', label: 'K' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '3', label: '3' },
  { value: '4', label: '4' },
  { value: '5', label: '5' },
  { value: '6', label: '6' },
  { value: '7', label: '7' },
  { value: '8', label: '8' },
]

interface GradeSelectorProps {
  selected: string
  onChange: (grade: string) => void
}

export function GradeSelector({ selected, onChange }: GradeSelectorProps) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none">
      {GRADES.map(({ value, label }) => (
        <button
          key={value}
          onClick={() => onChange(value)}
          className={cn(
            'flex-shrink-0 w-8 h-8 rounded-lg text-xs font-semibold transition-colors',
            selected === value
              ? 'bg-[#3D6B4F] text-white'
              : 'bg-[#F5F1EB] text-[#8A827B] hover:bg-[#E8DFD1] hover:text-[#3D3935]'
          )}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
