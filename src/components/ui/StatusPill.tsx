'use client'

import { cn } from '@/lib/utils'
import type { MasteryStatus } from '@/types'

const STATUS_CONFIG: Record<
  MasteryStatus,
  { label: string; className: string }
> = {
  not_started: {
    label: 'Not Started',
    className: 'bg-[#F5F1EB] text-[#8A827B] border-[#E8DFD1]',
  },
  in_progress: {
    label: 'In Progress',
    className: 'bg-[#FDF3E7] text-[#C47B2B] border-[#F0D5B0]',
  },
  mastered: {
    label: 'Mastered',
    className: 'bg-[#EDF5F0] text-[#3D6B4F] border-[#B8D9C5]',
  },
  skipped: {
    label: 'Skipped',
    className: 'bg-[#F9EDEA] text-[#8B4A3A] border-[#E8C5BF]',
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
