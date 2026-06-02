'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Header } from '@/components/layout/Header'
import { Nav } from '@/components/layout/Nav'
import type { Child, Session } from '@/types'

export default function SettingsPage() {
  const router = useRouter()
  const [session, setSession] = useState<Session | null>(null)
  const [children, setChildren] = useState<Child[]>([])
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)

  useEffect(() => {
    const raw = localStorage.getItem('mm_session')
    if (!raw) { router.push('/login'); return }
    const s = JSON.parse(raw) as Session
    setSession(s)
    fetch(`/api/children?familyId=${s.familyId}`)
      .then((r) => r.json())
      .then((d) => {
        setChildren(d.children ?? [])
        if (d.children?.[0]) setSelectedChildId(d.children[0].id)
      })
  }, [])

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-20">
      <Header
        title="Settings"
        children={children}
        selectedChildId={selectedChildId}
        onSelectChild={setSelectedChildId}
        familyName={session?.familyName}
      />
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-[#E8DFD1] p-6 text-center">
          <p className="text-sm text-[#8A827B]">Settings — coming in a future update.</p>
          {session && (
            <p className="text-xs text-[#8A827B] mt-2">
              Family: <strong className="text-[#3D3935]">{session.familyName}</strong> ·{' '}
              State: <strong className="text-[#3D3935]">{session.familyState}</strong>
            </p>
          )}
        </div>
      </div>
      <Nav />
    </div>
  )
}
