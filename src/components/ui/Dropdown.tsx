import { Check, ChevronRight } from 'lucide-react'
import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui'
import type { ComponentPropsWithoutRef, HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import {
  MENU_CONTENT_PADDING,
  MENU_ITEM_BASE,
  MENU_ITEM_INDICATOR,
  MENU_ITEM_INDICATOR_INSET,
  MENU_LABEL,
  MENU_SCROLL_BOUNDS,
  MENU_SEPARATOR,
  POPOVER_MOTION,
  POPOVER_SURFACE,
} from '@/components/ui/overlayStyles'

/**
 * Menu of actions launched from a trigger.
 *
 * Radix supplies the roving tabindex, type-ahead, Escape and outside-click
 * dismissal, `aria-expanded` on the trigger, and collision-aware placement.
 * Everything below is presentation on top of that.
 */

export const Dropdown = DropdownMenuPrimitive.Root

export const DropdownTrigger = DropdownMenuPrimitive.Trigger

export const DropdownGroup = DropdownMenuPrimitive.Group

export const DropdownRadioGroup = DropdownMenuPrimitive.RadioGroup

export const DropdownSub = DropdownMenuPrimitive.Sub

type DropdownContentProps = ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.Content
>

export const DropdownContent = ({
  className,
  sideOffset = 6,
  ...props
}: DropdownContentProps) => {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          POPOVER_SURFACE,
          POPOVER_MOTION,
          MENU_SCROLL_BOUNDS,
          MENU_CONTENT_PADDING,
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

type DropdownItemProps = ComponentPropsWithoutRef<
  typeof DropdownMenuPrimitive.Item
> & {
  /** Aligns the label with neighbouring checkbox or radio items in a mixed menu. */
  inset?: boolean
  isDanger?: boolean
}

export const DropdownItem = ({
  className,
  inset = false,
  isDanger = false,
  ...props
}: DropdownItemProps) => {
  return (
    <DropdownMenuPrimitive.Item
      className={cn(
        MENU_ITEM_BASE,
        inset && MENU_ITEM_INDICATOR_INSET,
        isDanger &&
          'text-danger data-highlighted:bg-danger-subtle data-highlighted:text-danger-subtle-foreground',
        className,
      )}
      {...props}
    />
  )
}

export const DropdownCheckboxItem = ({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>) => {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      className={cn(MENU_ITEM_BASE, MENU_ITEM_INDICATOR_INSET, className)}
      {...props}
    >
      <span className={MENU_ITEM_INDICATOR}>
        <DropdownMenuPrimitive.ItemIndicator>
          <Check size={ICON_SIZES.sm} aria-hidden="true" />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

export const DropdownRadioItem = ({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>) => {
  return (
    <DropdownMenuPrimitive.RadioItem
      className={cn(MENU_ITEM_BASE, MENU_ITEM_INDICATOR_INSET, className)}
      {...props}
    >
      <span className={MENU_ITEM_INDICATOR}>
        {/* A filled span rather than a Lucide glyph: the smallest icon on the scale is 16px,
            which is far too large for a radio dot, and shrinking one would break the scale. */}
        <DropdownMenuPrimitive.ItemIndicator>
          <span
            aria-hidden="true"
            className="block size-1.5 rounded-full bg-current"
          />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

export const DropdownLabel = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label>) => {
  return (
    <DropdownMenuPrimitive.Label
      className={cn(MENU_LABEL, className)}
      {...props}
    />
  )
}

export const DropdownSeparator = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>) => {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn(MENU_SEPARATOR, className)}
      {...props}
    />
  )
}

/**
 * Keyboard hint pushed to the trailing edge. Hidden from assistive technology,
 * which announces the shortcut from the item's own accessible name if it has one.
 */
export const DropdownShortcut = ({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'ml-auto pl-4 font-mono text-caption text-foreground-subtle',
        className,
      )}
      {...props}
    />
  )
}

export const DropdownSubTrigger = ({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger>) => {
  return (
    <DropdownMenuPrimitive.SubTrigger
      className={cn(
        MENU_ITEM_BASE,
        'data-[state=open]:bg-surface-hover',
        className,
      )}
      {...props}
    >
      {children}
      <ChevronRight
        size={ICON_SIZES.sm}
        aria-hidden="true"
        className="ml-auto"
      />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

export const DropdownSubContent = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>) => {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.SubContent
        className={cn(
          POPOVER_SURFACE,
          POPOVER_MOTION,
          MENU_SCROLL_BOUNDS,
          MENU_CONTENT_PADDING,
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}
