import { Tabs as TabsPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

/**
 * Two presentations of the same behaviour. `underline` suits page-level
 * navigation where the tabs sit directly on the background; `segmented` suits
 * compact switches inside a panel.
 */
const tabsListVariants = cva('inline-flex items-center', {
  variants: {
    variant: {
      underline: 'w-full gap-1 border-b border-border',
      segmented: 'gap-1 rounded-md border border-border bg-surface p-1',
    },
  },
  defaultVariants: {
    variant: 'underline',
  },
})

const tabsTriggerVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap font-medium text-foreground-muted transition-colors duration-fast ease-standard focus-ring disabled:pointer-events-none disabled:text-foreground-disabled',
  {
    variants: {
      variant: {
        /**
         * The active underline is drawn with a negative bottom margin so it
         * covers the list's own border rather than stacking a second line
         * beneath it.
         */
        underline:
          '-mb-px border-b-2 border-transparent px-3 py-2 text-small hover:text-foreground data-[state=active]:border-primary data-[state=active]:text-foreground',
        segmented:
          'rounded-sm px-3 py-1 text-small hover:text-foreground data-[state=active]:bg-surface-elevated data-[state=active]:text-foreground data-[state=active]:shadow-xs',
      },
    },
    defaultVariants: {
      variant: 'underline',
    },
  },
)

export const Tabs = TabsPrimitive.Root

type TabsListProps = ComponentPropsWithoutRef<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>

export const TabsList = ({ className, variant, ...props }: TabsListProps) => {
  return (
    <TabsPrimitive.List
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  )
}

type TabsTriggerProps = ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> &
  VariantProps<typeof tabsTriggerVariants>

/**
 * Radix wires up the roving tabindex, arrow-key movement, and the
 * `aria-controls`/`aria-selected` relationship with the matching panel.
 */
export const TabsTrigger = ({
  className,
  variant,
  ...props
}: TabsTriggerProps) => {
  return (
    <TabsPrimitive.Trigger
      className={cn(tabsTriggerVariants({ variant }), className)}
      {...props}
    />
  )
}

export const TabsContent = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) => {
  return (
    <TabsPrimitive.Content
      className={cn('mt-4 focus-ring', className)}
      {...props}
    />
  )
}
