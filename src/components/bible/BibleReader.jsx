// src/components/bible/BibleReader.jsx
import { useState } from 'react'
import VerseItem from './VerseItem'
import FocusOverlay from '@/components/ui/FocusOverlay'

export default function BibleReader({ passages, highlights, annotations, onToggleHighlight, onSaveAnnotation }) {
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState(0)

  if (!passages || passages.length === 0) return null

  const passage = passages[activeTab] || passages[0]

  // Resumo dos capítulos: "Gênesis 1–2"
  const first = passages[0]
  const last = passages[passages.length - 1]
  const rangeLabel = passages.length > 1
    ? `${first.book} ${first.chapter}–${last.chapter}`
    : `${first.book} ${first.chapter}`

  const totalVerses = passages.reduce((sum, p) => sum + p.verses.length, 0)
  const previewVerse = first.verses[0]

  function openReader() {
    setActiveTab(0)
    setOpen(true)
  }

  return (
    <div className="mx-4 mb-4">
      {/* Section header */}
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-0.5 h-4 rounded-full" style={{ background: '#4A5D4E' }} />
          <span className="text-xs font-bold tracking-widest uppercase" style={{ color: '#4A5D4E' }}>
            Leitura Cronológica
          </span>
        </div>
        <span
          className="text-xs px-3 py-1 rounded-full font-semibold"
          style={{ background: 'rgba(74,93,78,0.1)', color: '#4A5D4E' }}
        >
          ACF
        </span>
      </div>

      {/* Card compacto — clicável */}
      <button
        onClick={openReader}
        className="w-full text-left rounded-3xl overflow-hidden relative transition-transform active:scale-[0.98]"
        style={{
          background: '#FFFFFF',
          border: '1px solid rgba(74,93,78,0.1)',
          boxShadow: '0 2px 20px rgba(45,45,45,0.05)',
          cursor: 'pointer',
        }}
      >
        <div className="p-5">
          <div className="flex items-center justify-between mb-3">
            <h2
              className="text-xl font-bold italic"
              style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}
            >
              {rangeLabel}
            </h2>
            <span
              className="text-xs px-2.5 py-1 rounded-full font-semibold flex-shrink-0"
              style={{ background: 'rgba(74,93,78,0.08)', color: '#6B7C63', fontFamily: "'Lora', serif" }}
            >
              {totalVerses} versículos
            </span>
          </div>

          {/* Preview do primeiro versículo */}
          {previewVerse && (
            <p
              className="text-sm leading-relaxed"
              style={{
                fontFamily: "'Lora', serif",
                color: '#2D2D2D',
                opacity: 0.85,
                maxHeight: '4.8rem',
                overflow: 'hidden',
                maskImage: 'linear-gradient(180deg, #000 55%, transparent)',
                WebkitMaskImage: 'linear-gradient(180deg, #000 55%, transparent)',
              }}
            >
              <span className="font-bold" style={{ color: '#4A5D4E', opacity: 0.75 }}>
                {previewVerse.v}{' '}
              </span>
              {previewVerse.text}
            </p>
          )}

          {/* Call to open */}
          <div className="flex items-center gap-1.5 mt-3">
            <span className="text-xs font-bold" style={{ color: '#4A5D4E', fontFamily: "'Lora', serif" }}>
              Abrir leitura
            </span>
            <span style={{ color: '#C8A96E' }}>→</span>
          </div>
        </div>
      </button>

      {/* ── Tela cheia de leitura ───────────────────────────── */}
      <FocusOverlay
        open={open}
        onClose={() => setOpen(false)}
        label="Leitura Cronológica · ACF"
        title={rangeLabel}
        accent="#4A5D4E"
      >
        {/* Tabs */}
        {passages.length > 1 && (
          <div
            className="flex gap-2 mx-4 mt-4 mb-1 p-1 rounded-2xl sticky top-0 z-10"
            style={{ background: 'rgba(245,240,232,0.95)', backdropFilter: 'blur(8px)' }}
          >
            {passages.map((p, idx) => (
              <button
                key={idx}
                onClick={() => setActiveTab(idx)}
                className="flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-200"
                style={{
                  fontFamily: "'Lora', serif",
                  fontSize: '0.8rem',
                  border: 'none',
                  cursor: 'pointer',
                  background: activeTab === idx ? '#4A5D4E' : 'transparent',
                  color: activeTab === idx ? '#FDFBF7' : '#6B7C63',
                  boxShadow: activeTab === idx ? '0 2px 8px rgba(74,93,78,0.25)' : 'none',
                }}
              >
                {p.book} {p.chapter}
              </button>
            ))}
          </div>
        )}

        {/* Chapter header */}
        <div className="px-5 pt-4 pb-2">
          <h2
            className="text-2xl font-bold italic"
            style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}
          >
            {passage.book} {passage.chapter}
          </h2>
          <p className="text-xs mt-1" style={{ color: '#6B7C63', fontFamily: "'Lora', serif" }}>
            Toque em um versículo para grifar ou anotar
          </p>
        </div>

        {/* Verses */}
        <div className="px-3 pb-4">
          {passage.verses.map(verse => {
            const refKey = `${passage.slug || passage.book}-${passage.chapter}-${verse.v}`
            return (
              <VerseItem
                key={refKey}
                verse={verse}
                highlighted={!!highlights[refKey]}
                annotation={annotations[refKey]}
                onToggleHighlight={() => onToggleHighlight(refKey)}
                onSaveAnnotation={(_, text) => onSaveAnnotation(refKey, text)}
              />
            )
          })}
        </div>

        {/* Navegação entre capítulos */}
        {passages.length > 1 && (
          <div className="flex items-center justify-between px-5 pb-6">
            <button
              onClick={() => setActiveTab(i => Math.max(0, i - 1))}
              disabled={activeTab === 0}
              className="text-sm font-semibold px-4 py-2 rounded-full transition-all"
              style={{
                fontFamily: "'Lora', serif",
                background: activeTab === 0 ? 'transparent' : 'rgba(74,93,78,0.08)',
                color: activeTab === 0 ? 'transparent' : '#4A5D4E',
                border: 'none',
                cursor: activeTab === 0 ? 'default' : 'pointer',
              }}
            >
              ← Anterior
            </button>

            <div className="flex gap-1.5">
              {passages.map((_, idx) => (
                <div
                  key={idx}
                  onClick={() => setActiveTab(idx)}
                  className="rounded-full cursor-pointer transition-all duration-200"
                  style={{
                    width: activeTab === idx ? 20 : 6,
                    height: 6,
                    background: activeTab === idx ? '#4A5D4E' : 'rgba(74,93,78,0.25)',
                  }}
                />
              ))}
            </div>

            <button
              onClick={() => setActiveTab(i => Math.min(passages.length - 1, i + 1))}
              disabled={activeTab === passages.length - 1}
              className="text-sm font-semibold px-4 py-2 rounded-full transition-all"
              style={{
                fontFamily: "'Lora', serif",
                background: activeTab === passages.length - 1 ? 'transparent' : 'rgba(74,93,78,0.08)',
                color: activeTab === passages.length - 1 ? 'transparent' : '#4A5D4E',
                border: 'none',
                cursor: activeTab === passages.length - 1 ? 'default' : 'pointer',
              }}
            >
              Próximo →
            </button>
          </div>
        )}
      </FocusOverlay>
    </div>
  )
}
