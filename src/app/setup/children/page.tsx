'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { calculateGrade, gradeLabel } from '@/lib/utils'
import type { Session, Child } from '@/types'
import { Plus, ArrowRight, Check } from 'lucide-react'
import { ChildAvatar } from '@/components/ui/ChildAvatar'

const CHILD_COLORS = [
  '#3D6B4F', '#C47B2B', '#8B4A3A', '#5B7FA6', '#7B6BA8',
  '#4A8B6F', '#A66B2B', '#6B4A8B', '#8B6B4A', '#4A6B8B',
]

export default function SetupChildrenPage() {
  const router = useRouter()
  const [session, setSession] = useState<Session | null>(null)
  const [children, setChildren] = useState<Child[]>([])
  const [name, setName] = useState('')
  const [birthdate, setBirthdate] = useState('')
  const [color, setColor] = useState(CHILD_COLORS[0])
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const raw = localStorage.getItem('mm_session')
    if (!raw) { router.push('/login'); return }
    const s = JSON.parse(raw) as Session
    setSession(s)
    loadChildren(s.familyId)
  }, [])

  async function loadChildren(familyId: string) {
    const res = await fetch(`/api/children?familyId=${familyId}`)
    const data = await res.json()
    setChildren(data.children ?? [])
  }

  const estimatedGrade = birthdate ? calculateGrade(birthdate) : null

  async function handleAddChild(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!name.trim()) { setError('Enter child\'s name'); return }
    if (!birthdate) { setError('Enter birthdate'); return }
    if (!session) return

    setSaving(true)
    try {
      const res = await fetch('/api/children', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          familyId: session.familyId,
          name: name.trim(),
          birthdate,
          color,
        }),
      })
      const data = await res.json()
      if (!res.ok) { setError(data.error ?? 'Something went wrong'); return }
      setChildren((prev) => [...prev, data.child])
      setName('')
      setBirthdate('')
      setColor(CHILD_COLORS[children.length % CHILD_COLORS.length])
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#3D6B4F] flex items-center justify-center shadow-md mx-auto mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M4 12L9 17L20 6" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-[#3D3935]">Add Your Children</h1>
          <p className="text-sm text-[#8A827B] mt-1">
            Add each child you want to track standards for.
          </p>
        </div>

        {/* Added children list */}
        {children.length > 0 && (
          <div className="bg-white rounded-2xl border border-[#E8DFD1] p-4 mb-4 space-y-2">
            {children.map((child) => (
              <div key={child.id} className="flex items-center gap-3">
                <ChildAvatar name={child.name} color={child.color} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[#3D3935]">{child.name}</p>
                  <p className="text-xs text-[#8A827B]">
                    {gradeLabel(calculateGrade(child.birthdate))}
                  </p>
                </div>
                <Check className="w-4 h-4 text-[#3D6B4F]" />
              </div>
            ))}
          </div>
        )}

        {/* Add child form */}
        <div className="bg-white rounded-2xl shadow-sm border border-[#E8DFD1] p-6">
          <h2 className="text-sm font-semibold text-[#3D3935] mb-4">
            {children.length === 0 ? 'Add first child' : 'Add another child'}
          </h2>
          <form onSubmit={handleAddChild} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="childName" className="text-sm text-[#3D3935] font-medium">
                Name
              </Label>
              <Input
                id="childName"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Child's name"
                className="border-[#E8DFD1] focus:border-[#3D6B4F]"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="birthdate" className="text-sm text-[#3D3935] font-medium">
                Birthdate
              </Label>
              <Input
                id="birthdate"
                type="date"
                value={birthdate}
                onChange={(e) => setBirthdate(e.target.value)}
                className="border-[#E8DFD1] focus:border-[#3D6B4F]"
              />
              {estimatedGrade !== null && (
                <p className="text-xs text-[#3D6B4F]">
                  Estimated grade: {gradeLabel(estimatedGrade)}
                </p>
              )}
            </div>

            {/* Color picker */}
            <div className="space-y-1.5">
              <Label className="text-sm text-[#3D3935] font-medium">Color</Label>
              <div className="flex gap-2 flex-wrap">
                {CHILD_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full transition-all ${
                      color === c ? 'ring-2 ring-offset-1 ring-[#3D6B4F]' : 'opacity-70 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-[#F9EDEA] border border-[#E8C5BF] rounded-lg px-3 py-2">
                <p className="text-sm text-[#8B4A3A]">{error}</p>
              </div>
            )}

            <Button
              type="submit"
              disabled={saving}
              variant="outline"
              className="w-full border-[#3D6B4F] text-[#3D6B4F] hover:bg-[#EDF5F0] font-semibold"
            >
              <Plus className="w-4 h-4 mr-1" />
              {saving ? 'Adding…' : 'Add Child'}
            </Button>
          </form>
        </div>

        <Button
          onClick={() => router.push('/map')}
          disabled={children.length === 0}
          className="w-full mt-4 bg-[#3D6B4F] hover:bg-[#2E5440] text-white rounded-xl h-11 font-semibold disabled:opacity-50"
        >
          Go to Map
          <ArrowRight className="w-4 h-4 ml-1" />
        </Button>

        {children.length === 0 && (
          <p className="text-center text-xs text-[#8A827B] mt-3">
            Add at least one child to continue.
          </p>
        )}
      </div>
    </main>
  )
}
