import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '../lib/api'

export function useResource<T>(loader: (signal: AbortSignal) => Promise<T>) {
  const [revision, setRevision] = useState(0)
  const [state, setState] = useState<{
    data?: T
    loading: boolean
    error: string
  }>({ loading: true, error: '' })
  useEffect(() => {
    const controller = new AbortController()
    async function load() {
      setState((current) => ({ ...current, loading: true, error: '' }))
      try {
        const data = await loader(controller.signal)
        if (!controller.signal.aborted)
          setState({ data, loading: false, error: '' })
      }
      catch (error) {
        if (!controller.signal.aborted)
          setState((current) => ({ ...current, loading: false, error: errorMessage(error) }))
      }
    }
    void load()
    return () => controller.abort()
  }, [loader, revision])
  const refresh = useCallback(() => setRevision((value) => value + 1), [])
  return { ...state, refresh }
}
