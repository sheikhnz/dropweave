import { createContext } from 'react'
import type { ToastOptions } from '@/types/toast'

export type ToastContextValue = {
  /** Queues a toast and returns its id, so it can be dismissed programmatically. */
  toast: (options: ToastOptions) => string
  dismiss: (id: string) => void
  dismissAll: () => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
