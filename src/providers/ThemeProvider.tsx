import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { ThemeContext } from '@/providers/themeContext'
import type { ThemeContextValue } from '@/providers/themeContext'
import {
  ACCENT_COLORS,
  ACCENT_STORAGE_KEY,
  DEFAULT_ACCENT_COLOR,
  DEFAULT_THEME_MODE,
  THEME_MODES,
  THEME_STORAGE_KEY,
} from '@/types/theme'
import type { AccentColor, ResolvedTheme, ThemeMode } from '@/types/theme'

const DARK_MEDIA_QUERY = '(prefers-color-scheme: dark)'
const DARK_CLASS = 'dark'
const ACCENT_ATTRIBUTE = 'data-accent'

/**
 * Storage can throw outright in Safari private browsing and in sandboxed
 * iframes, so every access is guarded. A theme preference is not worth taking
 * the whole app down for.
 */
const readStoredValue = <TValue extends string>({
  key,
  allowed,
  fallback,
}: {
  key: string
  allowed: readonly TValue[]
  fallback: TValue
}): TValue => {
  try {
    const stored = window.localStorage.getItem(key)
    return allowed.includes(stored as TValue) ? (stored as TValue) : fallback
  } catch {
    return fallback
  }
}

const writeStoredValue = ({
  key,
  value,
}: {
  key: string
  value: string
}): void => {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* Preference simply will not persist. */
  }
}

const prefersDark = (): boolean => window.matchMedia(DARK_MEDIA_QUERY).matches

const resolveTheme = ({ mode }: { mode: ThemeMode }): ResolvedTheme => {
  if (mode === 'system') return prefersDark() ? 'dark' : 'light'
  return mode
}

/**
 * Writes the resolved theme onto `<html>`. `color-scheme` is set alongside the
 * class so native widgets — scrollbars, form controls, the space around the
 * viewport — follow the theme too.
 */
const applyResolvedTheme = ({
  resolvedTheme,
}: {
  resolvedTheme: ResolvedTheme
}): void => {
  const root = document.documentElement
  root.classList.toggle(DARK_CLASS, resolvedTheme === 'dark')
  root.style.colorScheme = resolvedTheme
}

const applyAccent = ({ accent }: { accent: AccentColor }): void => {
  document.documentElement.setAttribute(ACCENT_ATTRIBUTE, accent)
}

type ThemeProviderProps = {
  children: ReactNode
}

/**
 * Owns theme mode and accent, mirrors both onto `<html>`, and persists them.
 *
 * State is seeded straight from storage during the first render rather than in
 * an effect, which keeps it in agreement with the inline script in `index.html`
 * that already applied the same values before paint.
 */
export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [mode, setModeState] = useState<ThemeMode>(() =>
    readStoredValue({
      key: THEME_STORAGE_KEY,
      allowed: THEME_MODES,
      fallback: DEFAULT_THEME_MODE,
    }),
  )

  const [accent, setAccentState] = useState<AccentColor>(() =>
    readStoredValue({
      key: ACCENT_STORAGE_KEY,
      allowed: ACCENT_COLORS,
      fallback: DEFAULT_ACCENT_COLOR,
    }),
  )

  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() =>
    resolveTheme({ mode }),
  )

  useEffect(() => {
    const next = resolveTheme({ mode })
    setResolvedTheme(next)
    applyResolvedTheme({ resolvedTheme: next })
  }, [mode])

  useEffect(() => {
    applyAccent({ accent })
  }, [accent])

  /**
   * Only tracks the OS while the user has actually asked for `system`. An
   * explicit light or dark choice should not be overridden when they change
   * their machine's appearance.
   */
  useEffect(() => {
    if (mode !== 'system') return

    const query = window.matchMedia(DARK_MEDIA_QUERY)

    const handleChange = (event: MediaQueryListEvent) => {
      const next: ResolvedTheme = event.matches ? 'dark' : 'light'
      setResolvedTheme(next)
      applyResolvedTheme({ resolvedTheme: next })
    }

    query.addEventListener('change', handleChange)
    return () => query.removeEventListener('change', handleChange)
  }, [mode])

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next)
    writeStoredValue({ key: THEME_STORAGE_KEY, value: next })
  }, [])

  const setAccent = useCallback((next: AccentColor) => {
    setAccentState(next)
    writeStoredValue({ key: ACCENT_STORAGE_KEY, value: next })
  }, [])

  const toggleMode = useCallback(() => {
    setModeState((current) => {
      const next: ThemeMode =
        resolveTheme({ mode: current }) === 'dark' ? 'light' : 'dark'
      writeStoredValue({ key: THEME_STORAGE_KEY, value: next })
      return next
    })
  }, [])

  const value = useMemo<ThemeContextValue>(
    () => ({ mode, resolvedTheme, accent, setMode, setAccent, toggleMode }),
    [mode, resolvedTheme, accent, setMode, setAccent, toggleMode],
  )

  return <ThemeContext value={value}>{children}</ThemeContext>
}
