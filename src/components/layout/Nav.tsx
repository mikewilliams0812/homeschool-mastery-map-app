'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Map, Plus, Compass, ClipboardCheck, Star, Settings } from 'lucide-react'
import { cn } from '@/lib/utils'

const NAV_ITEMS = [
  { href: '/map', label: 'Map', icon: Map },
  { href: '/activity', label: 'Add Activity', icon: Plus, disabled: true },
  { href: '/next-up', label: 'Next Up', icon: Compass, disabled: true },
  { href: '/review', label: 'Review', icon: ClipboardCheck, disabled: true },
  { href: '/goals', label: 'Family Goals', icon: Star, disabled: true },
  { href: '/settings', label: 'Settings', icon: Settings },
]

export function Nav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-[#E8DFD1] z-40 safe-area-inset-bottom">
      <div className="flex items-center justify-around max-w-2xl mx-auto px-2 py-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, disabled }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={disabled ? '#' : href}
              onClick={disabled ? (e) => e.preventDefault() : undefined}
              className={cn(
                'flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-lg transition-colors min-w-0',
                active
                  ? 'text-[#3D6B4F]'
                  : disabled
                  ? 'text-[#C8C0B5] cursor-not-allowed'
                  : 'text-[#8A827B] hover:text-[#3D3935]'
              )}
            >
              <Icon
                className={cn('flex-shrink-0', active ? 'w-5 h-5' : 'w-5 h-5')}
                strokeWidth={active ? 2.5 : 2}
              />
              <span className="text-[10px] font-medium leading-none truncate">{label}</span>
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
