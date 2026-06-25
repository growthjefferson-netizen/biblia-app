// src/hooks/useBibleText.js
// Carrega o texto bíblico do dia a partir da API (com cache).
import { useState, useEffect } from 'react'
import { fetchDayPassages } from '@/lib/bibleApi'

export function useBibleText(day) {
  const [passages, setPassages] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    fetchDayPassages(day)
      .then(result => {
        if (!cancelled) setPassages(result)
      })
      .catch(err => {
        console.error('Erro ao carregar texto bíblico:', err)
        if (!cancelled) setError(err)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [day])

  return { passages, loading, error }
}
