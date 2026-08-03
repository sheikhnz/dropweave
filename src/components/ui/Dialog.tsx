import { X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import { OVERLAY_BACKDROP } from '@/components/ui/overlayStyles'

const CLOSE_LABEL = 'Close dialog'

/**
 * Centred with Tailwind's `translate` utilities. The entrance animation only
 * touches `opacity` and `scale`, so it never stomps the centring translate the
 * way a `transform`-based keyframe would under Tailwind v4.
 */
const dialogContentVariants = cva(
  'fixed top-1/2 left-1/2 z-dialog flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col rounded-lg border border-border bg-surface-elevated shadow-lg focus:outline-none data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out',
  {
    variants: {
      size: {
        sm: 'max-w-sm',
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-2xl',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

export const Dialog = DialogPrimitive.Root

export const DialogTrigger = DialogPrimitive.Trigger

export const DialogClose = DialogPrimitive.Close

type DialogContentProps = ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> &
  VariantProps<typeof dialogContentVariants> & {
    /** Hides the corner dismiss button for flows that must be resolved by an explicit choice. */
    hideCloseButton?: boolean
  }

/**
 * Modal panel, portalled to the document body.
 *
 * Radix handles the focus trap, the initial focus move, restoring focus to the
 * trigger on close, `aria-modal`, and dismissal on Escape or outside click.
 * Every content element must contain a `DialogTitle`; Radix warns at runtime
 * without one, because the dialog would otherwise reach assistive technology
 * unnamed. Use `VisuallyHidden` if the design has no visible title.
 */
export const DialogContent = ({
  className,
  size,
  hideCloseButton = false,
  children,
  ...props
}: DialogContentProps) => {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={OVERLAY_BACKDROP} />
      <DialogPrimitive.Content
        className={cn(dialogContentVariants({ size }), className)}
        {...props}
      >
        {children}
        {!hideCloseButton && (
          <DialogPrimitive.Close
            aria-label={CLOSE_LABEL}
            className="absolute top-3 right-3 inline-flex size-7 cursor-pointer items-center justify-center rounded-sm text-foreground-subtle transition-colors duration-fast ease-standard hover:bg-surface-hover hover:text-foreground focus-ring"
          >
            <X size={ICON_SIZES.sm} aria-hidden="true" />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

/** Right padding leaves the close button its own space so long titles never run under it. */
export const DialogHeader = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn('flex flex-col gap-1.5 p-5 pr-12', className)}
      {...props}
    />
  )
}

export const DialogTitle = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Title>) => {
  return (
    <DialogPrimitive.Title
      className={cn('text-title text-foreground', className)}
      {...props}
    />
  )
}

export const DialogDescription = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogPrimitive.Description>) => {
  return (
    <DialogPrimitive.Description
      className={cn('text-small text-foreground-muted', className)}
      {...props}
    />
  )
}

/** Scrolls on overflow so the header and footer stay pinned on short viewports. */
export const DialogBody = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn('min-h-0 flex-1 overflow-y-auto px-5 pb-5', className)}
      {...props}
    />
  )
}

export const DialogFooter = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn(
        'flex flex-col-reverse gap-2 border-t border-border px-5 py-4 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  )
}
