'use client'

import { useState, useEffect } from 'react'
import { EyeOff } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { StatusPill } from '@/components/ui/StatusPill'
import { InfoBubble } from '@/components/ui/InfoBubble'
import { cn } from '@/lib/utils'
import type { MasteryHistory, MasteryStatus, Priority, StandardNote, StandardWithMastery } from '@/types'

const STATUSES: MasteryStatus[] = ['not_started', 'in_progress', 'mastered', 'skipped']

const PRIORITIES: { value: Priority; label: string }[] = [
  { value: 'essential', label: 'Essential' },
  { value: 'useful', label: 'Useful' },
  { value: 'optional', label: 'Optional' },
  { value: 'skip', label: 'Skip' },
]

interface StandardDetailPanelProps {
  standard: StandardWithMastery
  childId: string
  onStatusChange: (code: string, status: MasteryStatus) => void
  onPriorityChange: (code: string, priority: Priority | null) => void
  onHideStandard: (code: string) => void
}

export function StandardDetailPanel({
  standard,
  childId,
  onStatusChange,
  onPriorityChange,
  onHideStandard,
}: StandardDetailPanelProps) {
  const [notes, setNotes] = useState<StandardNote[]>([])
  const [history, setHistory] = useState<MasteryHistory[]>([])
  const [noteText, setNoteText] = useState('')
  const [saving, setSaving] = useState(false)
  const [loadingNotes, setLoadingNotes] = useState(false)
  const [localPriority, setLocalPriority] = useState<Priority | null>(
    standard.mastery?.priority ?? null
  )

  const currentStatus = standard.mastery?.status ?? 'not_started'

  useEffect(() => {
    setLocalPriority(standard.mastery?.priority ?? null)
    loadNotes()
    loadHistory()
  }, [standard.code, childId])

  async function loadNotes() {
    setLoadingNotes(true)
    try {
      const res = await fetch(
        `/api/notes?childId=${childId}&standardCode=${encodeURIComponent(standard.code)}`
      )
      const data = await res.json()
      setNotes(data.notes ?? [])
    } finally {
      setLoadingNotes(false)
    }
  }

  async function loadHistory() {
    try {
      const res = await fetch(
        `/api/history?childId=${childId}&standardCode=${encodeURIComponent(standard.code)}`
      )
      const data = await res.json()
      setHistory(data.history ?? [])
    } catch {}
  }

  async function handleSaveNote() {
    if (!noteText.trim()) return
    setSaving(true)
    try {
      await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ childId, standardCode: standard.code, noteText: noteText.trim() }),
      })
      setNoteText('')
      await loadNotes()
    } finally {
      setSaving(false)
    }
  }

  function handlePriorityClick(p: Priority) {
    const newPriority = localPriority === p ? null : p
    setLocalPriority(newPriority)
    onPriorityChange(standard.code, newPriority)
  }

  return (
    <div className="bg-[#FDFAF6] border-t border-[#E8DFD1] px-4 pt-4 pb-6">
      {/* Status row */}
      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <span className="flex items-center gap-1 text-xs text-[#8A827B] font-medium">
          Status
          <InfoBubble text="Track where this standard stands for this child." />
        </span>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => onStatusChange(standard.code, s)}
            className={`transition-all ${
              s === currentStatus
                ? 'opacity-100 ring-2 ring-offset-1 ring-[#7B9E87] rounded-full'
                : 'opacity-50 hover:opacity-80'
            }`}
          >
            <StatusPill status={s} interactive={s !== currentStatus} />
          </button>
        ))}
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="bg-[#F5F1EB] mb-4 h-9">
          <TabsTrigger value="overview" className="text-xs">Overview</TabsTrigger>
          <TabsTrigger value="notes" className="text-xs">Notes</TabsTrigger>
          <TabsTrigger value="history" className="text-xs">History</TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="mt-0 space-y-4">
          {/* Parent Priority */}
          <div>
            <div className="flex items-center gap-1 mb-2">
              <span className="text-xs font-semibold text-[#8A827B] uppercase tracking-wide">
                Parent Priority
              </span>
              <InfoBubble text="Set how important this standard is for your family." />
            </div>
            <div className="flex bg-[#F5F1EB] rounded-lg p-1 gap-0.5">
              {PRIORITIES.map((p) => (
                <button
                  key={p.value}
                  onClick={() => handlePriorityClick(p.value)}
                  className={cn(
                    'flex-1 py-1.5 rounded-md text-xs font-medium transition-all',
                    localPriority === p.value
                      ? 'bg-white text-[#3D3935] shadow-sm'
                      : 'text-[#8A827B] hover:text-[#3D3935]'
                  )}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {standard.parent_friendly_explanation && (
            <div className="bg-[#EEF4F0] rounded-xl p-4">
              <p className="text-xs font-semibold text-[#7B9E87] uppercase tracking-wide mb-1">
                What this means
              </p>
              <p className="text-sm text-[#3D3935] leading-relaxed">
                {standard.parent_friendly_explanation}
              </p>
            </div>
          )}

          <div className="space-y-1.5">
            <div className="flex items-center gap-1">
              <p className="text-xs font-semibold text-[#8A827B] uppercase tracking-wide">
                Official Wording
              </p>
              <InfoBubble text="The exact language from the state's education guidelines." />
            </div>
            <p className="text-sm text-[#3D3935] leading-relaxed">{standard.description}</p>
            <p className="text-xs text-[#8A827B] mt-1">Code: {standard.code}</p>
          </div>
        </TabsContent>

        {/* NOTES */}
        <TabsContent value="notes" className="mt-0 space-y-3">
          <div className="flex items-center gap-1 mb-1">
            <span className="text-xs font-semibold text-[#8A827B] uppercase tracking-wide">
              Parent Notes
            </span>
            <InfoBubble text="Optional note for yourself. Nothing is required." />
          </div>
          <div className="space-y-2">
            <Textarea
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add a note about your child's progress with this standard…"
              className="text-sm min-h-[80px] resize-none border-[#E8DFD1] bg-white focus:border-[#7B9E87]"
            />
            <Button
              size="sm"
              onClick={handleSaveNote}
              disabled={!noteText.trim() || saving}
              className="bg-[#7B9E87] hover:bg-[#6B8E77] text-white text-xs"
            >
              {saving ? 'Saving…' : 'Save Note'}
            </Button>
          </div>

          {loadingNotes ? (
            <p className="text-xs text-[#8A827B]">Loading notes…</p>
          ) : notes.length === 0 ? (
            <p className="text-xs text-[#8A827B] italic">No notes yet.</p>
          ) : (
            <div className="space-y-2">
              {notes.map((note) => (
                <div key={note.id} className="bg-white rounded-lg border border-[#E8DFD1] p-3">
                  <p className="text-sm text-[#3D3935] leading-relaxed">{note.note_text}</p>
                  <p className="text-xs text-[#8A827B] mt-1">
                    {new Date(note.created_at).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* HISTORY */}
        <TabsContent value="history" className="mt-0">
          {history.length === 0 ? (
            <p className="text-xs text-[#8A827B] italic">No status changes recorded yet.</p>
          ) : (
            <div className="space-y-2">
              {history.map((h) => (
                <div key={h.id} className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#7B9E87] mt-1.5 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-[#3D3935]">
                      {h.old_status ? (
                        <>
                          Changed from{' '}
                          <StatusPill status={h.old_status as MasteryStatus} size="sm" /> to{' '}
                          <StatusPill status={h.new_status as MasteryStatus} size="sm" />
                        </>
                      ) : (
                        <>
                          Marked as <StatusPill status={h.new_status as MasteryStatus} size="sm" />
                        </>
                      )}
                    </p>
                    <p className="text-xs text-[#8A827B]">
                      {new Date(h.changed_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Hide Standard */}
      <div className="mt-6 pt-4 border-t border-[#E8DFD1]">
        <button
          onClick={() => onHideStandard(standard.code)}
          className="flex items-center gap-2 text-xs text-[#8A827B] hover:text-[#3D3935] transition-colors"
        >
          <EyeOff className="w-3.5 h-3.5" />
          Hide Standard
        </button>
        <p className="text-xs text-[#C8C0B8] mt-1">
          Hidden standards can be restored in Settings.
        </p>
      </div>
    </div>
  )
}
