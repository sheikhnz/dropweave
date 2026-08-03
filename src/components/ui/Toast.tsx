import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react'
import { Toast as ToastPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import { ICON_SIZES } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'
import { DEFAULT_TOAST_DURATION_MS } from '@/types/toast'
import type { ToastRecord, ToastTone } from '@/types/toast'

const DISMISS_LABEL = 'Dismiss notification'

/**
 * Tone reaches the user through an icon and its label, never through colour
 * alone. Only the icon is tinted; tinting the whole panel would turn a transient
 * notification into the loudest thing on screen.
 */
const TONE_ICONS: Record<ToastTone, LucideIcon | null> = {
  neutral: null,
  success: CircleCheck,
  warning: TriangleAlert,
  danger: CircleAlert,
  info: Info,
}

const toastIconVariants = cva('mt-px shrink-0', {
  variants: {
    tone: {
      neutral: 'text-foreground-subtle',
      success: 'text-success',
      warning: 'text-warning',
      danger: 'text-danger',
      info: 'text-info',
    },
  },
  defaultVariants: {
    tone: 'neutral',
  },
})

/**
 * The swipe classes track the pointer during a drag and then hand off to the
 * exit animation on release. Without the `data-[swipe=cancel]` reset, a
 * half-finished swipe leaves the toast stranded off-centre.
 */
const TOAST_ROOT =
  'group pointer-events-auto relative flex w-full items-start gap-2.5 rounded-md border border-border bg-surface-elevated p-3 pr-9 shadow-lg data-[state=open]:animate-toast-in data-[state=closed]:animate-toast-out data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform data-[swipe=cancel]:duration-fast data-[swipe=end]:animate-toast-out'

type ToastProps = {
  record: ToastRecord
  onOpenChange: (isOpen: boolean) => void
}

/**
 * One notification in the stack.
 *
 * Rendered by `ToastProvider` rather than mounted directly; reach for the
 * `useToast` hook instead of this component.
 *
 * `Infinity` is translated to Radix's sentinel for "never auto-close", which is
 * the right behaviour for a message reporting a failure the user has to act on.
 */
export const Toast = ({ record, onOpenChange }: ToastProps) => {
  const tone = record.tone ?? 'neutral'
  const ToneIcon = TONE_ICONS[tone]
  const durationMs = record.durationMs ?? DEFAULT_TOAST_DURATION_MS

  return (
    <ToastPrimitive.Root
      open={record.isOpen}
      onOpenChange={onOpenChange}
      duration={
        Number.isFinite(durationMs) ? durationMs : Number.POSITIVE_INFINITY
      }
      className={TOAST_ROOT}
    >
      {ToneIcon && (
        <ToneIcon
          size={ICON_SIZES.sm}
          aria-hidden="true"
          className={toastIconVariants({ tone })}
        />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <ToastPrimitive.Title className="text-small font-medium text-foreground">
          {record.title}
        </ToastPrimitive.Title>
        {record.description && (
          <ToastPrimitive.Description className="text-caption text-foreground-muted">
            {record.description}
          </ToastPrimitive.Description>
        )}
        {record.action && (
          <ToastPrimitive.Action
            altText={record.action.label}
            onClick={record.action.onClick}
            className="mt-1.5 w-fit cursor-pointer rounded-xs text-caption font-medium text-primary underline-offset-4 hover:underline focus-ring"
          >
            {record.action.label}
          </ToastPrimitive.Action>
        )}
      </div>
      <ToastPrimitive.Close
        aria-label={DISMISS_LABEL}
        className="absolute top-2 right-2 inline-flex size-6 cursor-pointer items-center justify-center rounded-sm text-foreground-subtle transition-colors duration-fast ease-standard hover:bg-surface-hover hover:text-foreground focus-ring"
      >
        <X size={ICON_SIZES.sm} aria-hidden="true" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  )
}

/**
 * Where the stack is rendered. Fixed to the bottom-right on desktop and full
 * width on small screens, and `pointer-events-none` so the empty area around the
 * toasts never swallows clicks meant for the page.
 */
export const ToastViewport = () => {
  return (
    <ToastPrimitive.Viewport className="pointer-events-none fixed right-0 bottom-0 z-toast flex max-h-screen w-full flex-col gap-2 p-4 outline-none sm:max-w-sm" />
  )
}
