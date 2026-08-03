/**
 * Style fragments shared by every text-entry control: `Input`, `Textarea`, and
 * the trigger on `Select`.
 *
 * Keeping them here is what makes a select trigger line up pixel-for-pixel with
 * the input beside it, which is exactly the sort of thing that quietly rots when
 * each component owns its own copy.
 */

/**
 * The border uses `--border-input` rather than the decorative `--border`.
 * WCAG 1.4.11 wants 3:1 on anything that identifies an interactive component,
 * and for a text field that is the border alone. Dividers and card edges stay on
 * the lighter hairline, which the rule does not cover.
 *
 * Focus is a border colour change only. Fields sit inside forms and toolbars
 * where the offset `focus-ring` outline reads as a second frame on top of the
 * border; `outline-none` also clears the global `:focus-visible` baseline.
 */
export const FIELD_BASE =
  'w-full rounded-sm border border-input bg-background text-foreground transition-colors duration-fast ease-standard placeholder:text-foreground-subtle hover:border-foreground-subtle focus-visible:border-primary focus-visible:outline-none disabled:cursor-not-allowed disabled:border-border disabled:bg-surface disabled:text-foreground-disabled disabled:placeholder:text-foreground-disabled'

export const FIELD_INVALID =
  'border-danger hover:border-danger focus-visible:border-danger'

export const FIELD_SIZES = {
  sm: 'h-7 px-2 text-caption',
  md: 'h-8 px-2.5 text-small',
  lg: 'h-9 px-3 text-body',
} as const

export type FieldSize = keyof typeof FIELD_SIZES

/** Room for an icon sitting inside the field's left or right edge. */
export const FIELD_LEADING_PADDING = {
  sm: 'pl-7',
  md: 'pl-8',
  lg: 'pl-9',
} as const

export const FIELD_TRAILING_PADDING = {
  sm: 'pr-7',
  md: 'pr-8',
  lg: 'pr-9',
} as const

export const FIELD_ADORNMENT_INSET = {
  sm: 'px-2',
  md: 'px-2.5',
  lg: 'px-3',
} as const
