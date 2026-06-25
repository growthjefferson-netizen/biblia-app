// src/hooks/useStreak.js
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'

export function useStreak() {
  const { profile } = useAuth()
  const [animating, setAnimating] = useState(false)
  const [displayStreak, setDisplayStreak] = useState(0)

  useEffect(() => {
    if (profile?.streak !== undefined) {
      setDisplayStreak(profile.streak)
    }
  }, [profile?.streak])

  function triggerAnimation(newValue) {
    setAnimating(true)
    setDisplayStreak(newValue)
    setTimeout(() => setAnimating(false), 800)
  }

  // Verifica se o usuário leu hoje
  const today = new Date().toISOString().split('T')[0]
  const readToday = profile?.lastReadDate === today

  // Classifica a ofensiva
  const streakLevel =
    displayStreak >= 30 ? 'legend' :
    displayStreak >= 14 ? 'fire' :
    displayStreak >= 7  ? 'warm' :
    displayStreak >= 3  ? 'start' : 'new'

  const streakEmoji =
    streakLevel === 'legend' ? '🏆' :
    streakLevel === 'fire'   ? '🔥' :
    streakLevel === 'warm'   ? '✨' :
    streakLevel === 'start'  ? '⚡' : '🌱'

  const streakMessage =
    streakLevel === 'legend' ? 'Lenda da fé!' :
    streakLevel === 'fire'   ? 'Em chamas!' :
    streakLevel === 'warm'   ? 'Consistente!' :
    streakLevel === 'start'  ? 'Bom início!' : 'Começando'

  return {
    streak: displayStreak,
    animating,
    readToday,
    streakLevel,
    streakEmoji,
    streakMessage,
    triggerAnimation,
    longestStreak: profile?.longestStreak || 0,
    totalDaysRead: profile?.totalDaysRead || 0,
  }
}
