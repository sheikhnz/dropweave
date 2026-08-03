/**
 * Theme vocabulary shared by the provider, the hook, and the anti-flash script
 * in `index.html`. The tuples double as runtime validators and as the source of
 * the union types, so adding an accent means touching exactly one line here plus
 * one ramp in `tokens.css`.
 */

export const THEME_MODES = ['light', 'dark', 'system'] as const

export type ThemeMode = (typeof THEME_MODES)[number]

export const ACCENT_COLORS = ['blue', 'emerald', 'violet', 'orange'] as const

export type AccentColor = (typeof ACCENT_COLORS)[number]

/** What the UI actually renders as, once `system` has been resolved against the OS. */
export type ResolvedTheme = 'light' | 'dark'

export const DEFAULT_THEME_MODE: ThemeMode = 'system'

export const DEFAULT_ACCENT_COLOR: AccentColor = 'blue'

export const THEME_STORAGE_KEY = 'dropweave.theme'

export const ACCENT_STORAGE_KEY = 'dropweave.accent'
