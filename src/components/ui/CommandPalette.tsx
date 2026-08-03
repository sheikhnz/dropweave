import { Search } from 'lucide-react'
import { Command as CommandPrimitive } from 'cmdk'
import { Dialog as DialogPrimitive, VisuallyHidden } from 'radix-ui'
import type { ComponentPropsWithoutRef, HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import { OVERLAY_BACKDROP } from '@/components/ui/overlayStyles'

const DEFAULT_TITLE = 'Command palette'
const DEFAULT_DESCRIPTION = 'Search for a command to run.'
const DEFAULT_PLACEHOLDER = 'Type a command or search...'

/**
 * Anchored above centre rather than at it. A palette grows downward as results
 * come in, and a vertically centred one would drift as it does.
 */
const PALETTE_CONTENT =
  'fixed top-[12vh] left-1/2 z-dialog w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-lg border border-border bg-surface-elevated shadow-lg focus:outline-none data-[state=open]:animate-popover-in data-[state=closed]:animate-popover-out'

type CommandPaletteProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  /** Announced to screen readers; the palette itself shows no heading. */
  title?: string
  description?: string
}

/**
 * Keyboard-driven launcher for search and commands.
 *
 * cmdk supplies the filtering, scoring, and list navigation; Radix's Dialog
 * supplies the focus trap and dismissal. The two compose directly rather than
 * going through `CommandDialog`, which would bring its own unstyled Radix
 * instance along with it.
 *
 * The title and description are visually hidden but present: Radix warns on an
 * unnamed dialog, and a palette that only says "dialog" to a screen reader is
 * not usable.
 */
export const CommandPalette = ({
  open,
  onOpenChange,
  children,
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
}: CommandPaletteProps) => {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className={OVERLAY_BACKDROP} />
        <DialogPrimitive.Content className={PALETTE_CONTENT}>
          <VisuallyHidden.Root>
            <DialogPrimitive.Title>{title}</DialogPrimitive.Title>
            <DialogPrimitive.Description>
              {description}
            </DialogPrimitive.Description>
          </VisuallyHidden.Root>
          <CommandPrimitive loop>{children}</CommandPrimitive>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  )
}

type CommandInputProps = ComponentPropsWithoutRef<typeof CommandPrimitive.Input>

export const CommandInput = ({
  className,
  placeholder = DEFAULT_PLACEHOLDER,
  ...props
}: CommandInputProps) => {
  return (
    <div className="flex items-center gap-2 border-b border-border px-3">
      <Search
        size={ICON_SIZES.sm}
        aria-hidden="true"
        className="shrink-0 text-foreground-subtle"
      />
      <CommandPrimitive.Input
        placeholder={placeholder}
        className={cn(
          'h-11 w-full bg-transparent text-body text-foreground outline-none placeholder:text-foreground-subtle disabled:cursor-not-allowed',
          className,
        )}
        {...props}
      />
    </div>
  )
}

export const CommandList = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof CommandPrimitive.List>) => {
  return (
    <CommandPrimitive.List
      className={cn(
        'max-h-80 overflow-x-hidden overflow-y-auto p-1',
        className,
      )}
      {...props}
    />
  )
}

export const CommandEmpty = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof CommandPrimitive.Empty>) => {
  return (
    <CommandPrimitive.Empty
      className={cn(
        'py-8 text-center text-small text-foreground-muted',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The `[cmdk-group-heading]` selector styles cmdk's own generated heading
 * element, which is not exposed as a component and so cannot be styled directly.
 */
export const CommandGroup = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof CommandPrimitive.Group>) => {
  return (
    <CommandPrimitive.Group
      className={cn(
        'overflow-hidden py-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-caption [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-foreground-subtle',
        className,
      )}
      {...props}
    />
  )
}

/**
 * cmdk marks the active row with `data-selected`, which is its own attribute
 * rather than the `data-highlighted` the Radix menus use, so this cannot reuse
 * `MENU_ITEM_BASE` verbatim.
 */
export const CommandItem = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof CommandPrimitive.Item>) => {
  return (
    <CommandPrimitive.Item
      className={cn(
        'relative flex cursor-pointer select-none items-center gap-2 rounded-xs px-2 py-2 text-small text-foreground outline-none transition-colors duration-fast ease-standard data-[selected=true]:bg-surface-hover data-[disabled=true]:pointer-events-none data-[disabled=true]:text-foreground-disabled',
        className,
      )}
      {...props}
    />
  )
}

export const CommandSeparator = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof CommandPrimitive.Separator>) => {
  return (
    <CommandPrimitive.Separator
      className={cn('-mx-1 my-1 h-px bg-border', className)}
      {...props}
    />
  )
}

export const CommandLoading = ({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof CommandPrimitive.Loading>) => {
  return (
    <CommandPrimitive.Loading
      className={cn(
        'py-8 text-center text-small text-foreground-muted',
        className,
      )}
      {...props}
    />
  )
}

export const CommandShortcut = ({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'ml-auto pl-4 font-mono text-caption text-foreground-subtle',
        className,
      )}
      {...props}
    />
  )
}
