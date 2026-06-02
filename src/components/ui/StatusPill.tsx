'use client'

import { cn } from '@/lib/utils'
import type { MasteryStatus } from '@/types'

const STATUS_CONFIG: Record<
  MasteryStatus,
  { label: string; className: string }
> = {
  not_started: {
    label: 'Not Started',
    className: 'bg-[#E8E2D9] text-[#6B5E4E] border-transparent',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-[#C47B2B] text-white border-transparent',
  },
  mastered: {
    label: 'Mastered',
    className: 'bg-[#7B9E87] text-white border-transparent',
  },
  skipped: {
    label: 'Skipped by Parent',
    className: 'bg-[#8B4A3A] text-white border-transparent',
  },
}

interface StatusPillProps {
  status: MasteryStatus
  size?: 'sm' | 'md'
  onClick?: (e: React.MouseEvent) => void
  interactive?: boolean
}

export function StatusPill({ status, size = 'sm', onClick, interactive }: StatusPillProps) {
  const config = STATUS_CONFIG[status]
  return (
    <span
      onClick={onClick}
      className={cn(
        'inline-flex items-center rounded-full border font-medium whitespace-nowrap select-none',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        config.className,
        interactive && 'cursor-pointer hover:opacity-80 transition-opacity'
      )}
    >
      {config.label}
    </span>
  )
}
