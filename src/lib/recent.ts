import { useCallback, useEffect, useState } from 'react'
import { getTool, type ToolId } from '../config/site'

const STORAGE_KEY = 'pdfgrid.recent.v1'
const MAX_RECENT = 4

/** Last tools this browser opened, newest first. Ignores bad or old ids. */
export function readRecentTools(): ToolId[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((value): value is string => typeof value === 'string')
      .map((value) => getTool(value)?.id)
      .filter((value): value is ToolId => Boolean(value))
      .slice(0, MAX_RECENT)
  } catch {
    return []
  }
}

function writeRecentTools(ids: ToolId[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // Private mode or a full store. The strip just stays empty.
  }
}

export function useRecentTools(): { recent: ToolId[]; track: (id: ToolId) => void } {
  const [recent, setRecent] = useState<ToolId[]>([])

  useEffect(() => {
    setRecent(readRecentTools())
  }, [])

  const track = useCallback((id: ToolId) => {
    const next = [id, ...readRecentTools().filter((value) => value !== id)].slice(0, MAX_RECENT)
    writeRecentTools(next)
    setRecent(next)
  }, [])

  return { recent, track }
}
