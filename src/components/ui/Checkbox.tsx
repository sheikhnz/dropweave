import { Check, Minus } from 'lucide-react'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'

type CheckboxProps = ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>

/**
 * Binary or tri-state toggle for a single option.
 *
 * Radix renders a real `<button role="checkbox">` and mirrors the state into a
 * hidden native input, so it participates in form submission and keyboard
 * interaction without any extra wiring here.
 *
 * The box is 16px, matching the smallest icon size, so a checkbox in a list
 * lines up with icons in neighbouring rows. Pair it with a `<label htmlFor>`;
 * the control has no text of its own.
 */
export const Checkbox = ({ className, ...props }: CheckboxProps) => {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        'peer inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-xs border border-input bg-background text-primary-foreground transition-colors duration-fast ease-standard focus-ring',
        'hover:border-primary',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
        'data-[state=indeterminate]:border-primary data-[state=indeterminate]:bg-primary',
        'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface disabled:opacity-60',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex items-center justify-center text-current">
        {props.checked === 'indeterminate' ? (
          <Minus size={ICON_SIZES.sm} strokeWidth={3} aria-hidden="true" />
        ) : (
          <Check size={ICON_SIZES.sm} strokeWidth={3} aria-hidden="true" />
        )}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
