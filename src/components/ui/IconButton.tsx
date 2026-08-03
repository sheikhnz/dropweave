import { Slot } from 'radix-ui'
import type { VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'
import {
  BUTTON_ICON_SIZE,
  iconButtonVariants,
} from '@/components/ui/buttonVariants'
import type { ButtonSize } from '@/components/ui/buttonVariants'
import { Spinner } from '@/components/ui/Spinner'

type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children'
> &
  VariantProps<typeof iconButtonVariants> & {
    icon: LucideIcon
    /**
     * Required. The control has no visible text, so without this it reaches
     * assistive technology as an unlabelled button.
     */
    label: string
    asChild?: boolean
    isLoading?: boolean
  }

/**
 * Square, icon-only button for toolbars and dense rows.
 *
 * Shares its variant table with `Button`, so a `ghost` icon button and a `ghost`
 * text button are guaranteed to match. Defaults to `ghost` because these
 * normally sit in chrome rather than acting as the page's main call to action.
 *
 * The accessible name is supplied through `label`. It is a plain required prop
 * rather than a convention precisely because it is so easy to forget.
 */
export const IconButton = ({
  className,
  variant,
  size,
  icon: Icon,
  label,
  asChild = false,
  isLoading = false,
  disabled,
  type = 'button',
  ...props
}: IconButtonProps) => {
  const resolvedSize = (size ?? 'md') as ButtonSize
  const iconSize = ICON_SIZES[BUTTON_ICON_SIZE[resolvedSize]]

  if (asChild) {
    return (
      <Slot.Root
        aria-label={label}
        className={cn(iconButtonVariants({ variant, size }), className)}
        {...props}
      >
        <Icon size={iconSize} aria-hidden="true" />
      </Slot.Root>
    )
  }

  return (
    <button
      type={type}
      aria-label={label}
      aria-busy={isLoading || undefined}
      disabled={disabled === true || isLoading}
      className={cn(iconButtonVariants({ variant, size }), className)}
      {...props}
    >
      {isLoading ? (
        <Spinner size={BUTTON_ICON_SIZE[resolvedSize]} label={null} />
      ) : (
        <Icon size={iconSize} aria-hidden="true" />
      )}
    </button>
  )
}
