import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from '@/hooks/useTheme'
import { ACCENT_COLORS, THEME_MODES } from '@/types/theme'
import type { AccentColor, ThemeMode } from '@/types/theme'
import { cn } from '@/lib/cn'
import { ICON_SIZES } from '@/lib/icons'
import type { LucideIcon } from '@/lib/icons'

const MODE_ICONS: Record<ThemeMode, LucideIcon> = {
  light: Sun,
  dark: Moon,
  system: Monitor,
}

const MODE_LABELS: Record<ThemeMode, string> = {
  light: 'Light',
  dark: 'Dark',
  system: 'System',
}

const ACCENT_LABELS: Record<AccentColor, string> = {
  blue: 'Blue',
  emerald: 'Emerald',
  violet: 'Violet',
  orange: 'Orange',
}

const SEGMENT_BASE =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-sm px-2.5 py-1 text-caption font-medium transition-colors duration-fast ease-standard focus-ring'

/**
 * Light/dark/system switch plus the accent picker.
 *
 * Both are rendered as radio groups rather than loose buttons, because they are
 * single-choice sets and should be traversed with arrow keys as one tab stop.
 */
export const ThemeControls = () => {
  const { mode, accent, setMode, setAccent } = useTheme()

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div
        role="radiogroup"
        aria-label="Colour mode"
        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface p-1"
      >
        {THEME_MODES.map((themeMode) => {
          const Icon = MODE_ICONS[themeMode]
          const isActive = mode === themeMode

          return (
            <button
              key={themeMode}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => setMode(themeMode)}
              className={cn(
                SEGMENT_BASE,
                isActive
                  ? 'bg-surface-elevated text-foreground shadow-xs'
                  : 'text-foreground-muted hover:text-foreground',
              )}
            >
              <Icon size={ICON_SIZES.sm} aria-hidden="true" />
              {MODE_LABELS[themeMode]}
            </button>
          )
        })}
      </div>

      <div
        role="radiogroup"
        aria-label="Accent colour"
        className="inline-flex items-center gap-1 rounded-md border border-border bg-surface p-1"
      >
        {ACCENT_COLORS.map((accentColor) => {
          const isActive = accent === accentColor

          return (
            <button
              key={accentColor}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={ACCENT_LABELS[accentColor]}
              data-accent={accentColor}
              onClick={() => setAccent(accentColor)}
              className={cn(
                'inline-flex size-6 cursor-pointer items-center justify-center rounded-sm transition-colors duration-fast ease-standard focus-ring',
                isActive
                  ? 'bg-surface-elevated shadow-xs'
                  : 'hover:bg-surface-hover',
              )}
            >
              {/*
                Each swatch previews its own accent, so it reads from the ramp
                directly instead of from `--primary`. `--primary` is declared on
                `:root` as `var(--accent-600)`, and a custom property resolves
                its references where it is declared, then inherits the resolved
                value. Re-scoping `--accent-*` here would therefore leave
                `--primary` untouched. The ramp variables themselves are read on
                this element, so `data-accent` above does apply to them. Light
                mode shows the 600 step and dark the 500, matching what
                `--primary` resolves to in each.
              */}
              <span
                aria-hidden="true"
                className={cn(
                  'block size-3.5 rounded-xs bg-accent-600 transition-transform duration-fast ease-standard dark:bg-accent-500',
                  isActive && 'scale-110',
                )}
              />
            </button>
          )
        })}
      </div>
    </div>
  )
}
