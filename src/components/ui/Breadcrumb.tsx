import { ChevronRight } from 'lucide-react'
import { Slot } from 'radix-ui'
import type { AnchorHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'

const BREADCRUMB_LABEL = 'Breadcrumb'

type BreadcrumbProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  children: ReactNode
}

/**
 * Hierarchical trail back up to the root.
 *
 * Built from `nav > ol > li` so the structure survives being read out linearly.
 * The separators are `aria-hidden` and marked `presentation`; a screen reader
 * gets the nesting from the list itself and does not need to hear "chevron"
 * between every step.
 */
export const Breadcrumb = ({
  className,
  children,
  ...props
}: BreadcrumbProps) => {
  return (
    <nav aria-label={BREADCRUMB_LABEL} className={className} {...props}>
      <ol className="flex flex-wrap items-center gap-1.5 text-small text-foreground-muted">
        {children}
      </ol>
    </nav>
  )
}

export const BreadcrumbItem = ({
  className,
  ...props
}: HTMLAttributes<HTMLLIElement>) => {
  return (
    <li
      className={cn('inline-flex items-center gap-1.5', className)}
      {...props}
    />
  )
}

type BreadcrumbLinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  asChild?: boolean
}

export const BreadcrumbLink = ({
  className,
  asChild = false,
  ...props
}: BreadcrumbLinkProps) => {
  const Component = asChild ? Slot.Root : 'a'

  return (
    <Component
      className={cn(
        'rounded-xs transition-colors duration-fast ease-standard hover:text-foreground focus-ring',
        className,
      )}
      {...props}
    />
  )
}

/**
 * The current page. Rendered as plain text rather than a link, since linking to
 * where you already are is a dead end, and marked `aria-current` so assistive
 * technology can say so.
 */
export const BreadcrumbPage = ({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cn('font-medium text-foreground', className)}
      {...props}
    />
  )
}

export const BreadcrumbSeparator = ({
  className,
  ...props
}: HTMLAttributes<HTMLLIElement>) => {
  return (
    <li
      role="presentation"
      aria-hidden="true"
      className={cn('text-foreground-subtle', className)}
      {...props}
    >
      <ChevronRight size={ICON_SIZES.sm} />
    </li>
  )
}

export const BreadcrumbEllipsis = ({
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      role="presentation"
      aria-hidden="true"
      className={cn('px-1 text-foreground-subtle', className)}
      {...props}
    >
      &#8230;
    </span>
  )
}
