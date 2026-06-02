'use client'

import { useEffect, useState, useCallback, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { Search, SlidersHorizontal, CheckSquare, ArrowUpDown } from 'lucide-react'
import { Header } from '@/components/layout/Header'
import { Nav } from '@/components/layout/Nav'
import { ProgressStrip } from '@/components/map/ProgressStrip'
import { GradeSelector } from '@/components/map/GradeSelector'
import { SubjectSelector } from '@/components/map/SubjectSelector'
import { StandardRow } from '@/components/map/StandardRow'
import { StandardDetailPanel } from '@/components/map/StandardDetailPanel'
import { BulkActionToolbar } from '@/components/map/BulkActionToolbar'
import { InfoBubble } from '@/components/ui/InfoBubble'
import { StatusPill } from '@/components/ui/StatusPill'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
} from '@/components/ui/dropdown-menu'
import { Checkbox } from '@/components/ui/checkbox'
import { cn, calculateGrade } from '@/lib/utils'
import type { Child, MasteryStatus, Priority, Session, StandardWithMastery } from '@/types'

type DomainGroup = { domain: string; standards: StandardWithMastery[] }
type ViewMode = 'standards' | 'bundles'
type SortOption = 'default' | 'status' | 'recent' | 'code'

const FILTER_STATUSES: MasteryStatus[] = ['not_started', 'in_progress', 'mastered', 'skipped']
const FILTER_PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'essential', label: 'Essential' },
  { value: 'useful', label: 'Useful' },
  { value: 'optional', label: 'Optional' },
  { value: 'skip', label: 'Skip' },
]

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
  const [filterStatuses, setFilterStatuses] = useState<Set<MasteryStatus>>(new Set())
  const [filterPriorities, setFilterPriorities] = useState<Set<Priority>>(new Set())
  const [sortBy, setSortBy] = useState<SortOption>('default')

  // Data
  const [standards, setStandards] = useState<StandardWithMastery[]>([])
  const [loading, setLoading] = useState(false)

  // UI
  const [viewMode, setViewMode] = useState<ViewMode>('standards')
  const [expandedCode, setExpandedCode] = useState<string | null>(null)
  const [selectedCodes, setSelectedCodes] = useState<Set<string>>(new Set())
  const [showSearch, setShowSearch] = useState(false)
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false)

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

  function handleSelectChild(id: string) {
    setSelectedChildId(id)
    const child = children.find((c) => c.id === id)
    if (child) {
      setGrade(String(calculateGrade(child.birthdate)))
    }
  }

  // Filtered + sorted standards (client-side)
  const filtered = useMemo(() => {
    let result = standards

    if (search.trim()) {
      const q = search.toLowerCase()
      result = result.filter(
        (s) =>
          s.code.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          (s.parent_friendly_title ?? '').toLowerCase().includes(q)
      )
    }

    if (filterStatuses.size > 0) {
      result = result.filter((s) =>
        filterStatuses.has(s.mastery?.status ?? 'not_started')
      )
    }

    if (filterPriorities.size > 0) {
      result = result.filter(
        (s) => s.mastery?.priority != null && filterPriorities.has(s.mastery.priority)
      )
    }

    if (sortBy !== 'default') {
      result = [...result]
      if (sortBy === 'code') {
        result.sort((a, b) => a.code.localeCompare(b.code))
      } else if (sortBy === 'status') {
        const order: Record<MasteryStatus, number> = {
          not_started: 0, in_progress: 1, mastered: 2, skipped: 3,
        }
        result.sort(
          (a, b) =>
            order[a.mastery?.status ?? 'not_started'] -
            order[b.mastery?.status ?? 'not_started']
        )
      } else if (sortBy === 'recent') {
        result.sort((a, b) => {
          const aTime = a.mastery?.updated_at ?? ''
          const bTime = b.mastery?.updated_at ?? ''
          return bTime.localeCompare(aTime)
        })
      }
    }

    return result
  }, [standards, search, filterStatuses, filterPriorities, sortBy])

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

  const activeFilterCount = filterStatuses.size + filterPriorities.size
  const showCheckboxes = selectedCodes.size > 0

  async function handleStatusChange(code: string, status: MasteryStatus) {
    if (!selectedChildId) return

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

  async function handlePriorityChange(code: string, priority: Priority | null) {
    if (!selectedChildId) return
    const std = standards.find((s) => s.code === code)
    const currentStatus = std?.mastery?.status ?? 'not_started'

    setStandards((prev) =>
      prev.map((s) =>
        s.code === code
          ? {
              ...s,
              mastery: s.mastery
                ? { ...s.mastery, priority }
                : {
                    id: '',
                    child_id: selectedChildId,
                    standard_code: code,
                    status: currentStatus,
                    priority,
                    is_hidden: false,
                    updated_at: new Date().toISOString(),
                  },
            }
          : s
      )
    )

    await fetch('/api/mastery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        childId: selectedChildId,
        standardCode: code,
        status: currentStatus,
        priority,
      }),
    })
  }

  async function handleHideStandard(code: string) {
    if (!selectedChildId) return
    setStandards((prev) => prev.filter((s) => s.code !== code))
    setExpandedCode(null)

    await fetch('/api/mastery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ childId: selectedChildId, standardCode: code, is_hidden: true }),
    })
  }

  async function handleBulkMark(status: MasteryStatus) {
    if (!selectedChildId || selectedCodes.size === 0) return
    const codes = Array.from(selectedCodes)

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

  function toggleStatusFilter(s: MasteryStatus) {
    setFilterStatuses((prev) => {
      const next = new Set(prev)
      if (next.has(s)) next.delete(s)
      else next.add(s)
      return next
    })
  }

  function togglePriorityFilter(p: Priority) {
    setFilterPriorities((prev) => {
      const next = new Set(prev)
      if (next.has(p)) next.delete(p)
      else next.add(p)
      return next
    })
  }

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

          {/* Row 1: Grade + Search/Filter/Sort */}
          <div className="flex items-center gap-2">
            <div className="flex-1 overflow-hidden">
              <GradeSelector selected={grade} onChange={setGrade} />
            </div>
            <div className="flex items-center gap-1 flex-shrink-0">
              <button
                onClick={() => setShowSearch((v) => !v)}
                className={cn(
                  'p-1.5 rounded-lg transition-colors',
                  showSearch ? 'text-[#7B9E87] bg-[#EEF4F0]' : 'text-[#8A827B] hover:bg-[#F5F1EB]'
                )}
              >
                <Search className="w-4 h-4" />
              </button>
              <button
                onClick={() => setFilterDrawerOpen(true)}
                className={cn(
                  'relative p-1.5 rounded-lg transition-colors',
                  activeFilterCount > 0
                    ? 'text-[#7B9E87] bg-[#EEF4F0]'
                    : 'text-[#8A827B] hover:bg-[#F5F1EB]'
                )}
              >
                <SlidersHorizontal className="w-4 h-4" />
                {activeFilterCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#7B9E87] text-white text-[8px] flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              <DropdownMenu>
                <DropdownMenuTrigger
                  className={cn(
                    'p-1.5 rounded-lg transition-colors outline-none',
                    sortBy !== 'default'
                      ? 'text-[#7B9E87] bg-[#EEF4F0]'
                      : 'text-[#8A827B] hover:bg-[#F5F1EB]'
                  )}
                >
                  <ArrowUpDown className="w-4 h-4" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuRadioGroup
                    value={sortBy}
                    onValueChange={(v) => setSortBy(v as SortOption)}
                  >
                    <DropdownMenuRadioItem value="default">Default order</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="status">By status</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="recent">Recently updated</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="code">Standard code (A–Z)</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {/* Row 2: Standards/Bundles toggle */}
          <div className="flex items-center justify-center">
            <div className="flex bg-[#F5F1EB] rounded-full p-0.5 gap-0.5">
              <button
                onClick={() => setViewMode('standards')}
                className={cn(
                  'flex items-center gap-1.5 px-4 h-7 rounded-full text-xs font-semibold transition-all',
                  viewMode === 'standards'
                    ? 'bg-white text-[#3D3935] shadow-sm'
                    : 'text-[#8A827B] hover:text-[#3D3935]'
                )}
              >
                Standards
                <InfoBubble text="View standards in their official grade and subject structure." />
              </button>
              <button
                onClick={() => setViewMode('bundles')}
                className={cn(
                  'flex items-center gap-1.5 px-4 h-7 rounded-full text-xs font-semibold transition-all',
                  viewMode === 'bundles'
                    ? 'bg-white text-[#3D3935] shadow-sm'
                    : 'text-[#8A827B] hover:text-[#3D3935]'
                )}
              >
                Bundles
                <InfoBubble text="View related skills grouped in parent-friendly categories." />
              </button>
            </div>
          </div>

          {/* Row 3: Subject (Standards mode only) */}
          {viewMode === 'standards' && (
            <SubjectSelector selected={subject} onChange={setSubject} />
          )}

          {/* Row 4: Search input (conditional) */}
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

      {/* Bundles placeholder */}
      {viewMode === 'bundles' ? (
        <div className="max-w-3xl mx-auto px-4 py-16 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#F5F1EB] flex items-center justify-center mb-4 mx-auto">
            <span className="text-2xl">📦</span>
          </div>
          <p className="text-sm font-semibold text-[#3D3935]">Bundles view coming soon</p>
          <p className="text-xs text-[#8A827B] mt-2 max-w-xs mx-auto">
            Switch to Standards view to track your child's progress.
          </p>
          <button
            onClick={() => setViewMode('standards')}
            className="mt-4 px-4 py-2 rounded-full bg-[#7B9E87] text-white text-xs font-semibold hover:bg-[#6B8E77] transition-colors"
          >
            Switch to Standards
          </button>
        </div>
      ) : (
        /* Standards list */
        <div className="max-w-3xl mx-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#8A827B]">
              <div className="w-8 h-8 rounded-full border-2 border-[#7B9E87] border-t-transparent animate-spin mb-3" />
              <p className="text-sm">Loading standards…</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F1EB] flex items-center justify-center mb-4">
                <SlidersHorizontal className="w-6 h-6 text-[#8A827B]" />
              </div>
              <p className="text-sm font-semibold text-[#3D3935]">No standards found</p>
              <p className="text-xs text-[#8A827B] mt-1">
                {search
                  ? 'Try a different search term.'
                  : activeFilterCount > 0
                  ? 'Try removing some filters.'
                  : 'Try selecting a different grade or subject.'}
              </p>
            </div>
          ) : (
            <>
              {/* Select all row */}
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
                  className="flex items-center gap-1 text-xs text-[#7B9E87] font-medium hover:underline"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  {selectedCodes.size === filtered.length ? 'Deselect all' : 'Select all'}
                </button>
              </div>

              {/* Domain groups */}
              {grouped.map(({ domain, standards: domainStds }) => (
                <div key={domain} className="bg-white mb-2 rounded-none first:mt-0">
                  {/* Domain header */}
                  <div className="px-4 py-2.5 bg-[#F5F1EB] border-b border-[#E8DFD1]">
                    <h3 className="flex items-center gap-1.5 text-xs font-semibold text-[#8A827B] uppercase tracking-wide">
                      {domain}
                      <InfoBubble text="A smaller category inside a subject." />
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
                          onPriorityChange={handlePriorityChange}
                          onHideStandard={handleHideStandard}
                        />
                      )}
                    </StandardRow>
                  ))}
                </div>
              ))}
            </>
          )}
        </div>
      )}

      {/* Bulk action toolbar */}
      <BulkActionToolbar
        selectedCount={selectedCodes.size}
        onMark={handleBulkMark}
        onClear={() => setSelectedCodes(new Set())}
      />

      {/* Filter drawer */}
      <Sheet open={filterDrawerOpen} onOpenChange={setFilterDrawerOpen}>
        <SheetContent side="bottom" className="rounded-t-2xl max-h-[80vh] overflow-y-auto px-4 pb-8">
          <SheetHeader className="pb-4">
            <SheetTitle>Filter Standards</SheetTitle>
          </SheetHeader>

          {/* Status filter */}
          <div className="mb-6">
            <p className="text-xs font-semibold text-[#8A827B] uppercase tracking-wide mb-3">
              Status
            </p>
            <div className="space-y-2.5">
              {FILTER_STATUSES.map((s) => (
                <label
                  key={s}
                  className="flex items-center gap-2.5 cursor-pointer"
                >
                  <Checkbox
                    checked={filterStatuses.has(s)}
                    onCheckedChange={() => toggleStatusFilter(s)}
                  />
                  <StatusPill status={s} />
                </label>
              ))}
            </div>
          </div>

          {/* Priority filter */}
          <div className="mb-6">
            <p className="text-xs font-semibold text-[#8A827B] uppercase tracking-wide mb-3">
              Priority
            </p>
            <div className="space-y-2.5">
              {FILTER_PRIORITIES.map((p) => (
                <label
                  key={p.value}
                  className="flex items-center gap-2.5 cursor-pointer"
                >
                  <Checkbox
                    checked={filterPriorities.has(p.value)}
                    onCheckedChange={() => togglePriorityFilter(p.value)}
                  />
                  <span className="text-sm text-[#3D3935]">{p.label}</span>
                </label>
              ))}
            </div>
          </div>

          {activeFilterCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setFilterStatuses(new Set())
                setFilterPriorities(new Set())
              }}
              className="w-full text-[#8A827B] text-xs border border-[#E8DFD1]"
            >
              Clear all filters
            </Button>
          )}
        </SheetContent>
      </Sheet>

      <Nav />
    </div>
  )
}
