import { useState, useEffect } from 'react'

// Modo escuro: guarda a preferencia e aplica no <html data-theme="dark">
const THEME_KEY = 'pd-theme'

export function useTheme() {
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'light')

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  return { theme, isDark: theme === 'dark', toggle: () => setTheme((t) => (t === 'dark' ? 'light' : 'dark')) }
}

// Aplica o tema salvo logo no boot (antes do React montar), evitando "flash"
export function applySavedTheme() {
  const saved = localStorage.getItem(THEME_KEY)
  if (saved) document.documentElement.dataset.theme = saved
}
