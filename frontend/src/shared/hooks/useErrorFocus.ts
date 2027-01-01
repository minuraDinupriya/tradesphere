import { useEffect, useRef } from 'react'

/** Moves keyboard focus to the form error alert whenever a new error message appears. */
export function useErrorFocus(error: string | null | undefined) {
  const errorRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (error) errorRef.current?.focus()
  }, [error])
  return errorRef
}
