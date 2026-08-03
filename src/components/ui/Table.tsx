import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

type TableProps = HTMLAttributes<HTMLTableElement>

/**
 * Data table.
 *
 * The scroll container carries `tabindex={0}` and a role plus label, because a
 * region that scrolls has to be reachable by keyboard. Without it, a wide table
 * on a narrow screen has content nobody can reach without a mouse.
 */
export const Table = ({ className, ...props }: TableProps) => {
  return (
    <div
      className="w-full overflow-x-auto"
      tabIndex={0}
      role="region"
      aria-label="Table"
    >
      <table
        className={cn(
          'w-full caption-bottom border-collapse text-small',
          className,
        )}
        {...props}
      />
    </div>
  )
}

export const TableHeader = ({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) => {
  return (
    <thead
      className={cn('[&_tr]:border-b [&_tr]:border-border', className)}
      {...props}
    />
  )
}

export const TableBody = ({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) => {
  return (
    <tbody
      className={cn(
        '[&_tr:last-child]:border-0 [&_tr]:border-b [&_tr]:border-border',
        className,
      )}
      {...props}
    />
  )
}

export const TableFooter = ({
  className,
  ...props
}: HTMLAttributes<HTMLTableSectionElement>) => {
  return (
    <tfoot
      className={cn('border-t border-border bg-surface font-medium', className)}
      {...props}
    />
  )
}

type TableRowProps = HTMLAttributes<HTMLTableRowElement> & {
  isSelected?: boolean
}

/**
 * Selection is expressed with `aria-selected` alongside the accent wash, so the
 * state is not carried by colour alone.
 */
export const TableRow = ({
  className,
  isSelected = false,
  ...props
}: TableRowProps) => {
  return (
    <tr
      aria-selected={isSelected || undefined}
      className={cn(
        'transition-colors duration-fast ease-standard hover:bg-surface-hover',
        isSelected && 'bg-primary-subtle hover:bg-primary-subtle',
        className,
      )}
      {...props}
    />
  )
}

export const TableHead = ({
  className,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement>) => {
  return (
    <th
      scope="col"
      className={cn(
        'h-9 px-3 text-left align-middle text-caption font-medium text-foreground-muted',
        className,
      )}
      {...props}
    />
  )
}

export const TableCell = ({
  className,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement>) => {
  return (
    <td
      className={cn('px-3 py-2.5 align-middle text-foreground', className)}
      {...props}
    />
  )
}

export const TableCaption = ({
  className,
  ...props
}: HTMLAttributes<HTMLTableCaptionElement>) => {
  return (
    <caption
      className={cn('mt-3 text-caption text-foreground-muted', className)}
      {...props}
    />
  )
}
