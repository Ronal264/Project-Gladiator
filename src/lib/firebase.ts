/**
 * Firebase Auth with a safe demo fallback.
 *
 * If the VITE_FIREBASE_* keys are missing the app stays fully usable:
 * "Sign in with Google" returns a local demo user instead of crashing.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
}

export const firebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.authDomain && firebaseConfig.projectId && firebaseConfig.appId,
)

export type AppUser = {
  uid: string
  name: string
  email: string | null
  photoURL: string | null
  demo: boolean
}

const DEMO_KEY = 'pdfgrid:demo-user'
const DEMO_USER: AppUser = {
  uid: 'demo-user',
  name: 'Demo User',
  email: 'demo@pdfgrid.app',
  photoURL: null,
  demo: true,
}

function readDemoUser(): AppUser | null {
  try {
    return window.localStorage.getItem(DEMO_KEY) === '1' ? DEMO_USER : null
  } catch {
    return null
  }
}

function writeDemoUser(active: boolean): void {
  try {
    if (active) window.localStorage.setItem(DEMO_KEY, '1')
    else window.localStorage.removeItem(DEMO_KEY)
  } catch {
    // Storage can be blocked; ignore.
  }
}

export async function signInWithGoogle(): Promise<AppUser> {
  if (!firebaseConfigured) {
    await new Promise((resolve) => window.setTimeout(resolve, 400))
    writeDemoUser(true)
    return DEMO_USER
  }

  const { initializeApp, getApps, getApp } = await import('firebase/app')
  const { getAuth, GoogleAuthProvider, signInWithPopup } = await import('firebase/auth')
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
  const auth = getAuth(app)
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  const result = await signInWithPopup(auth, provider)

  return {
    uid: result.user.uid,
    name: result.user.displayName ?? 'Google user',
    email: result.user.email,
    photoURL: result.user.photoURL,
    demo: false,
  }
}

export async function signOutUser(): Promise<void> {
  if (!firebaseConfigured) {
    writeDemoUser(false)
    return
  }
  const { initializeApp, getApps, getApp } = await import('firebase/app')
  const { getAuth, signOut } = await import('firebase/auth')
  const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
  await signOut(getAuth(app))
}

/** Listen for auth changes. Returns an unsubscribe function. */
export function observeAuth(onChange: (user: AppUser | null) => void): () => void {
  if (!firebaseConfigured) {
    onChange(readDemoUser())
    return () => undefined
  }

  let active = true
  let unsubscribe: (() => void) | undefined

  void (async () => {
    try {
      const { initializeApp, getApps, getApp } = await import('firebase/app')
      const { getAuth, onAuthStateChanged } = await import('firebase/auth')
      const app = getApps().length ? getApp() : initializeApp(firebaseConfig)
      if (!active) return
      unsubscribe = onAuthStateChanged(getAuth(app), (user) => {
        onChange(
          user
            ? {
                uid: user.uid,
                name: user.displayName ?? 'Google user',
                email: user.email,
                photoURL: user.photoURL,
                demo: false,
              }
            : null,
        )
      })
    } catch (error) {
      console.warn('Firebase auth failed to start, continuing without sign-in.', error)
      onChange(null)
    }
  })()

  return () => {
    active = false
    unsubscribe?.()
  }
}
