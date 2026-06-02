'use client'

import { InfoBubble } from '@/components/ui/InfoBubble'
import type { StandardWithMastery } from '@/types'

interface ProgressStripProps {
  standards: StandardWithMastery[]
}

export function ProgressStrip({ standards }: ProgressStripProps) {
  const total = standards.length
  if (total === 0) return null

  const mastered = standards.filter((s) => s.mastery?.status === 'mastered').length
  const inProgress = standards.filter((s) => s.mastery?.status === 'in_progress').length
  const skipped = standards.filter((s) => s.mastery?.status === 'skipped').length
  const notStarted = total - mastered - inProgress - skipped

  const pct = (n: number) => Math.round((n / total) * 100)

  return (
    <div className="bg-white border-b border-[#E8DFD1] px-4 py-3">
      {/* Bar */}
      <div className="flex h-2 rounded-full overflow-hidden bg-[#F5F1EB] gap-px">
        {mastered > 0 && (
          <div
            className="bg-[#7B9E87] rounded-l-full transition-all"
            style={{ width: `${pct(mastered)}%` }}
          />
        )}
        {inProgress > 0 && (
          <div
            className="bg-[#C47B2B] transition-all"
            style={{ width: `${pct(inProgress)}%` }}
          />
        )}
        {skipped > 0 && (
          <div
            className="bg-[#8B4A3A] transition-all"
            style={{ width: `${pct(skipped)}%` }}
          />
        )}
        {notStarted > 0 && (
          <div
            className="bg-[#E8DFD1] rounded-r-full transition-all flex-1"
          />
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-2 text-xs text-[#8A827B] flex-wrap">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#7B9E87] inline-block" />
          <strong className="text-[#3D3935]">{mastered}</strong> mastered
          <InfoBubble text="You believe your child understands this skill well enough to use it confidently." />
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#C47B2B] inline-block" />
          <strong className="text-[#3D3935]">{inProgress}</strong> in progress
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-[#E8DFD1] inline-block" />
          <strong className="text-[#3D3935]">{notStarted}</strong> not started
        </span>
        {skipped > 0 && (
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-[#8B4A3A] inline-block" />
            <strong className="text-[#3D3935]">{skipped}</strong> skipped by parent
            <InfoBubble text="You have chosen not to focus on this standard right now or possibly at all." />
          </span>
        )}
        <span className="ml-auto text-[#8A827B]">{total} total</span>
      </div>
    </div>
  )
}
