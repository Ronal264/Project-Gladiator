import { getTool, type ToolId } from '../config/site'
import { supabase, type AppUser } from './supabase'

const FAVORITES_KEY = 'pdfgrid.favorites.v1'
const RECENT_KEY = 'pdfgrid.recent.v1'
export const MAX_RECENT = 4

function sanitize(values: unknown, limit?: number): ToolId[] {
  if (!Array.isArray(values)) return []
  const ids = values
    .filter((value): value is string => typeof value === 'string')
    .map((value) => getTool(value)?.id)
    .filter((value): value is ToolId => Boolean(value))
  const unique = Array.from(new Set(ids))
  return typeof limit === 'number' ? unique.slice(0, limit) : unique
}

function readIds(key: string, limit?: number): ToolId[] {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return []
    return sanitize(JSON.parse(raw), limit)
  } catch {
    return []
  }
}

function writeIds(key: string, ids: ToolId[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(ids))
  } catch {
    // Private mode or a full store. The list just stays in memory.
  }
}

export function readFavoriteTools(): ToolId[] {
  return readIds(FAVORITES_KEY)
}

export function readRecentTools(): ToolId[] {
  return readIds(RECENT_KEY, MAX_RECENT)
}

export function writeFavoriteTools(ids: ToolId[]): void {
  writeIds(FAVORITES_KEY, sanitize(ids))
}

export function writeRecentTools(ids: ToolId[]): void {
  writeIds(RECENT_KEY, sanitize(ids, MAX_RECENT))
}

export type RemoteData = {
  favorites: ToolId[]
  recent: ToolId[]
}

export async function loadUserData(user: AppUser): Promise<RemoteData | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('user_data')
    .select('favorites, recent')
    .eq('user_id', user.id)
    .maybeSingle()
  if (error) throw error
  if (!data) return null
  return {
    favorites: sanitize(data.favorites),
    recent: sanitize(data.recent, MAX_RECENT),
  }
}

export async function saveUserData(
  user: AppUser,
  favorites: ToolId[],
  recent: ToolId[],
): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from('user_data').upsert(
    {
      user_id: user.id,
      email: user.email,
      full_name: user.name,
      avatar_url: user.photoURL,
      favorites: sanitize(favorites),
      recent: sanitize(recent, MAX_RECENT),
    },
    { onConflict: 'user_id' },
  )
  if (error) throw error
}
