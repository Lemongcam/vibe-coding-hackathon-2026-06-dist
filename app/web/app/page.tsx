'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { fetchMeetings, formatDate } from '@/lib/api'
import type { Meeting } from '@/lib/types'

export default function HomePage() {
  const [meetings, setMeetings] = useState<Meeting[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [activeTag, setActiveTag] = useState('')

  useEffect(() => {
    const params: { q?: string; tag?: string } = {}
    if (search.trim()) params.q = search.trim()
    if (activeTag) params.tag = activeTag
    fetchMeetings(params)
      .then(setMeetings)
      .catch((e) => setError(e.message))
  }, [search, activeTag])

  // collect all unique tags from loaded meetings for the filter bar
  const allTags = Array.from(
    new Set((meetings ?? []).flatMap((m) => m.tags))
  ).sort()

  if (error) return <div className="text-red-600">Error: {error}</div>

  return (
    <div className="space-y-4">
      {/* Search bar (#4) */}
      <input
        type="search"
        placeholder="Search meetings…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full border rounded px-3 py-2 text-sm"
      />

      {/* Tag filter bar (#3) */}
      {allTags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTag('')}
            className={`text-xs px-2 py-1 rounded border ${activeTag === '' ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'}`}
          >
            All
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              onClick={() => setActiveTag(activeTag === tag ? '' : tag)}
              className={`text-xs px-2 py-1 rounded border ${activeTag === tag ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'}`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {!meetings ? (
        <div>Loading...</div>
      ) : meetings.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          {search || activeTag ? 'No meetings match your search.' : 'No meetings yet. Create one to get started.'}
        </div>
      ) : (
        <div className="bg-white rounded shadow divide-y">
          {meetings.map((m) => (
            <Link
              key={m.id}
              href={`/meetings/${m.id}`}
              className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 gap-4"
            >
              {/* #6: truncate long titles */}
              <span className="font-medium truncate min-w-0">{m.title}</span>
              <div className="flex items-center gap-2 shrink-0">
                {m.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                    {tag}
                  </span>
                ))}
                <span className="text-sm text-gray-500">{formatDate(m.meetingDate)}</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
