// src/hooks/useReading.js
// Hook central da tela de leitura.
// Gerencia: grifos, anotações, conclusão do dia, sincronização com Firebase.

import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import {
  toggleHighlight as fsToggleHighlight,
  saveAnnotation as fsSaveAnnotation,
  getDayInteractions,
  completeDay as fsCompleteDay,
} from '@/lib/firestore'

export function useReading(day) {
  const { user, updateProfileLocally } = useAuth()

  // ── Estado de interações ─────────────────────────────────────────
  const [highlights, setHighlights] = useState({})
  const [annotations, setAnnotations] = useState({})
  const [completed, setCompleted] = useState(false)
  const [loading, setLoading] = useState(true)

  // ── Debounce ref para anotações (evita writes excessivos) ─────────
  const annotationTimer = useRef({})

  // ── Carrega dados do Firebase ao montar ─────────────────────────
  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }

    async function load() {
      setLoading(true)
      try {
        const { highlights: hl, annotations: an } = await getDayInteractions(user.uid, day)
        setHighlights(hl)
        setAnnotations(an)
      } catch (err) {
        console.error('Erro ao carregar interações:', err)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [user, day])

  // ── Toggle grifo ─────────────────────────────────────────────────
  const toggleHighlight = useCallback((verseNum) => {
    const isNowHighlighted = !highlights[verseNum]

    // Atualização otimista (UI reage imediatamente)
    setHighlights(prev => ({ ...prev, [verseNum]: isNowHighlighted }))

    // Sincroniza com Firebase em background
    if (user) {
      fsToggleHighlight(user.uid, day, verseNum, isNowHighlighted).catch(() => {
        // Reverte em caso de erro
        setHighlights(prev => ({ ...prev, [verseNum]: !isNowHighlighted }))
      })
    }
  }, [highlights, user, day])

  // ── Salvar anotação (com debounce de 1.5s) ──────────────────────
  const saveAnnotation = useCallback((verseNum, text) => {
    // Atualiza estado local imediatamente
    setAnnotations(prev => ({ ...prev, [verseNum]: text }))

    if (!user) return

    // Cancela o timer anterior para este versículo
    if (annotationTimer.current[verseNum]) {
      clearTimeout(annotationTimer.current[verseNum])
    }

    // Agenda o save com debounce
    annotationTimer.current[verseNum] = setTimeout(() => {
      fsSaveAnnotation(user.uid, day, verseNum, text).catch(console.error)
    }, 1500)
  }, [user, day])

  // ── Concluir leitura do dia ──────────────────────────────────────
  const completeDay = useCallback(async () => {
    if (completed) return null

    setCompleted(true)

    if (!user) {
      // Modo demo sem login
      return { newStreak: 1 }
    }

    try {
      const result = await fsCompleteDay(user.uid, day)
      if (!result.alreadyDone) {
        updateProfileLocally(prev => ({
          streak: result.newStreak,
          longestStreak: result.newLongest,
          currentDay: result.nextDay,
          lastReadDate: result.lastReadDate,
          totalDaysRead: (prev?.totalDaysRead || 0) + 1,
        }))
      }
      return result
    } catch (err) {
      console.error('Erro ao concluir dia:', err)
      setCompleted(false)
      throw err
    }
  }, [completed, user, day, updateProfileLocally])

  // ── Cleanup dos timers ao desmontar ─────────────────────────────
  useEffect(() => {
    return () => {
      Object.values(annotationTimer.current).forEach(clearTimeout)
    }
  }, [])

  return {
    highlights,
    annotations,
    completed,
    loading,
    toggleHighlight,
    saveAnnotation,
    completeDay,
  }
}
