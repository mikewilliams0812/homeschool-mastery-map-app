'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

interface InfoBubbleProps {
  text: string
  className?: string
}

export function InfoBubble({ text, className }: InfoBubbleProps) {
  const [open, setOpen] = useState(false)

  return (
    <span className={cn('relative inline-flex items-center', className)}>
      <button
        type="button"
        className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#E8DFD1] text-[#8A827B] text-[10px] font-bold leading-none cursor-help hover:bg-[#D5C9B8] transition-colors"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v) }}
        aria-label="More info"
      >
        i
      </button>
      {open && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 w-56 rounded-lg bg-[#3D3935] text-white text-xs leading-relaxed px-3 py-2 shadow-lg pointer-events-none">
          {text}
          <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#3D3935]" />
        </span>
      )}
    </span>
  )
}
