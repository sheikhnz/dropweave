import { ArrowRight, Bell, Check, Search } from 'lucide-react'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import {
  ShowcaseBlock,
  ShowcaseStack,
} from '@/components/design-system/ShowcaseSection'

/**
 * Token catalogues for the design system page.
 *
 * Every class name below is written out in full. Tailwind discovers utilities by
 * scanning source text, so a constructed name like `bg-neutral-${step}` produces
 * no CSS at all and the swatch renders transparent.
 */

type Swatch = {
  name: string
  className: string
}

const NEUTRAL_RAMP: Swatch[] = [
  { name: '0', className: 'bg-neutral-0' },
  { name: '50', className: 'bg-neutral-50' },
  { name: '100', className: 'bg-neutral-100' },
  { name: '200', className: 'bg-neutral-200' },
  { name: '300', className: 'bg-neutral-300' },
  { name: '400', className: 'bg-neutral-400' },
  { name: '450', className: 'bg-neutral-450' },
  { name: '500', className: 'bg-neutral-500' },
  { name: '600', className: 'bg-neutral-600' },
  { name: '700', className: 'bg-neutral-700' },
  { name: '800', className: 'bg-neutral-800' },
  { name: '850', className: 'bg-neutral-850' },
  { name: '900', className: 'bg-neutral-900' },
  { name: '925', className: 'bg-neutral-925' },
  { name: '950', className: 'bg-neutral-950' },
  { name: '1000', className: 'bg-neutral-1000' },
]

const ACCENT_RAMP: Swatch[] = [
  { name: '50', className: 'bg-accent-50' },
  { name: '100', className: 'bg-accent-100' },
  { name: '200', className: 'bg-accent-200' },
  { name: '300', className: 'bg-accent-300' },
  { name: '400', className: 'bg-accent-400' },
  { name: '500', className: 'bg-accent-500' },
  { name: '600', className: 'bg-accent-600' },
  { name: '700', className: 'bg-accent-700' },
  { name: '800', className: 'bg-accent-800' },
  { name: '900', className: 'bg-accent-900' },
  { name: '950', className: 'bg-accent-950' },
]

const SURFACE_TOKENS: Swatch[] = [
  { name: 'background', className: 'bg-background' },
  { name: 'surface', className: 'bg-surface' },
  { name: 'surface-elevated', className: 'bg-surface-elevated' },
  { name: 'surface-hover', className: 'bg-surface-hover' },
  { name: 'surface-active', className: 'bg-surface-active' },
]

const BORDER_TOKENS: Swatch[] = [
  { name: 'border-muted', className: 'bg-border-muted' },
  { name: 'border', className: 'bg-border' },
  { name: 'border-strong', className: 'bg-border-strong' },
  { name: 'input (3:1)', className: 'bg-input' },
]

const FOREGROUND_TOKENS: Swatch[] = [
  { name: 'foreground', className: 'bg-foreground' },
  { name: 'foreground-muted', className: 'bg-foreground-muted' },
  { name: 'foreground-subtle', className: 'bg-foreground-subtle' },
  { name: 'foreground-disabled', className: 'bg-foreground-disabled' },
]

type StateSwatch = {
  name: string
  solidClassName: string
  subtleClassName: string
}

const STATE_TOKENS: StateSwatch[] = [
  {
    name: 'primary',
    solidClassName: 'bg-primary text-primary-foreground',
    subtleClassName:
      'bg-primary-subtle text-primary-subtle-foreground border-primary-border',
  },
  {
    name: 'success',
    solidClassName: 'bg-success text-success-foreground',
    subtleClassName:
      'bg-success-subtle text-success-subtle-foreground border-success-border',
  },
  {
    name: 'warning',
    solidClassName: 'bg-warning text-warning-foreground',
    subtleClassName:
      'bg-warning-subtle text-warning-subtle-foreground border-warning-border',
  },
  {
    name: 'danger',
    solidClassName: 'bg-danger text-danger-foreground',
    subtleClassName:
      'bg-danger-subtle text-danger-subtle-foreground border-danger-border',
  },
  {
    name: 'info',
    solidClassName: 'bg-info text-info-foreground',
    subtleClassName:
      'bg-info-subtle text-info-subtle-foreground border-info-border',
  },
]

const SwatchRow = ({ swatches }: { swatches: Swatch[] }) => {
  return (
    <div className="flex flex-wrap gap-2">
      {swatches.map((swatch) => (
        <div key={swatch.name} className="flex flex-col gap-1.5">
          <div
            className={cn(
              'size-14 rounded-sm border border-border',
              swatch.className,
            )}
          />
          <span className="font-mono text-caption text-foreground-muted">
            {swatch.name}
          </span>
        </div>
      ))}
    </div>
  )
}

export const ColorTokens = () => {
  return (
    <ShowcaseStack>
      <ShowcaseBlock label="Neutral ramp">
        <SwatchRow swatches={NEUTRAL_RAMP} />
      </ShowcaseBlock>

      <ShowcaseBlock label="Accent ramp (follows the picker above)">
        <SwatchRow swatches={ACCENT_RAMP} />
      </ShowcaseBlock>

      <ShowcaseBlock label="Surfaces">
        <SwatchRow swatches={SURFACE_TOKENS} />
      </ShowcaseBlock>

      <ShowcaseBlock label="Borders">
        <SwatchRow swatches={BORDER_TOKENS} />
      </ShowcaseBlock>

      <ShowcaseBlock label="Foregrounds">
        <SwatchRow swatches={FOREGROUND_TOKENS} />
      </ShowcaseBlock>

      <ShowcaseBlock label="States: solid fill, subtle wash">
        <div className="flex flex-wrap gap-3">
          {STATE_TOKENS.map((token) => (
            <div key={token.name} className="flex flex-col gap-1.5">
              <div className="flex overflow-hidden rounded-sm border border-border">
                <div
                  className={cn(
                    'flex size-14 items-center justify-center text-caption font-medium',
                    token.solidClassName,
                  )}
                >
                  Aa
                </div>
                <div
                  className={cn(
                    'flex size-14 items-center justify-center border-l text-caption font-medium',
                    token.subtleClassName,
                  )}
                >
                  Aa
                </div>
              </div>
              <span className="font-mono text-caption text-foreground-muted">
                {token.name}
              </span>
            </div>
          ))}
        </div>
      </ShowcaseBlock>
    </ShowcaseStack>
  )
}

type TypeSpecimen = {
  token: string
  className: string
  detail: string
}

const TYPE_SCALE: TypeSpecimen[] = [
  {
    token: 'display',
    className: 'text-display',
    detail: '36 / 40 / 600 / -0.028em',
  },
  {
    token: 'heading',
    className: 'text-heading',
    detail: '24 / 32 / 600 / -0.021em',
  },
  {
    token: 'title',
    className: 'text-title',
    detail: '18 / 26 / 550 / -0.015em',
  },
  {
    token: 'subtitle',
    className: 'text-subtitle',
    detail: '15 / 22 / 500 / -0.009em',
  },
  { token: 'body', className: 'text-body', detail: '14 / 22 / 400 / -0.006em' },
  { token: 'small', className: 'text-small', detail: '13 / 20 / 400 / 0' },
  {
    token: 'caption',
    className: 'text-caption',
    detail: '12 / 18 / 450 / 0.005em',
  },
  {
    token: 'mono',
    className: 'text-mono font-mono',
    detail: '13 / 20 / 400 / -0.01em',
  },
]

export const TypographyTokens = () => {
  return (
    <div className="flex flex-col divide-y divide-border-muted">
      {TYPE_SCALE.map((specimen) => (
        <div
          key={specimen.token}
          className="flex flex-col gap-1 py-4 sm:flex-row sm:items-baseline sm:gap-6"
        >
          <div className="flex shrink-0 flex-col gap-0.5 sm:w-40">
            <span className="font-mono text-caption text-foreground">
              {specimen.token}
            </span>
            <span className="font-mono text-caption text-foreground-subtle">
              {specimen.detail}
            </span>
          </div>
          <p
            className={cn(
              'min-w-0 truncate text-foreground',
              specimen.className,
            )}
          >
            Transfer files using only light
          </p>
        </div>
      ))}
    </div>
  )
}

/**
 * Spacing is demonstrated with the CSS variables directly rather than with
 * utilities, which is exactly how the tokens are meant to be consumed from raw
 * CSS. It also sidesteps the fourteen literal width classes the alternative
 * would need.
 */
const SPACING_TOKENS = [
  { token: '--space-1', utility: 'p-px' },
  { token: '--space-2', utility: 'p-0.5' },
  { token: '--space-4', utility: 'p-1' },
  { token: '--space-6', utility: 'p-1.5' },
  { token: '--space-8', utility: 'p-2' },
  { token: '--space-12', utility: 'p-3' },
  { token: '--space-16', utility: 'p-4' },
  { token: '--space-20', utility: 'p-5' },
  { token: '--space-24', utility: 'p-6' },
  { token: '--space-32', utility: 'p-8' },
  { token: '--space-40', utility: 'p-10' },
  { token: '--space-48', utility: 'p-12' },
  { token: '--space-64', utility: 'p-16' },
  { token: '--space-80', utility: 'p-20' },
]

export const SpacingTokens = () => {
  return (
    <div className="flex flex-col gap-2">
      {SPACING_TOKENS.map((entry) => (
        <div key={entry.token} className="flex items-center gap-4">
          <span className="w-28 shrink-0 font-mono text-caption text-foreground-muted">
            {entry.token}
          </span>
          <span className="w-16 shrink-0 font-mono text-caption text-foreground-subtle">
            {entry.utility}
          </span>
          <div
            className="h-3 rounded-xs bg-primary"
            style={{ width: `var(${entry.token})` }}
          />
        </div>
      ))}
    </div>
  )
}

const RADIUS_TOKENS: Swatch[] = [
  { name: '--radius-xs / 2px', className: 'rounded-xs' },
  { name: '--radius-sm / 4px', className: 'rounded-sm' },
  { name: '--radius-md / 6px', className: 'rounded-md' },
  { name: '--radius-lg / 8px', className: 'rounded-lg' },
]

const SHADOW_TOKENS: Swatch[] = [
  { name: '--shadow-xs', className: 'shadow-xs' },
  { name: '--shadow-sm', className: 'shadow-sm' },
  { name: '--shadow-md', className: 'shadow-md' },
  { name: '--shadow-lg', className: 'shadow-lg' },
]

export const RadiusTokens = () => {
  return (
    <div className="flex flex-wrap gap-4">
      {RADIUS_TOKENS.map((token) => (
        <div key={token.name} className="flex flex-col gap-1.5">
          <div
            className={cn(
              'size-16 border border-border-strong bg-surface',
              token.className,
            )}
          />
          <span className="font-mono text-caption text-foreground-muted">
            {token.name}
          </span>
        </div>
      ))}
    </div>
  )
}

export const ShadowTokens = () => {
  return (
    <div className="flex flex-wrap gap-6">
      {SHADOW_TOKENS.map((token) => (
        <div key={token.name} className="flex flex-col gap-1.5">
          <div
            className={cn(
              'size-16 rounded-md border border-border bg-surface-elevated',
              token.className,
            )}
          />
          <span className="font-mono text-caption text-foreground-muted">
            {token.name}
          </span>
        </div>
      ))}
    </div>
  )
}

const MOTION_TOKENS = [
  { token: '--duration-fast', value: '100ms', className: 'duration-fast' },
  { token: '--duration-normal', value: '180ms', className: 'duration-normal' },
  { token: '--duration-slow', value: '250ms', className: 'duration-slow' },
]

/**
 * Hovering a row runs its transition at that token's duration. Under
 * `prefers-reduced-motion` all three collapse to 1ms, since the tokens
 * themselves are reassigned rather than each animation being patched.
 */
export const MotionTokens = () => {
  return (
    <div className="flex flex-col gap-3">
      {MOTION_TOKENS.map((entry) => (
        <div key={entry.token} className="group flex items-center gap-4">
          <span className="w-40 shrink-0 font-mono text-caption text-foreground-muted">
            {entry.token}
          </span>
          <span className="w-16 shrink-0 font-mono text-caption text-foreground-subtle">
            {entry.value}
          </span>
          {/* Fixed 256px track holding a 64px block, so the 192px travel lands it flush right. */}
          <div className="h-8 w-64 overflow-hidden rounded-sm border border-border bg-surface">
            <div
              className={cn(
                'flex h-full w-16 items-center justify-center rounded-sm bg-primary text-primary-foreground transition-transform ease-standard group-hover:translate-x-48',
                entry.className,
              )}
            >
              <ArrowRight size={ICON_SIZES.sm} aria-hidden="true" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

const ICON_SPECIMENS = [
  { token: '--icon-sm', size: ICON_SIZES.sm, icon: Search },
  { token: '--icon-md', size: ICON_SIZES.md, icon: Bell },
  { token: '--icon-lg', size: ICON_SIZES.lg, icon: Check },
  { token: '--icon-xl', size: ICON_SIZES.xl, icon: ArrowRight },
]

export const IconTokens = () => {
  return (
    <div className="flex flex-wrap items-end gap-6">
      {ICON_SPECIMENS.map((specimen) => {
        const Icon = specimen.icon

        return (
          <div
            key={specimen.token}
            className="flex flex-col items-center gap-2"
          >
            <div className="flex size-12 items-center justify-center rounded-md border border-border bg-surface text-foreground">
              <Icon size={specimen.size} aria-hidden="true" />
            </div>
            <span className="font-mono text-caption text-foreground-muted">
              {specimen.token} / {specimen.size}
            </span>
          </div>
        )
      })}
    </div>
  )
}
