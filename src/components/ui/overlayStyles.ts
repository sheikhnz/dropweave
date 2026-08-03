/**
 * Shared surface, motion, and item styling for every floating layer: dropdowns,
 * selects, tooltips, dialogs, and the command palette.
 *
 * Radix drives all of these through the same `data-state` and `data-highlighted`
 * attributes, so centralising the classes here means one edit changes how every
 * popover in the product opens.
 */

/** Backdrop behind modal layers. */
export const OVERLAY_BACKDROP =
  'fixed inset-0 z-overlay bg-overlay data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out'

/** The raised panel itself. Elevation is carried by the border and surface shift; the shadow only seats it. */
export const POPOVER_SURFACE =
  'z-dropdown overflow-hidden rounded-md border border-border bg-surface-elevated text-foreground shadow-md'

/**
 * Scales from whichever corner Radix chose after collision detection, rather
 * than always from the centre, so the panel appears to grow out of its trigger.
 */
export const POPOVER_MOTION =
  'origin-[var(--radix-popper-transform-origin)] data-[state=open]:animate-popover-in data-[state=closed]:animate-popover-out'

export const MENU_ITEM_BASE =
  'relative flex cursor-pointer select-none items-center gap-2 rounded-xs px-2 py-1.5 text-small text-foreground outline-none transition-colors duration-fast ease-standard data-[highlighted]:bg-surface-hover data-[disabled]:pointer-events-none data-[disabled]:text-foreground-disabled'

/** Left inset that leaves room for a check mark or radio dot. */
export const MENU_ITEM_INDICATOR_INSET = 'pl-7'

export const MENU_ITEM_INDICATOR =
  'absolute left-2 flex size-3.5 items-center justify-center text-primary'

export const MENU_LABEL =
  'px-2 py-1.5 text-caption font-medium text-foreground-subtle'

export const MENU_SEPARATOR = '-mx-1 my-1 h-px bg-border'

export const MENU_CONTENT_PADDING = 'p-1'

/** Keeps a long menu inside the viewport instead of running off the bottom of the screen. */
export const MENU_SCROLL_BOUNDS =
  'max-h-[var(--radix-popper-available-height)] min-w-[8rem] overflow-y-auto'
