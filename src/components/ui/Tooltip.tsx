import { Tooltip as TooltipPrimitive } from 'radix-ui'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { POPOVER_MOTION } from '@/components/ui/overlayStyles'

const DEFAULT_DELAY_DURATION = 250

type TooltipProviderProps = ComponentPropsWithoutRef<
  typeof TooltipPrimitive.Provider
>

/**
 * Optional app-level wrapper. Mounting one near the root lets tooltips share a
 * skip-delay window, so sweeping across a toolbar shows each one instantly
 * instead of re-waiting the full delay at every icon.
 */
export const TooltipProvider = ({
  delayDuration = DEFAULT_DELAY_DURATION,
  ...props
}: TooltipProviderProps) => {
  return <TooltipPrimitive.Provider delayDuration={delayDuration} {...props} />
}

type TooltipProps = {
  content: ReactNode
  children: ReactNode
  side?: ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>['side']
  align?: ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>['align']
  sideOffset?: number
  delayDuration?: number
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

/**
 * Short label revealed on hover or focus.
 *
 * Exposed as a single component rather than the usual Root/Trigger/Content trio,
 * because a tooltip is always the same three nested pieces and the compound form
 * only adds ceremony.
 *
 * Its own `Provider` is included so it works standalone; nesting inside an outer
 * `TooltipProvider` is harmless and the outer skip-delay still applies.
 *
 * Tooltips are supplementary by definition. They vanish on touch devices and
 * cannot be selected, so never put information here that is not available
 * elsewhere, and always give icon-only controls a real `aria-label` too.
 */
export const Tooltip = ({
  content,
  children,
  side = 'top',
  align = 'center',
  sideOffset = 6,
  delayDuration = DEFAULT_DELAY_DURATION,
  open,
  defaultOpen,
  onOpenChange,
}: TooltipProps) => {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
      >
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            align={align}
            sideOffset={sideOffset}
            className={cn(
              POPOVER_MOTION,
              'z-tooltip max-w-64 rounded-sm border border-border bg-surface-elevated px-2 py-1 text-caption text-foreground shadow-md',
            )}
          >
            {content}
            <TooltipPrimitive.Arrow className="fill-surface-elevated" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
