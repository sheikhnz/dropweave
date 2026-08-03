import { X } from 'lucide-react'
import { Dialog as DialogPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import { OVERLAY_BACKDROP } from '@/components/ui/overlayStyles'

const CLOSE_LABEL = 'Close panel'

/**
 * A drawer is a dialog anchored to an edge, so it is built on Radix's Dialog
 * rather than on a dedicated library. That inherits the focus trap, Escape
 * handling, and scroll locking, and keeps the dependency list to one behaviour
 * package.
 *
 * Only the edge and the slide direction differ per side; everything else is
 * shared, which is what the compound variants below encode.
 */
const drawerContentVariants = cva(
  'fixed z-dialog flex flex-col border-border bg-surface-elevated shadow-lg focus:outline-none',
  {
    variants: {
      side: {
        right: 'inset-y-0 right-0 h-full w-full max-w-sm border-l',
        left: 'inset-y-0 left-0 h-full w-full max-w-sm border-r',
        top: 'inset-x-0 top-0 max-h-[80dvh] w-full border-b',
        bottom: 'inset-x-0 bottom-0 max-h-[80dvh] w-full border-t',
      },
    },
    compoundVariants: [
      {
        side: 'right',
        class:
          'data-[state=open]:animate-slide-in-right data-[state=closed]:animate-slide-out-right',
      },
      {
        side: 'left',
        class:
          'data-[state=open]:animate-slide-in-left data-[state=closed]:animate-slide-out-left',
      },
      {
        side: 'top',
        class:
          'data-[state=open]:animate-slide-in-top data-[state=closed]:animate-slide-out-top',
      },
      {
        side: 'bottom',
        class:
          'data-[state=open]:animate-slide-in-bottom data-[state=closed]:animate-slide-out-bottom',
      },
    ],
    defaultVariants: {
      side: 'right',
    },
  },
)

export const Drawer = DialogPrimitive.Root

export const DrawerTrigger = DialogPrimitive.Trigger

export const DrawerClose = DialogPrimitive.Close

type DrawerContentProps = ComponentPropsWithoutRef<
  typeof DialogPrimitive.Content
> &
  VariantProps<typeof drawerContentVariants> & {
    hideCloseButton?: boolean
  }

/**
 * Edge-anchored modal panel.
 *
 * Needs a `DrawerTitle` for the same reason a dialog does: it is announced as a
 * modal, and an unnamed modal leaves screen reader users with no idea what
 * just took over the page.
 */
export const DrawerContent = ({
  className,
  side,
  hideCloseButton = false,
  children,
  ...props
}: DrawerContentProps) => {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className={OVERLAY_BACKDROP} />
      <DialogPrimitive.Content
        className={cn(drawerContentVariants({ side }), className)}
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

export const DrawerHeader = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn(
        'flex flex-col gap-1.5 border-b border-border p-5 pr-12',
        className,
      )}
      {...props}
    />
  )
}

export const DrawerTitle = ({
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

export const DrawerDescription = ({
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

export const DrawerBody = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn('min-h-0 flex-1 overflow-y-auto p-5', className)}
      {...props}
    />
  )
}

export const DrawerFooter = ({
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
