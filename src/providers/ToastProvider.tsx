import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { Toast as ToastPrimitive } from 'radix-ui'
import { Toast, ToastViewport } from '@/components/ui/Toast'
import { ToastContext } from '@/providers/toastContext'
import type { ToastContextValue } from '@/providers/toastContext'
import { MAX_VISIBLE_TOASTS, TOAST_REMOVE_DELAY_MS } from '@/types/toast'
import type { ToastOptions, ToastRecord } from '@/types/toast'

let toastCounter = 0

const createToastId = (): string => {
  toastCounter += 1
  return `toast-${toastCounter}`
}

type ToastProviderProps = {
  children: ReactNode
  /** Which way a toast can be flicked away. Matches the corner the viewport sits in. */
  swipeDirection?: 'right' | 'left' | 'up' | 'down'
}

/**
 * Owns the toast queue and renders the stack.
 *
 * Dismissal is two-phase. Closing marks the record `isOpen: false` so Radix can
 * play the exit animation, and only then is it unmounted. Removing it
 * immediately would make it disappear instantly.
 *
 * Pending removal timers are tracked in a ref and cleared on unmount, since a
 * timer firing after the provider is gone would try to set state on nothing.
 */
export const ToastProvider = ({
  children,
  swipeDirection = 'right',
}: ToastProviderProps) => {
  const [toasts, setToasts] = useState<ToastRecord[]>([])
  const removalTimers = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const timers = removalTimers.current
    return () => {
      timers.forEach((timer) => clearTimeout(timer))
      timers.clear()
    }
  }, [])

  const scheduleRemoval = useCallback((id: string) => {
    if (removalTimers.current.has(id)) return

    const timer = setTimeout(() => {
      removalTimers.current.delete(id)
      setToasts((current) => current.filter((item) => item.id !== id))
    }, TOAST_REMOVE_DELAY_MS)

    removalTimers.current.set(id, timer)
  }, [])

  const dismiss = useCallback(
    (id: string) => {
      setToasts((current) =>
        current.map((item) =>
          item.id === id ? { ...item, isOpen: false } : item,
        ),
      )
      scheduleRemoval(id)
    },
    [scheduleRemoval],
  )

  const dismissAll = useCallback(() => {
    setToasts((current) => {
      current.forEach((item) => scheduleRemoval(item.id))
      return current.map((item) => ({ ...item, isOpen: false }))
    })
  }, [scheduleRemoval])

  const toast = useCallback((options: ToastOptions): string => {
    const id = createToastId()

    setToasts((current) => {
      const next = [...current, { ...options, id, isOpen: true }]
      /* Evict from the front so the newest, most relevant toasts survive. */
      return next.slice(-MAX_VISIBLE_TOASTS)
    })

    return id
  }, [])

  const value = useMemo<ToastContextValue>(
    () => ({ toast, dismiss, dismissAll }),
    [toast, dismiss, dismissAll],
  )

  return (
    <ToastPrimitive.Provider swipeDirection={swipeDirection}>
      <ToastContext value={value}>{children}</ToastContext>
      {toasts.map((record) => (
        <Toast
          key={record.id}
          record={record}
          onOpenChange={(isOpen) => {
            if (!isOpen) dismiss(record.id)
          }}
        />
      ))}
      <ToastViewport />
    </ToastPrimitive.Provider>
  )
}
