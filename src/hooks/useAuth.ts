import { useCallback, useEffect, useState } from 'react'
import { firebaseConfigured, observeAuth, signInWithGoogle, signOutUser, type AppUser } from '../lib/firebase'

export function useAuth() {
  const [user, setUser] = useState<AppUser | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => observeAuth(setUser), [])

  const signIn = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      setUser(await signInWithGoogle())
    } catch (signInError) {
      const message = signInError instanceof Error ? signInError.message : 'Sign-in failed.'
      setError(message.replace('Firebase: ', ''))
    } finally {
      setBusy(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    setBusy(true)
    setError(null)
    try {
      await signOutUser()
      setUser(null)
    } catch {
      setError('Could not sign out.')
    } finally {
      setBusy(false)
    }
  }, [])

  return { user, busy, error, signIn, signOut, configured: firebaseConfigured }
}
