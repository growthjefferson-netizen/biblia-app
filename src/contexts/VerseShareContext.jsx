import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { View } from 'react-native'
import { captureRef } from 'react-native-view-shot'
import * as Sharing from 'expo-sharing'
import VerseShareCard from '@/components/bible/VerseShareCard'

const VerseShareContext = createContext(null)

export function VerseShareProvider({ children }) {
  const [payload, setPayload] = useState(null)
  const cardRef = useRef(null)
  const resolverRef = useRef(null)

  const shareVerse = useCallback((data) => (
    new Promise((resolve) => {
      resolverRef.current = resolve
      setPayload(data)
    })
  ), [])

  useEffect(() => {
    if (!payload) return
    let cancelled = false

    const timer = setTimeout(async () => {
      if (cancelled) return
      try {
        const uri = await captureRef(cardRef, { format: 'png', quality: 1 })
        const available = await Sharing.isAvailableAsync()
        if (!available) {
          resolverRef.current?.({ ok: false, reason: 'Compartilhamento não disponível neste aparelho.' })
        } else {
          await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Compartilhar versículo' })
          resolverRef.current?.({ ok: true })
        }
      } catch {
        resolverRef.current?.({ ok: false, reason: 'Não foi possível gerar a imagem.' })
      } finally {
        if (!cancelled) { setPayload(null); resolverRef.current = null }
      }
    }, 150)

    return () => { cancelled = true; clearTimeout(timer) }
  }, [payload])

  return (
    <VerseShareContext.Provider value={shareVerse}>
      {children}
      {payload && (
        <View style={styles.offscreen} pointerEvents="none">
          <VerseShareCard ref={cardRef} {...payload} />
        </View>
      )}
    </VerseShareContext.Provider>
  )
}

export function useVerseShare() {
  const ctx = useContext(VerseShareContext)
  if (!ctx) throw new Error('useVerseShare deve ser usado dentro de VerseShareProvider')
  return ctx
}

const styles = {
  offscreen: { position: 'absolute', top: 0, left: 0, opacity: 0.02, zIndex: -1 },
}
