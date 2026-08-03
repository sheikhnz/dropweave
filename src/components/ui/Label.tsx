import { Label as LabelPrimitive } from 'radix-ui'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from '@/lib/cn'

const REQUIRED_INDICATOR = '*'
const REQUIRED_LABEL = 'required'

type LabelProps = ComponentPropsWithoutRef<typeof LabelPrimitive.Root> & {
  isRequired?: boolean
}

/**
 * Accessible label for a form control.
 *
 * `Checkbox`, `Switch`, `RadioGroupItem`, and `SelectTrigger` all render as
 * buttons rather than native inputs, so they carry no implicit label. This is
 * how they get an accessible name.
 *
 * Radix's Label forwards clicks to the associated control even when that control
 * is a button, which a bare `<label htmlFor>` does not do reliably.
 *
 * The required marker is a glyph plus a screen-reader-only word, since an
 * asterisk read aloud as "star" tells nobody anything. Set `required` on the
 * control itself as well; this is presentation, not validation.
 */
export const Label = ({
  className,
  isRequired = false,
  children,
  ...props
}: LabelProps) => {
  return (
    <LabelPrimitive.Root
      className={cn(
        'inline-flex items-center gap-1 text-small font-medium text-foreground select-none peer-disabled:text-foreground-disabled',
        className,
      )}
      {...props}
    >
      {children}
      {isRequired && (
        <>
          <span aria-hidden="true" className="text-danger">
            {REQUIRED_INDICATOR}
          </span>
          <span className="sr-only">{REQUIRED_LABEL}</span>
        </>
      )}
    </LabelPrimitive.Root>
  )
}
