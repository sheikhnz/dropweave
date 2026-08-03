import { createContext } from 'react'
import type { AccentColor, ResolvedTheme, ThemeMode } from '@/types/theme'

/**
 * Kept in its own module so `ThemeProvider.tsx` exports a component and nothing
 * else, which is what the `react/only-export-components` lint rule wants.
 */

export type ThemeContextValue = {
  /** The user's stated preference, which may be `system`. */
  mode: ThemeMode
  /** The preference after `system` has been resolved against the OS setting. */
  resolvedTheme: ResolvedTheme
  accent: AccentColor
  setMode: (mode: ThemeMode) => void
  setAccent: (accent: AccentColor) => void
  /** Flips between light and dark, collapsing `system` to its opposite. */
  toggleMode: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)
