import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

type RadioGroupProps = ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>

/**
 * Set of mutually exclusive options.
 *
 * Radix gives the group `role="radiogroup"` and moves selection with the arrow
 * keys, treating the whole group as one tab stop. That is the behaviour native
 * radios have and the reason not to rebuild this from buttons.
 *
 * Always wrap the group in a `<fieldset>` with a `<legend>`, or give it an
 * `aria-label`. Without one, the options are announced with no idea what
 * question they answer.
 */
export const RadioGroup = ({ className, ...props }: RadioGroupProps) => {
  return (
    <RadioGroupPrimitive.Root
      className={cn('grid gap-2', className)}
      {...props}
    />
  )
}

type RadioGroupItemProps = ComponentPropsWithoutRef<
  typeof RadioGroupPrimitive.Item
>

/**
 * The selected dot is a filled pseudo-element rather than an icon: the smallest
 * size on the icon scale is 16px, which would overflow the 16px control.
 */
export const RadioGroupItem = ({
  className,
  ...props
}: RadioGroupItemProps) => {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        'inline-flex size-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-input bg-background transition-colors duration-fast ease-standard focus-ring',
        'hover:border-primary',
        'data-[state=checked]:border-primary data-[state=checked]:bg-primary',
        'disabled:cursor-not-allowed disabled:border-border disabled:bg-surface disabled:opacity-60',
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="flex items-center justify-center">
        <span
          aria-hidden="true"
          className="block size-1.5 rounded-full bg-primary-foreground"
        />
      </RadioGroupPrimitive.Indicator>
    </RadioGroupPrimitive.Item>
  )
}
