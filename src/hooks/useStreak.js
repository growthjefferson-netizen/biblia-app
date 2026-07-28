// src/hooks/useStreak.js
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'

export function useStreak() {
  const { profile } = useAuth()
  const [animating, setAnimating] = useState(false)
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (profile?.streak !== undefined) setDisplay(profile.streak)
  }, [profile?.streak])

  function trigger(val) {
    setAnimating(true); setDisplay(val)
    setTimeout(() => setAnimating(false), 800)
  }

  const level = display >= 30 ? 'legend' : display >= 14 ? 'fire'
    : display >= 7 ? 'warm' : display >= 3 ? 'start' : 'new'
  const emoji = { legend:'🏆', fire:'🔥', warm:'✨', start:'⚡', new:'🌱' }[level]
  const message = { legend:'Lenda da fe!', fire:'Em chamas!', warm:'Consistente!', start:'Bom inicio!', new:'Comecando' }[level]

  return {
    streak: display, animating, trigger, emoji, message, level,
    longestStreak: profile?.longestStreak || 0,
    totalDaysRead: profile?.totalDaysRead || 0,
  }
}
