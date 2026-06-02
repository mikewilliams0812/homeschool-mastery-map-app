'use client'

import { useRef, useState, KeyboardEvent, ClipboardEvent } from 'react'
import { cn } from '@/lib/utils'

interface PinInputProps {
  value: string
  onChange: (value: string) => void
  length?: number
  disabled?: boolean
}

export function PinInput({ value, onChange, length = 4, disabled }: PinInputProps) {
  const inputs = useRef<Array<HTMLInputElement | null>>([])

  const digits = value.padEnd(length, '').split('').slice(0, length)

  function handleChange(index: number, char: string) {
    if (!/^\d?$/.test(char)) return
    const next = [...digits]
    next[index] = char
    const newVal = next.join('').replace(/\s/g, '')
    onChange(newVal.slice(0, length))
    if (char && index < length - 1) {
      inputs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Backspace') {
      if (digits[index]) {
        const next = [...digits]
        next[index] = ''
        onChange(next.join('').replace(/\s/g, ''))
      } else if (index > 0) {
        inputs.current[index - 1]?.focus()
        const next = [...digits]
        next[index - 1] = ''
        onChange(next.join('').replace(/\s/g, ''))
      }
    }
    if (e.key === 'ArrowLeft' && index > 0) inputs.current[index - 1]?.focus()
    if (e.key === 'ArrowRight' && index < length - 1) inputs.current[index + 1]?.focus()
  }

  function handlePaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    onChange(pasted)
    const focusIdx = Math.min(pasted.length, length - 1)
    inputs.current[focusIdx]?.focus()
  }

  return (
    <div className="flex gap-3 justify-center">
      {Array.from({ length }).map((_, i) => (
        <input
          key={i}
          ref={(el) => { inputs.current[i] = el }}
          type="password"
          inputMode="numeric"
          maxLength={1}
          value={digits[i] ?? ''}
          disabled={disabled}
          onChange={(e) => handleChange(i, e.target.value)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          onPaste={handlePaste}
          onFocus={(e) => e.target.select()}
          className={cn(
            'w-14 h-14 text-center text-xl font-bold rounded-xl border-2 bg-white outline-none transition-colors',
            'border-[#E8DFD1] focus:border-[#3D6B4F] focus:ring-2 focus:ring-[#3D6B4F]/20',
            digits[i] ? 'border-[#3D6B4F]' : '',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
          aria-label={`PIN digit ${i + 1}`}
        />
      ))}
    </div>
  )
}
