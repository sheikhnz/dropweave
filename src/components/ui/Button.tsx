import { Slot } from 'radix-ui'
import type { VariantProps } from 'class-variance-authority'
import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'
import {
  BUTTON_ICON_SIZE,
  buttonVariants,
} from '@/components/ui/buttonVariants'
import type { ButtonSize } from '@/components/ui/buttonVariants'
import { Spinner } from '@/components/ui/Spinner'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    /** Render as the single child element instead of a `<button>`, for links and menu items. */
    asChild?: boolean
    /** Swaps the leading icon for a spinner and blocks interaction. */
    isLoading?: boolean
    leadingIcon?: LucideIcon
    trailingIcon?: LucideIcon
  }

/**
 * The system's primary action control.
 *
 * Icons are passed as components rather than rendered elements so the button
 * controls their size, keeping every glyph on the shared icon scale instead of
 * whatever the caller happened to pass.
 *
 * While loading, the leading slot becomes a spinner and the button is disabled.
 * The label is deliberately left in place: swapping it for a spinner alone would
 * resize the button mid-click and shift everything around it.
 */
export const Button = ({
  className,
  variant,
  size,
  fullWidth,
  asChild = false,
  isLoading = false,
  leadingIcon: LeadingIcon,
  trailingIcon: TrailingIcon,
  disabled,
  type = 'button',
  children,
  ...props
}: ButtonProps) => {
  const iconSize = ICON_SIZES[BUTTON_ICON_SIZE[(size ?? 'md') as ButtonSize]]
  const isDisabled = disabled === true || isLoading

  if (asChild) {
    return (
      <Slot.Root
        className={cn(buttonVariants({ variant, size, fullWidth }), className)}
        data-loading={isLoading || undefined}
        {...props}
      >
        {children}
      </Slot.Root>
    )
  }

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={isLoading || undefined}
      className={cn(buttonVariants({ variant, size, fullWidth }), className)}
      {...props}
    >
      {isLoading ? (
        <Spinner
          size={BUTTON_ICON_SIZE[(size ?? 'md') as ButtonSize]}
          label={null}
        />
      ) : (
        LeadingIcon && (
          <LeadingIcon
            size={iconSize}
            aria-hidden="true"
            className="shrink-0"
          />
        )
      )}
      {children}
      {TrailingIcon && (
        <TrailingIcon size={iconSize} aria-hidden="true" className="shrink-0" />
      )}
    </button>
  )
}
