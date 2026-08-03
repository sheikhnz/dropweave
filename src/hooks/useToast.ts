import { useContext } from 'react'
import { ToastContext } from '@/providers/toastContext'
import type { ToastContextValue } from '@/providers/toastContext'

const TOAST_PROVIDER_MISSING_MESSAGE =
  'useToast must be called from inside a <ToastProvider>. Wrap the app root in src/main.tsx.'

/**
 * Imperative access to the toast queue.
 *
 * `toast()` returns the new toast's id so a long-running notification can be
 * dismissed later, which is how a "Transferring..." message gets replaced the
 * moment the transfer finishes.
 */
export const useToast = (): ToastContextValue => {
  const context = useContext(ToastContext)

  if (context === null) {
    throw new Error(TOAST_PROVIDER_MISSING_MESSAGE)
  }

  return context
}
