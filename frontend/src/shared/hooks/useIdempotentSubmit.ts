import { useState } from 'react'
import { ApiError, errorMessage } from '../api/http'

interface SubmitOptions<TPayload, TResponse> {
  buildPayload: (requestId: string) => TPayload
  send: (payload: TPayload) => Promise<TResponse>
  onSuccess: (response: TResponse, payload: TPayload) => void
  onRefreshAuth: () => Promise<void>
  uncertainMessage: string
  retryFailureMessage: (detail: string) => string
  onFirstClientError?: (failure: ApiError) => string | undefined
  beforeSend?: () => void
  rotateRequestIdOnClientError?: boolean
}

/**
 * Manages request-ID-backed submission so an uncertain network/5xx failure locks
 * the original payload and never discards it even if a later retry is rejected.
 */
export function useIdempotentSubmit<TPayload>() {
  const [requestId, setRequestId] = useState(() => crypto.randomUUID())
  const [submitted, setSubmitted] = useState<TPayload | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  async function submit<TResponse>(options: SubmitOptions<TPayload, TResponse>) {
    if (pending) return
    const wasRetry = submitted !== null
    const payload = submitted ?? options.buildPayload(requestId)
    setSubmitted(payload)
    setPending(true)
    setError('')
    setErrors({})
    options.beforeSend?.()
    try {
      const response = await options.send(payload)
      setSubmitted(null)
      setRequestId(crypto.randomUUID())
      options.onSuccess(response, payload)
    } catch (failure) {
      if (failure instanceof ApiError && failure.problem.status === 401) {
        await options.onRefreshAuth()
        return
      }
      if (wasRetry) {
        setError(options.retryFailureMessage(errorMessage(failure)))
      } else if (failure instanceof ApiError && failure.problem.status < 500) {
        setSubmitted(null)
        if (options.rotateRequestIdOnClientError) setRequestId(crypto.randomUUID())
        setErrors(failure.problem.errors ?? {})
        setError(options.onFirstClientError?.(failure) ?? errorMessage(failure))
      } else {
        setError(options.uncertainMessage)
      }
    } finally {
      setPending(false)
    }
  }

  return {
    submitted,
    pending,
    error,
    errors,
    setError,
    setErrors,
    submit,
  }
}
