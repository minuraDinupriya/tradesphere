import { act, renderHook } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../api/http'
import { useIdempotentSubmit } from './useIdempotentSubmit'

describe('useIdempotentSubmit', () => {
  it('rotates requestId after a successful submission so consecutive actions stay distinct', async () => {
    const send = vi.fn().mockResolvedValue({ ok: true })
    const { result } = renderHook(() => useIdempotentSubmit<{ requestId: string }>())

    for (let i = 0; i < 2; i++) {
      await act(async () => {
        await result.current.submit({
          buildPayload: requestId => ({ requestId }),
          send,
          onSuccess: vi.fn(),
          onRefreshAuth: vi.fn(),
          uncertainMessage: 'uncertain',
          retryFailureMessage: detail => detail,
        })
      })
    }

    expect(send).toHaveBeenCalledTimes(2)
    expect(send.mock.calls[0][0].requestId).not.toBe(send.mock.calls[1][0].requestId)
  })

  it('keeps the original payload locked across a later 403 after an uncertain failure', async () => {
    const send = vi.fn()
      .mockRejectedValueOnce(new Error('Connection dropped'))
      .mockRejectedValueOnce(new ApiError({ status: 403, title: 'Forbidden', detail: 'CSRF expired' }))
      .mockResolvedValueOnce({ ok: true })
    const { result } = renderHook(() => useIdempotentSubmit<{ requestId: string; value: number }>())

    const options = {
      buildPayload: (requestId: string) => ({ requestId, value: 10 }),
      send,
      onSuccess: vi.fn(),
      onRefreshAuth: vi.fn(),
      uncertainMessage: 'uncertain',
      retryFailureMessage: (detail: string) => `retry: ${detail}`,
      rotateRequestIdOnClientError: true,
    }

    await act(async () => { await result.current.submit(options) })
    expect(result.current.error).toBe('uncertain')
    expect(result.current.submitted).not.toBeNull()

    await act(async () => { await result.current.submit(options) })
    expect(result.current.error).toBe('retry: CSRF expired')
    expect(result.current.submitted).not.toBeNull()

    await act(async () => { await result.current.submit(options) })
    expect(result.current.submitted).toBeNull()
    expect(send.mock.calls[1][0]).toEqual(send.mock.calls[0][0])
    expect(send.mock.calls[2][0]).toEqual(send.mock.calls[0][0])
  })

  it('unlocks and rotates requestId on a first-attempt 4xx client error when requested', async () => {
    const send = vi.fn()
      .mockRejectedValueOnce(new ApiError({ status: 400, title: 'Bad Request', detail: 'Invalid', errors: { value: 'Too low' } }))
      .mockResolvedValueOnce({ ok: true })
    const { result } = renderHook(() => useIdempotentSubmit<{ requestId: string }>())

    const options = {
      buildPayload: (requestId: string) => ({ requestId }),
      send,
      onSuccess: vi.fn(),
      onRefreshAuth: vi.fn(),
      uncertainMessage: 'uncertain',
      retryFailureMessage: (detail: string) => detail,
      rotateRequestIdOnClientError: true,
    }

    await act(async () => { await result.current.submit(options) })
    expect(result.current.submitted).toBeNull()
    expect(result.current.errors).toEqual({ value: 'Too low' })

    await act(async () => { await result.current.submit(options) })
    expect(send.mock.calls[1][0].requestId).not.toBe(send.mock.calls[0][0].requestId)
  })
})
