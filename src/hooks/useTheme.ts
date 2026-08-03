import { useContext } from 'react'
import { ThemeContext } from '@/providers/themeContext'
import type { ThemeContextValue } from '@/providers/themeContext'

const THEME_PROVIDER_MISSING_MESSAGE =
  'useTheme must be called from inside a <ThemeProvider>. Wrap the app root in src/main.tsx.'

/**
 * Reads theme mode and accent, plus the setters for both.
 *
 * Throws instead of falling back to a default so a missing provider surfaces at
 * the point of use rather than as a silently unthemed subtree.
 */
export const useTheme = (): ThemeContextValue => {
  const context = useContext(ThemeContext)

  if (context === null) {
    throw new Error(THEME_PROVIDER_MISSING_MESSAGE)
  }

  return context
}
