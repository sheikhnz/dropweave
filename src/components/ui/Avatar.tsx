import { Avatar as AvatarPrimitive } from 'radix-ui'
import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

const MAX_INITIALS = 2

/**
 * Takes the first letter of the first and last words. "Ada Lovelace" becomes
 * "AL"; a single name becomes one letter rather than two from the same word.
 */
const toInitials = ({ name }: { name: string }): string => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ''

  const letters =
    words.length === 1
      ? [words[0]!.charAt(0)]
      : [words[0]!.charAt(0), words[words.length - 1]!.charAt(0)]

  return letters.join('').slice(0, MAX_INITIALS).toUpperCase()
}

const avatarVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center overflow-hidden border border-border bg-surface-hover align-middle',
  {
    variants: {
      size: {
        sm: 'size-6 text-caption',
        md: 'size-8 text-caption',
        lg: 'size-10 text-small',
        xl: 'size-12 text-subtitle',
      },
      shape: {
        /* Rounded is the one shape a square avatar cannot be mistaken for: a photo. */
        circle: 'rounded-full',
        square: 'rounded-sm',
      },
    },
    defaultVariants: {
      size: 'md',
      shape: 'circle',
    },
  },
)

type AvatarProps = Omit<
  ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>,
  'children'
> &
  VariantProps<typeof avatarVariants> & {
    src?: string
    /** Doubles as the image's alt text and the source of the fallback initials. */
    name: string
    /** Overrides the derived initials, for cases like a project or device name. */
    fallback?: string
    /** Milliseconds to wait before showing initials, to avoid a flash on a fast connection. */
    fallbackDelayMs?: number
  }

/**
 * Image representing a person or device, degrading to initials.
 *
 * Radix only reveals the fallback once the image has actually failed or is still
 * loading past the delay, so a cached image never flashes its initials first.
 */
export const Avatar = ({
  className,
  size,
  shape,
  src,
  name,
  fallback,
  fallbackDelayMs = 400,
  ...props
}: AvatarProps) => {
  const initials = fallback ?? toInitials({ name })

  return (
    <AvatarPrimitive.Root
      className={cn(avatarVariants({ size, shape }), className)}
      {...props}
    >
      {src && (
        <AvatarPrimitive.Image
          src={src}
          alt={name}
          className="size-full object-cover"
        />
      )}
      <AvatarPrimitive.Fallback
        delayMs={src ? fallbackDelayMs : 0}
        className="flex size-full items-center justify-center font-medium text-foreground-muted select-none"
      >
        {initials}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  )
}
