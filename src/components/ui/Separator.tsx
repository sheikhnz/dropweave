import { Separator as SeparatorPrimitive } from 'radix-ui'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

type SeparatorProps = ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>

/**
 * One-pixel rule between sections.
 *
 * Defaults to `decorative`, which drops it from the accessibility tree. A rule
 * that merely tidies up a layout is noise to a screen reader; pass
 * `decorative={false}` only when it genuinely separates two distinct groups.
 */
export const Separator = ({
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: SeparatorProps) => {
  return (
    <SeparatorPrimitive.Root
      orientation={orientation}
      decorative={decorative}
      className={cn(
        'shrink-0 bg-border',
        orientation === 'horizontal' ? 'h-px w-full' : 'h-full w-px',
        className,
      )}
      {...props}
    />
  )
}
