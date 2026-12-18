import { useCallback, useEffect, useRef, useState } from 'react'
import type { ToolId } from '../config/site'
import type { AppUser } from '../lib/supabase'
import {
  loadUserData,
  MAX_RECENT,
  readFavoriteTools,
  readRecentTools,
  saveUserData,
  writeFavoriteTools,
  writeRecentTools,
} from '../lib/userData'

function unique<T>(items: T[]): T[] {
  return Array.from(new Set(items))
}

/**
 * Favorites and recent tools. They work in this browser without sign-in.
 * When a user signs in, they are saved to the account and shared across devices.
 */
export function useAccountData(user: AppUser | null) {
  const [favorites, setFavorites] = useState<ToolId[]>([])
  const [recent, setRecent] = useState<ToolId[]>([])
  const favoritesRef = useRef<ToolId[]>([])
  const recentRef = useRef<ToolId[]>([])
  const userRef = useRef<AppUser | null>(user)

  useEffect(() => {
    userRef.current = user
  }, [user])

  useEffect(() => {
    setFavorites(readFavoriteTools())
    setRecent(readRecentTools())
  }, [])

  const persist = useCallback((nextFavorites: ToolId[], nextRecent: ToolId[]) => {
    writeFavoriteTools(nextFavorites)
    writeRecentTools(nextRecent)
    const current = userRef.current
    if (current) {
      void saveUserData(current, nextFavorites, nextRecent).catch(() => {
        // Keep the local copy when the network is down.
      })
    }
  }, [])

  // On sign-in: load the account copy. First sign-in uploads this browser's list.
  useEffect(() => {
    if (!user) {
      userRef.current = null
      return
    }
    userRef.current = user
    let active = true

    void (async () => {
      const localFavorites = readFavoriteTools()
      const localRecent = readRecentTools()
      setFavorites(localFavorites)
      setRecent(localRecent)

      try {
        const remote = await loadUserData(user)
        if (!active) return
        if (remote) {
          const nextFavorites = remote.favorites
          const nextRecent = remote.recent.length
            ? remote.recent
            : localRecent.slice(0, MAX_RECENT)
          setFavorites(nextFavorites)
          setRecent(nextRecent)
          persist(nextFavorites, nextRecent)
        } else {
          persist(localFavorites, localRecent)
        }
      } catch {
        // Stay on the local copy if loading fails.
      }
    })()

    return () => {
      active = false
    }
  }, [user, persist])

  useEffect(() => {
    favoritesRef.current = favorites
    recentRef.current = recent
  }, [favorites, recent])

  const toggleFavorite = useCallback(
    (id: ToolId) => {
      const current = favoritesRef.current
      const next = current.includes(id)
        ? current.filter((value) => value !== id)
        : [id, ...current]
      favoritesRef.current = next
      setFavorites(next)
      persist(next, recentRef.current)
    },
    [persist],
  )

  const track = useCallback(
    (id: ToolId) => {
      const next = [id, ...readRecentTools().filter((value) => value !== id)].slice(0, MAX_RECENT)
      recentRef.current = next
      setRecent(next)
      persist(favoritesRef.current, next)
    },
    [persist],
  )

  return {
    favorites: unique(favorites),
    recent: unique(recent),
    toggleFavorite,
    track,
  }
}
