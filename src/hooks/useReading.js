// src/hooks/useReading.js
// Gerencia o texto biblico do dia (via API+cache) + grifos + anotacoes + conclusao.
import { useState, useEffect, useCallback, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getPlanDay } from '@/data/readingPlan'
import { fetchPassages } from '@/lib/bibleApi'
import {
  toggleHighlight as fsToggle,
  saveAnnotation as fsAnnotate,
  getDayInteractions, completeDay as fsComplete,
  isDayCompleted as fsIsDayCompleted,
} from '@/lib/firestore'

export function useReading(day) {
  const { user, updateProfileLocally } = useAuth()
  const [chapters, setChapters] = useState([])
  const [highlights, setHighlights] = useState({})
  const [annotations, setAnnotations] = useState({})
  const [completed, setCompleted] = useState(false)
  const [loadingText, setLoadingText] = useState(true)
  const [error, setError] = useState(null)
  // Indices dos capitulos que a pessoa ja "leu" (passou e permaneceu)
  const [readChapters, setReadChapters] = useState({})
  const annTimers = useRef({})

  // Ao trocar de dia, zera o progresso de leitura dos capitulos
  useEffect(() => { setReadChapters({}); setCompleted(false) }, [day])

  const markChapterRead = useCallback((idx) => {
    setReadChapters((p) => (p[idx] ? p : { ...p, [idx]: true }))
  }, [])

  // Busca o texto biblico do dia
  useEffect(() => {
    let active = true
    setLoadingText(true); setError(null)
    const planDay = getPlanDay(day)
    fetchPassages(planDay.passages)
      .then((data) => { if (active) { setChapters(data); setLoadingText(false) } })
      .catch((e) => {
        if (active) {
          setError('Nao foi possivel carregar o texto deste dia.')
          setLoadingText(false)
        }
      })
    return () => { active = false }
  }, [day])

  // Carrega grifos/anotacoes do dia
  useEffect(() => {
    if (!user) return
    getDayInteractions(user.uid, day)
      .then(({ highlights: h, annotations: a }) => { setHighlights(h); setAnnotations(a) })
      .catch(() => {})
  }, [user, day])

  // Verifica se o dia JA foi concluido (persiste o estado ao voltar pra aba)
  useEffect(() => {
    if (!user) return
    let active = true
    fsIsDayCompleted(user.uid, day)
      .then((done) => { if (active && done) setCompleted(true) })
      .catch(() => {})
    return () => { active = false }
  }, [user, day])

  const toggleHL = useCallback((ref) => {
    const on = !highlights[ref]
    setHighlights((p) => ({ ...p, [ref]: on }))
    if (user) fsToggle(user.uid, day, ref, on).catch(() => {
      setHighlights((p) => ({ ...p, [ref]: !on }))
    })
  }, [highlights, user, day])

  const saveAnn = useCallback((ref, text) => {
    setAnnotations((p) => ({ ...p, [ref]: text }))
    if (!user) return
    clearTimeout(annTimers.current[ref])
    annTimers.current[ref] = setTimeout(() => {
      fsAnnotate(user.uid, day, ref, text).catch(() => {})
    }, 1200)
  }, [user, day])

  const finish = useCallback(async () => {
    if (completed) return null
    setCompleted(true)
    if (!user) return { newStreak: 1 }
    try {
      const r = await fsComplete(user.uid, day)
      if (!r.alreadyDone) {
        updateProfileLocally({
          streak: r.newStreak, longestStreak: r.newLongest,
          currentDay: r.nextDay,
          lastReadDate: r.lastReadDate,
          lastCompletedDay: r.lastCompletedDay,
        })
      }
      return r
    } catch (e) { setCompleted(false); throw e }
  }, [completed, user, day, updateProfileLocally])

  useEffect(() => () => Object.values(annTimers.current).forEach(clearTimeout), [])

  // Pode concluir quando todos os capitulos foram lidos (ou ja estava concluido)
  const totalChapters = chapters.length
  const readCount = Object.keys(readChapters).length
  const canComplete = completed || (totalChapters > 0 && readCount >= totalChapters)

  return { chapters, highlights, annotations, completed, loadingText, error,
    readChapters, markChapterRead, readCount, totalChapters, canComplete,
    toggleHighlight: toggleHL, saveAnnotation: saveAnn, completeDay: finish }
}
