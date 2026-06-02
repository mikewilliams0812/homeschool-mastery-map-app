'use client'

import { X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { MasteryStatus } from '@/types'
import { statusLabel } from '@/lib/utils'

const BULK_STATUSES: MasteryStatus[] = ['not_started', 'in_progress', 'mastered', 'skipped']

const STATUS_STYLES: Record<MasteryStatus, string> = {
  not_started: 'bg-[#F5F1EB] text-[#8A827B] border border-[#E8DFD1] hover:bg-[#E8DFD1]',
  in_progress: 'bg-[#FDF3E7] text-[#C47B2B] border border-[#F0D5B0] hover:bg-[#F0D5B0]',
  mastered: 'bg-[#EDF5F0] text-[#3D6B4F] border border-[#B8D9C5] hover:bg-[#B8D9C5]',
  skipped: 'bg-[#F9EDEA] text-[#8B4A3A] border border-[#E8C5BF] hover:bg-[#E8C5BF]',
}

interface BulkActionToolbarProps {
  selectedCount: number
  onMark: (status: MasteryStatus) => void
  onClear: () => void
}

export function BulkActionToolbar({ selectedCount, onMark, onClear }: BulkActionToolbarProps) {
  if (selectedCount === 0) return null

  return (
    <div className="fixed bottom-16 left-0 right-0 z-50 flex justify-center px-4 pb-2">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E8DFD1] px-4 py-3 flex items-center gap-3 max-w-lg w-full">
        <span className="text-sm font-semibold text-[#3D3935] whitespace-nowrap">
          {selectedCount} selected
        </span>
        <span className="text-xs text-[#8A827B] whitespace-nowrap">Mark as:</span>
        <div className="flex items-center gap-1.5 flex-wrap flex-1">
          {BULK_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => onMark(s)}
              className={`text-xs px-2.5 py-1 rounded-full font-medium transition-colors ${STATUS_STYLES[s]}`}
            >
              {statusLabel(s)}
            </button>
          ))}
        </div>
        <button
          onClick={onClear}
          className="flex-shrink-0 text-[#8A827B] hover:text-[#3D3935] transition-colors p-1"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}
