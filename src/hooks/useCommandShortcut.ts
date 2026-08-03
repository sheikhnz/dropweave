import { useEffect } from 'react'

const DEFAULT_SHORTCUT_KEY = 'k'

type UseCommandShortcutOptions = {
  onTrigger: () => void
  /** Single character, compared case-insensitively. */
  key?: string
  enabled?: boolean
}

/**
 * Binds the platform's palette shortcut: Cmd+K on macOS, Ctrl+K elsewhere.
 *
 * `metaKey || ctrlKey` covers both without sniffing the user agent. The default
 * is suppressed because Ctrl+K is the browser's own search-bar focus shortcut on
 * some platforms, and the palette should win inside the app.
 */
export const useCommandShortcut = ({
  onTrigger,
  key = DEFAULT_SHORTCUT_KEY,
  enabled = true,
}: UseCommandShortcutOptions): void => {
  useEffect(() => {
    if (!enabled) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== key.toLowerCase()) return
      if (!event.metaKey && !event.ctrlKey) return

      event.preventDefault()
      onTrigger()
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [key, enabled, onTrigger])
}
