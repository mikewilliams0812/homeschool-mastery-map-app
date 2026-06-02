'use client'

import { ChevronDown, ChevronUp } from 'lucide-react'
import { Checkbox } from '@/components/ui/checkbox'
import { StatusPill } from '@/components/ui/StatusPill'
import type { MasteryStatus, StandardWithMastery } from '@/types'
import { cn } from '@/lib/utils'

interface StandardRowProps {
  standard: StandardWithMastery
  isExpanded: boolean
  isSelected: boolean
  showCheckbox: boolean
  onToggleExpand: () => void
  onToggleSelect: () => void
  onStatusChange: (code: string, status: MasteryStatus) => void
  children?: React.ReactNode
}

export function StandardRow({
  standard,
  isExpanded,
  isSelected,
  showCheckbox,
  onToggleExpand,
  onToggleSelect,
  onStatusChange,
  children,
}: StandardRowProps) {
  const status = (standard.mastery?.status ?? 'not_started') as MasteryStatus

  function cycleStatus(e: React.MouseEvent) {
    e.stopPropagation()
    const order: MasteryStatus[] = ['not_started', 'in_progress', 'mastered', 'skipped']
    const idx = order.indexOf(status)
    const next = order[(idx + 1) % order.length]
    onStatusChange(standard.code, next)
  }

  return (
    <div
      className={cn(
        'border-b border-[#E8DFD1] last:border-b-0 transition-colors',
        isSelected && 'bg-[#EDF5F0]'
      )}
    >
      <div
        className="flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-[#FDFAF6] transition-colors"
        onClick={onToggleExpand}
      >
        {/* Checkbox */}
        <div
          className={cn(
            'flex-shrink-0 mt-0.5 transition-opacity',
            showCheckbox ? 'opacity-100' : 'opacity-0 pointer-events-none'
          )}
          onClick={(e) => { e.stopPropagation(); onToggleSelect() }}
        >
          <Checkbox
            checked={isSelected}
            className="border-[#8A827B] data-[state=checked]:bg-[#3D6B4F] data-[state=checked]:border-[#3D6B4F]"
          />
        </div>

        {/* Status pill */}
        <div className="flex-shrink-0 mt-0.5" onClick={cycleStatus}>
          <StatusPill status={status} interactive />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-xs text-[#8A827B] font-mono">{standard.code}</span>
              <p className="text-sm font-semibold text-[#3D3935] leading-snug mt-0.5">
                {standard.parent_friendly_title ?? standard.description}
              </p>
              {!isExpanded && (
                <p className="text-xs text-[#8A827B] mt-0.5 line-clamp-2 leading-relaxed">
                  {standard.description}
                </p>
              )}
            </div>
            <div className="flex-shrink-0 text-[#8A827B] mt-0.5">
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Detail panel */}
      {isExpanded && children}
    </div>
  )
}
