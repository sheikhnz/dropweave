import { Slider as SliderPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

const sliderRootVariants = cva(
  'relative flex w-full touch-none items-center select-none data-[disabled]:cursor-not-allowed data-[disabled]:opacity-50',
  {
    variants: {
      size: {
        sm: 'h-4',
        md: 'h-5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

const sliderTrackVariants = cva(
  'relative w-full grow overflow-hidden rounded-full bg-surface-active',
  {
    variants: {
      size: {
        sm: 'h-1',
        md: 'h-1.5',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

const sliderThumbVariants = cva(
  'block shrink-0 rounded-full border border-primary bg-background shadow-xs transition-colors duration-fast ease-standard focus-ring hover:bg-surface disabled:pointer-events-none',
  {
    variants: {
      size: {
        sm: 'size-3.5',
        md: 'size-4',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
)

type SliderProps = Omit<
  ComponentPropsWithoutRef<typeof SliderPrimitive.Root>,
  'value' | 'defaultValue' | 'onValueChange'
> &
  VariantProps<typeof sliderRootVariants> & {
    value?: number
    defaultValue?: number
    onValueChange?: (value: number) => void
  }

/**
 * Single-thumb range control with a filled track up to the current value.
 *
 * Radix’s `Range` paints the filled segment; the unfilled remainder stays on
 * the muted track so progress is readable at a glance. Prefer this over a
 * native `<input type="range">`, which does not expose a reliable fill on
 * every browser.
 */
export const Slider = ({
  className,
  size,
  value,
  defaultValue,
  onValueChange,
  ...props
}: SliderProps) => {
  return (
    <SliderPrimitive.Root
      className={cn(sliderRootVariants({ size }), className)}
      value={value === undefined ? undefined : [value]}
      defaultValue={
        defaultValue === undefined ? undefined : [defaultValue]
      }
      onValueChange={(nextValue) => {
        const next = nextValue[0]

        if (next !== undefined) {
          onValueChange?.(next)
        }
      }}
      {...props}
    >
      <SliderPrimitive.Track className={sliderTrackVariants({ size })}>
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb className={sliderThumbVariants({ size })} />
    </SliderPrimitive.Root>
  )
}
