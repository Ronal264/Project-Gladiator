import { useCallback, useState } from 'react'

/** Small state helper for one run of a tool: busy flag plus one error message. */
export function useJob() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const run = useCallback(async (task: () => Promise<void>) => {
    setBusy(true)
    setError(null)
    try {
      await task()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }, [])

  return { busy, error, setError, run }
}
