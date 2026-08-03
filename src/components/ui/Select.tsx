import { Check, ChevronDown, ChevronUp } from 'lucide-react'
import { Select as SelectPrimitive } from 'radix-ui'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import {
  FIELD_BASE,
  FIELD_INVALID,
  FIELD_SIZES,
} from '@/components/ui/fieldStyles'
import type { FieldSize } from '@/components/ui/fieldStyles'
import {
  MENU_CONTENT_PADDING,
  MENU_ITEM_BASE,
  MENU_ITEM_INDICATOR,
  MENU_ITEM_INDICATOR_INSET,
  MENU_LABEL,
  MENU_SEPARATOR,
  POPOVER_MOTION,
  POPOVER_SURFACE,
} from '@/components/ui/overlayStyles'

const SCROLL_BUTTON_BASE =
  'flex cursor-default items-center justify-center py-1 text-foreground-subtle'

/**
 * Listbox with a custom-rendered popup.
 *
 * Radix keeps a hidden native `<select>` in sync, so forms and autofill behave
 * as they would with a plain control, while type-ahead, arrow-key movement, and
 * the `aria-activedescendant` bookkeeping come from the primitive.
 */

export const Select = SelectPrimitive.Root

export const SelectGroup = SelectPrimitive.Group

export const SelectValue = SelectPrimitive.Value

type SelectTriggerProps = ComponentPropsWithoutRef<
  typeof SelectPrimitive.Trigger
> & {
  size?: FieldSize
  isInvalid?: boolean
}

/**
 * Shares `FIELD_BASE` with `Input`, which is what keeps a select and a text
 * field the same height and weight when they sit side by side in a form.
 */
export const SelectTrigger = ({
  className,
  size = 'md',
  isInvalid = false,
  children,
  ...props
}: SelectTriggerProps) => {
  return (
    <SelectPrimitive.Trigger
      aria-invalid={isInvalid || undefined}
      className={cn(
        FIELD_BASE,
        FIELD_SIZES[size],
        'inline-flex cursor-pointer items-center justify-between gap-2 data-[placeholder]:text-foreground-subtle',
        isInvalid && FIELD_INVALID,
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDown
          size={ICON_SIZES.sm}
          aria-hidden="true"
          className="shrink-0 opacity-60"
        />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

type SelectContentProps = ComponentPropsWithoutRef<
  typeof SelectPrimitive.Content
>

/**
 * Defaults to `popper` positioning, which keeps the list anchored below the
 * trigger instead of overlaying it. The viewport is pinned to the trigger's
 * width so the popup does not jump wider than the control that opened it.
 */
export const SelectContent = ({
  className,
  position = 'popper',
  sideOffset = 6,
  children,
  ...props
}: SelectContentProps) => {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position={position}
        sideOffset={sideOffset}
        className={cn(
          POPOVER_SURFACE,
          POPOVER_MOTION,
          'max-h-[var(--radix-select-content-available-height)] min-w-[8rem]',
          className,
        )}
        {...props}
      >
        <SelectPrimitive.ScrollUpButton className={SCROLL_BUTTON_BASE}>
          <ChevronUp size={ICON_SIZES.sm} aria-hidden="true" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport
          className={cn(
            MENU_CONTENT_PADDING,
            position === 'popper' &&
              'w-full min-w-[var(--radix-select-trigger-width)]',
          )}
        >
          {children}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className={SCROLL_BUTTON_BASE}>
          <ChevronDown size={ICON_SIZES.sm} aria-hidden="true" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

export const SelectItem = ({
  className,
  children,
  ...props
}: ComponentPropsWithoutRef<typeof SelectPrimitive.Item>) => {
  return (
    <SelectPrimitive.Item
      className={cn(MENU_ITEM_BASE, MENU_ITEM_INDICATOR_INSET, className)}
      {...props}
    >
      <span className={MENU_ITEM_INDICATOR}>
        <SelectPrimitive.ItemIndicator>
          <Check size={ICON_SIZES.sm} aria-hidden="true" />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

export const SelectLabel = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof SelectPrimitive.Label>) => {
  return (
    <SelectPrimitive.Label className={cn(MENU_LABEL, className)} {...props} />
  )
}

export const SelectSeparator = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>) => {
  return (
    <SelectPrimitive.Separator
      className={cn(MENU_SEPARATOR, className)}
      {...props}
    />
  )
}
