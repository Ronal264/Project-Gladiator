import { useCallback, useEffect, useState } from 'react'
import { mapUser, supabase, supabaseConfigured, type AppUser } from '../lib/supabase'

function friendlyAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('provider is not enabled') || lower.includes('unsupported provider')) {
    return 'Google sign-in is not ready yet. Please try again later.'
  }
  if (lower.includes('cancelled') || lower.includes('canceled') || lower.includes('closed')) {
    return 'Google sign-in was cancelled.'
  }
  return 'Could not sign in with Google. Please try again.'
}

export function useAuth() {
  const [user, setUser] = useState<AppUser | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(supabaseConfigured)

  useEffect(() => {
    if (!supabase) return
    let active = true

    // Read an error that Google sent back in the URL hash, then clean it.
    if (window.location.hash.includes('error_description=')) {
      setError('Google sign-in was cancelled.')
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        setUser(mapUser(data.session?.user ?? null))
        setLoading(false)
        if (window.location.hash.includes('access_token=')) {
          window.history.replaceState(null, '', window.location.pathname + window.location.search)
        }
      })
      .catch(() => {
        if (active) setLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(mapUser(session?.user ?? null))
      setLoading(false)
    })

    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const signIn = useCallback(async () => {
    if (!supabase) {
      setError('Google sign-in is not ready yet. Please try again later.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}`
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: { prompt: 'select_account' },
        },
      })
      if (authError) {
        setError(friendlyAuthError(authError.message))
        setBusy(false)
      }
    } catch (caught) {
      setError(
        friendlyAuthError(caught instanceof Error ? caught.message : 'Google sign-in failed.'),
      )
      setBusy(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    if (!supabase) return
    setBusy(true)
    setError(null)
    try {
      await supabase.auth.signOut()
      setUser(null)
    } catch {
      setError('Could not sign out. Please try again.')
    } finally {
      setBusy(false)
    }
  }, [])

  const clearError = useCallback(() => setError(null), [])

  return {
    user,
    busy,
    loading,
    error,
    signIn,
    signOut,
    clearError,
    configured: supabaseConfigured,
  }
}
