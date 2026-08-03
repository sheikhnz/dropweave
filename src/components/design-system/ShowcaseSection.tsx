import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type ShowcaseSectionProps = {
  id: string
  title: string
  description?: string
  children: ReactNode
}

/**
 * Section wrapper for the design system page.
 *
 * The heading is a real `h2` with a matching `id`, so the sidebar's anchor links
 * move focus to an actual landmark rather than scrolling past unlabelled boxes.
 */
export const ShowcaseSection = ({
  id,
  title,
  description,
  children,
}: ShowcaseSectionProps) => {
  return (
    <section
      id={id}
      className="scroll-mt-20 border-t border-border py-12 first:border-t-0"
    >
      <div className="mb-6 flex flex-col gap-1">
        <h2 className="text-heading text-foreground">{title}</h2>
        {description && (
          <p className="max-w-2xl text-body text-foreground-muted">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  )
}

type ShowcaseBlockProps = {
  label?: string
  className?: string
  children: ReactNode
}

/** Labelled sub-group inside a section. */
export const ShowcaseBlock = ({
  label,
  className,
  children,
}: ShowcaseBlockProps) => {
  return (
    <div className="flex flex-col gap-3">
      {label && (
        <h3 className="text-caption font-medium text-foreground-subtle">
          {label}
        </h3>
      )}
      <div className={cn('flex flex-wrap items-center gap-3', className)}>
        {children}
      </div>
    </div>
  )
}

/** Vertical stack of `ShowcaseBlock`s with consistent rhythm. */
export const ShowcaseStack = ({ children }: { children: ReactNode }) => {
  return <div className="flex flex-col gap-8">{children}</div>
}
