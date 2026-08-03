import { cva } from 'class-variance-authority'
import type { VariantProps } from 'class-variance-authority'
import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

/**
 * Cards separate themselves from the page with a hairline border and a shift in
 * surface, not with a shadow. `elevated` exists for the rare card that genuinely
 * floats, and even then the shadow token is close to imperceptible.
 */
const cardVariants = cva('rounded-md border', {
  variants: {
    variant: {
      outlined: 'border-border bg-surface-elevated',
      subtle: 'border-border-muted bg-surface',
      elevated: 'border-border bg-surface-elevated shadow-sm',
    },
    interactive: {
      true: 'cursor-pointer transition-colors duration-fast ease-standard hover:border-border-strong hover:bg-surface-hover focus-ring',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'outlined',
    interactive: false,
  },
})

type CardProps = HTMLAttributes<HTMLDivElement> &
  VariantProps<typeof cardVariants>

/**
 * Container that groups related content behind a single boundary.
 *
 * Padding lives on `CardHeader`, `CardContent`, and `CardFooter` rather than on
 * the card itself, so a table or image can still run edge to edge.
 */
export const Card = ({
  className,
  variant,
  interactive,
  ...props
}: CardProps) => {
  return (
    <div
      className={cn(cardVariants({ variant, interactive }), className)}
      {...props}
    />
  )
}

export const CardHeader = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return <div className={cn('flex flex-col gap-1 p-4', className)} {...props} />
}

export const CardTitle = ({
  className,
  ...props
}: HTMLAttributes<HTMLHeadingElement>) => {
  return (
    <h3 className={cn('text-title text-foreground', className)} {...props} />
  )
}

export const CardDescription = ({
  className,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) => {
  return (
    <p
      className={cn('text-small text-foreground-muted', className)}
      {...props}
    />
  )
}

/** Sits under a header, so its top padding is already supplied. */
export const CardContent = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return <div className={cn('p-4 pt-0', className)} {...props} />
}

export const CardFooter = ({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn(
        'flex items-center gap-2 border-t border-border px-4 py-3',
        className,
      )}
      {...props}
    />
  )
}
