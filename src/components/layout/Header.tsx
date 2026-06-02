'use client'

import { useRouter } from 'next/navigation'
import { clearSession } from '@/lib/auth'
import { ChildAvatar } from '@/components/ui/ChildAvatar'
import type { Child } from '@/types'
import { LogOut } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface HeaderProps {
  title?: string
  children: Child[]
  selectedChildId: string | null
  onSelectChild: (id: string) => void
  familyName?: string
}

export function Header({
  title = 'Mastery Map',
  children,
  selectedChildId,
  onSelectChild,
  familyName,
}: HeaderProps) {
  const router = useRouter()
  const selectedChild = children.find((c) => c.id === selectedChildId)

  function handleLogout() {
    clearSession()
    router.push('/login')
  }

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E8DFD1]">
      <div className="flex items-center justify-between px-4 h-14 max-w-3xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#3D6B4F] flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7L5 10L12 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <span className="font-semibold text-[#3D3935] text-sm">{title}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Child selector */}
          {children.length > 0 && (
            <div className="flex items-center gap-1">
              {children.map((child) => (
                <button
                  key={child.id}
                  onClick={() => onSelectChild(child.id)}
                  className={`rounded-full transition-all ${
                    child.id === selectedChildId
                      ? 'ring-2 ring-[#3D6B4F] ring-offset-1'
                      : 'opacity-50 hover:opacity-80'
                  }`}
                  title={child.name}
                >
                  <ChildAvatar name={child.name} color={child.color} size="sm" />
                </button>
              ))}
            </div>
          )}

          {/* Logout menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="p-1.5 rounded-lg hover:bg-[#F5F1EB] transition-colors text-[#8A827B]">
              <LogOut className="w-4 h-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {familyName && (
                <div className="px-2 py-1.5 text-xs text-muted-foreground border-b border-border mb-1">
                  {familyName}
                </div>
              )}
              <DropdownMenuItem onClick={handleLogout} className="text-[#8B4A3A] cursor-pointer">
                <LogOut className="w-4 h-4 mr-2" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
