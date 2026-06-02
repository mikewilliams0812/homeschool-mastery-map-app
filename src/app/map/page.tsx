'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search, SlidersHorizontal, CheckSquare } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Nav } from '@/components/layout/Nav'
import { ProgressStrip } from '@/components/map/ProgressStrip'
import { GradeSelector } from '@/components/map/GradeSelector'
import { SubjectSelector } from '@/components/map/SubjectSelector'
import { StandardRow } from '@/components/map/StandardRow'
import { StandardDetailPanel } from '@/components/map/StandardDetailPanel'
import { BulkActionToolbar } from '@/components/map/BulkActionToolbar'
import { Input } from '@/components/ui/input'
import type { Child, MasteryStatus, Session, StandardWithMastery } from '@/types'
import { calculateGrade } from '@/lib/utils'

type DomainGroup = { domain: string; standards: StandardWithMastery[] }

export default function MapPage() {
  const router = useRouter()

  // Auth
  const [session, setSession] = useState<Session | null>(null)
  const [children, setChildren] = useState<Child[]>([])
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null)

  // Filters
  const [grade, setGrade] = useState<string>('all')
  const [subject, setSubject] = useState<string>('All')
  const [search, setSearch] = useState('')

  // Data
  const [standards, setStandards] = useState<StandardWithMastery[]>([])
  const [loading, setLoading] = useState(false)

  // UI
  const [expandedCode, setExpandedCode] = useState<string | null>(null)
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(new Set())
  const [showSearch, setShowSearch] = useState(false)

  // Load session + children on mount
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
    const kids: Child[] = data.children ?? []
    setChildren(kids)
    if (kids.length === 0) {
      router.push('/setup/children')
      return
    }
    // Auto-select child at grade that matches their estimated grade
    const firstChild = kids[0]
    setSelectedChildId(firstChild.id)
    const childGrade = calculateGrade(firstChild.birthdate)
    setGrade(String(childGrade))
  }

  // Load standards when filters or child change
  const loadStandards = useCallback(async () => {
    if (!selectedChildId) return
    setLoading(true)
    try {
      const params = new URLSearchParams({ childId: selectedChildId })
      if (grade !== 'all') params.set('grade', grade)
      if (subject !== 'All') params.set('subject', subject)

      const res = await fetch(`/api/standards?${params}`)
      const data = await res.json()
      setStandards(data.standards ?? [])
      setExpandedCode(null)
      setSelectedCodes(new Set())
    } finally {
      setLoading(false)
    }
  }, [selectedChildId, grade, subject])

  useEffect(() => {
    loadStandards()
  }, [loadStandards])

  // When child changes, auto-set grade
  function handleSelectChild(id: string) {
    setSelectedChildId(id)
    const child = children.find((c) => c.id === id)
    if (child) {
      setGrade(String(calculateGrade(child.birthdate)))
    }
  }

  // Filtered standards (client-side search)
  const filtered = useMemo(() => {
    if (!search.trim()) return standards
    const q = search.toLowerCase()
    return standards.filter(
      (s) =>
        s.code.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        (s.parent_friendly_title ?? '').toLowerCase().includes(q)
    )
  }, [standards, search])

  // Group by domain
  const grouped = useMemo((): DomainGroup[] => {
    const map = new Map<string, StandardWithMastery[]>()
    for (const s of filtered) {
      const existing = map.get(s.domain) ?? []
      existing.push(s)
      map.set(s.domain, existing)
    }
    return Array.from(map.entries()).map(([domain, stds]) => ({ domain, standards: stds }))
  }, [filtered])

  const showCheckboxes = selectedCodes.size > 0

  async function handleStatusChange(code: string, status: MasteryStatus) {
    if (!selectedChildId) return

    // Optimistic update
    setStandards((prev) =>
      prev.map((s) =>
        s.code === code
          ? {
              ...s,
              mastery: {
                ...(s.mastery ?? {}),
                child_id: selectedChildId,
                standard_code: code,
                status,
                priority: s.mastery?.priority ?? null,
                is_hidden: s.mastery?.is_hidden ?? false,
                id: s.mastery?.id ?? '',
                updated_at: new Date().toISOString(),
              },
            }
          : s
      )
    )

    await fetch('/api/mastery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ childId: selectedChildId, standardCode: code, status }),
    })
  }

  async function handleBulkMark(status: MasteryStatus) {
    if (!selectedChildId || selectedCodes.size === 0) return
    const codes = Array.from(selectedCodes)

    // Optimistic update
    setStandards((prev) =>
      prev.map((s) =>
        codes.includes(s.code)
          ? {
              ...s,
              mastery: {
                ...(s.mastery ?? {}),
                child_id: selectedChildId,
                standard_code: s.code,
                status,
                priority: s.mastery?.priority ?? null,
                is_hidden: s.mastery?.is_hidden ?? false,
                id: s.mastery?.id ?? '',
                updated_at: new Date().toISOString(),
              },
            }
          : s
      )
    )

    setSelectedCodes(new Set())

    await fetch('/api/mastery', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ childId: selectedChildId, standardCodes: codes, status }),
    })
  }

  function toggleSelect(code: string) {
    setSelectedCodes((prev) => {
      const next = new Set(prev)
      if (next.has(code)) next.delete(code)
      else next.add(code)
      return next
    })
  }

  const selectedChild = children.find((c) => c.id === selectedChildId)

  return (
    <div className="min-h-screen bg-[#FAF8F5] pb-20">
      <Header
        children={children}
        selectedChildId={selectedChildId}
        onSelectChild={handleSelectChild}
        familyName={session?.familyName}
      />

      {/* Filters bar */}
      <div className="bg-white border-b border-[#E8DFD1] sticky top-14 z-20">
        <div className="max-w-3xl mx-auto px-4 py-2 space-y-2">
          <div className="flex items-center gap-2">
            <div className="flex-1 overflow-hidden">
              <GradeSelector selected={grade} onChange={setGrade} />
            </div>
            <button
              onClick={() => setShowSearch((v) => !v)}
              className="flex-shrink-0 p-1.5 rounded-lg text-[#8A827B] hover:bg-[#F5F1EB] transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
          <SubjectSelector selected={subject} onChange={setSubject} />
          {showSearch && (
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8A827B]" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search standards…"
                className="pl-8 h-8 text-sm border-[#E8DFD1] bg-[#F5F1EB] focus:bg-white"
                autoFocus
              />
            </div>
          )}
        </div>
      </div>

      {/* Progress strip */}
      <ProgressStrip standards={filtered} />

      {/* Standards list */}
      <div className="max-w-3xl mx-auto">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-[#8A827B]">
            <div className="w-8 h-8 rounded-full border-2 border-[#3D6B4F] border-t-transparent animate-spin mb-3" />
            <p className="text-sm">Loading standards…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="w-12 h-12 rounded-2xl bg-[#F5F1EB] flex items-center justify-center mb-4">
              <SlidersHorizontal className="w-6 h-6 text-[#8A827B]" />
            </div>
            <p className="text-sm font-semibold text-[#3D3935]">No standards found</p>
            <p className="text-xs text-[#8A827B] mt-1">
              {search ? 'Try a different search term.' : 'Try selecting a different grade or subject.'}
            </p>
          </div>
        ) : (
          <>
            {/* Select all row */}
            {filtered.length > 0 && (
              <div className="flex items-center justify-between px-4 py-2 border-b border-[#E8DFD1] bg-[#FDFAF6]">
                <span className="text-xs text-[#8A827B]">
                  {filtered.length} standard{filtered.length !== 1 ? 's' : ''}
                  {search && ` matching "${search}"`}
                </span>
                <button
                  onClick={() => {
                    if (selectedCodes.size === filtered.length) {
                      setSelectedCodes(new Set())
                    } else {
                      setSelectedCodes(new Set(filtered.map((s) => s.code)))
                    }
                  }}
                  className="flex items-center gap-1 text-xs text-[#3D6B4F] font-medium hover:underline"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  {selectedCodes.size === filtered.length ? 'Deselect all' : 'Select all'}
                </button>
              </div>
            )}

            {/* Domain groups */}
            {grouped.map(({ domain, standards: domainStds }) => (
              <div key={domain} className="bg-white mb-2 rounded-none first:mt-0">
                {/* Domain header */}
                <div className="px-4 py-2.5 bg-[#F5F1EB] border-b border-[#E8DFD1]">
                  <h3 className="text-xs font-semibold text-[#8A827B] uppercase tracking-wide">
                    {domain}
                  </h3>
                </div>

                {/* Standards in this domain */}
                {domainStds.map((standard) => (
                  <StandardRow
                    key={standard.code}
                    standard={standard}
                    isExpanded={expandedCode === standard.code}
                    isSelected={selectedCodes.has(standard.code)}
                    showCheckbox={showCheckboxes}
                    onToggleExpand={() =>
                      setExpandedCode((prev) =>
                        prev === standard.code ? null : standard.code
                      )
                    }
                    onToggleSelect={() => toggleSelect(standard.code)}
                    onStatusChange={handleStatusChange}
                  >
                    {selectedChildId && (
                      <StandardDetailPanel
                        standard={standard}
                        childId={selectedChildId}
                        onStatusChange={handleStatusChange}
                      />
                    )}
                  </StandardRow>
                ))}
              </div>
            ))}
          </>
        )}
      </div>

      {/* Bulk action toolbar */}
      <BulkActionToolbar
        selectedCount={selectedCodes.size}
        onMark={handleBulkMark}
        onClear={() => setSelectedCodes(new Set())}
      />

      <Nav />
    </div>
  )
}
