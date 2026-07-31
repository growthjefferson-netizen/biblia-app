// src/contexts/ThemeContext.jsx
import { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { palettes } from '@/theme/tokens'

const THEME_KEY = 'ed-theme'
const ThemeContext = createContext(null)

export function ThemeProvider({ children }) {
  const [scheme, setScheme] = useState('light')
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((saved) => {
      if (saved === 'dark' || saved === 'light') setScheme(saved)
      setLoaded(true)
    })
  }, [])

  function toggle() {
    setScheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark'
      AsyncStorage.setItem(THEME_KEY, next).catch(() => {})
      return next
    })
  }

  const value = { scheme, isDark: scheme === 'dark', toggle, colors: palettes[scheme], loaded }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme fora do ThemeProvider')
  return ctx
}
