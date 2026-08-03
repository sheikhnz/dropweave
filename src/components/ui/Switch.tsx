import { Switch as SwitchPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

/**
 * The one place the system permits a fully rounded shape. A switch has to read
 * as a physical track and thumb; squaring it off makes it indistinguishable from
 * a checkbox.
 */
const switchRootVariants = cva(
  'peer inline-flex shrink-0 cursor-pointer items-center rounded-full border border-transparent transition-colors duration-fast ease-standard focus-ring data-[state=checked]:bg-primary data-[state=unchecked]:bg-input disabled:cursor-not-allowed disabled:opacity-50',
  {
    variants: {
      size: {
        sm: 'h-4 w-7',
        md: 'h-5 w-9',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

/** Travel is the track width minus the thumb width minus both insets. */
const switchThumbVariants = cva(
  'pointer-events-none block rounded-full bg-background shadow-xs transition-transform duration-fast ease-standard data-[state=unchecked]:translate-x-0.5',
  {
    variants: {
      size: {
        /* sm track: 28px wide, 1px border each side, 12px thumb, 2px inset -> 12px of travel. */
        sm: 'size-3 data-[state=checked]:translate-x-3',
        /* md track: 36px wide, 1px border each side, 16px thumb, 2px inset -> 16px of travel. */
        md: 'size-4 data-[state=checked]:translate-x-4',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

type SwitchProps = ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> &
  VariantProps<typeof switchRootVariants>

/**
 * Immediate on/off control.
 *
 * Use it when the change takes effect the moment it is flipped. If the value
 * only applies after a save, use a `Checkbox` instead, since a switch implies
 * the setting is already live.
 */
export const Switch = ({ className, size, ...props }: SwitchProps) => {
  return (
    <SwitchPrimitive.Root
      className={cn(switchRootVariants({ size }), className)}
      {...props}
    >
      <SwitchPrimitive.Thumb className={switchThumbVariants({ size })} />
    </SwitchPrimitive.Root>
  )
}
