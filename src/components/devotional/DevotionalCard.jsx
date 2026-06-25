// src/components/devotional/DevotionalCard.jsx
import { useState } from 'react'
import FocusOverlay from '@/components/ui/FocusOverlay'

export default function DevotionalCard({ devotional }) {
  const [open, setOpen] = useState(false)

  if (!devotional) return null

  return (
    <div className="mx-4 mb-5">
      {/* Section header */}
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className="w-0.5 h-4 rounded-full" style={{ background: '#C8A96E' }} />
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: '#4A5D4E' }}>
          Devocional de Hoje
        </span>
      </div>

      {/* Card compacto — clicável */}
      <button
        onClick={() => setOpen(true)}
        className="w-full text-left rounded-3xl overflow-hidden relative transition-transform active:scale-[0.98]"
        style={{
          background: 'linear-gradient(135deg, #f5f0e8 0%, #ede4d3 100%)',
          border: '1px solid rgba(200,169,110,0.25)',
          boxShadow: '0 4px 24px rgba(74,93,78,0.08)',
          cursor: 'pointer',
        }}
      >
        <div className="p-5">
          {/* Author row */}
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center text-base flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #4A5D4E, #6B7C63)', color: '#FDFBF7' }}
            >
              ✝
            </div>
            <div>
              <p className="text-sm font-bold" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
                {devotional.author}
              </p>
              <p className="text-xs" style={{ fontFamily: "'Lora', serif", color: '#4A5D4E', opacity: 0.8 }}>
                {devotional.source} · {devotional.year}
              </p>
            </div>
          </div>

          {/* Verse reference */}
          <div
            className="mb-3 px-3 py-2 rounded-lg text-xs italic"
            style={{
              background: 'rgba(200,169,110,0.15)',
              fontFamily: "'Lora', serif",
              color: '#6B4C1E',
              borderLeft: '2px solid #C8A96E',
            }}
          >
            {devotional.verse}
          </div>

          {/* Title */}
          <h3 className="text-base font-bold mb-3 italic" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
            "{devotional.title}"
          </h3>

          {/* Preview text (primeiras linhas) */}
          <div
            className="text-sm leading-relaxed"
            style={{
              fontFamily: "'Lora', serif",
              color: '#2D2D2D',
              opacity: 0.92,
              maxHeight: '4.8rem',
              overflow: 'hidden',
              maskImage: 'linear-gradient(180deg, #000 60%, transparent)',
              WebkitMaskImage: 'linear-gradient(180deg, #000 60%, transparent)',
            }}
          >
            {devotional.body.split('\n\n')[0]}
          </div>

          {/* Call to open */}
          <div className="flex items-center gap-1.5 mt-3">
            <span className="text-xs font-bold" style={{ color: '#4A5D4E', fontFamily: "'Lora', serif" }}>
              Ler devocional completo
            </span>
            <span style={{ color: '#C8A96E' }}>→</span>
          </div>
        </div>
      </button>

      {/* ── Tela cheia de foco ──────────────────────────────── */}
      <FocusOverlay
        open={open}
        onClose={() => setOpen(false)}
        label="Devocional de Hoje"
        title={devotional.author}
        accent="#C8A96E"
      >
        <div className="px-5 pt-5" style={{ paddingBottom: 'calc(64px + env(safe-area-inset-bottom))' }}>
          {/* Author */}
          <div className="flex items-center gap-3 mb-5">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-lg flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #4A5D4E, #6B7C63)', color: '#FDFBF7' }}
            >
              ✝
            </div>
            <div>
              <p className="text-base font-bold" style={{ fontFamily: "'Lora', serif", color: '#2D2D2D' }}>
                {devotional.author}
              </p>
              <p className="text-xs" style={{ fontFamily: "'Lora', serif", color: '#4A5D4E', opacity: 0.8 }}>
                {devotional.source} · {devotional.year}
              </p>
            </div>
          </div>

          {/* Verse */}
          <div
            className="mb-5 px-4 py-3 rounded-xl text-sm italic"
            style={{
              background: 'rgba(200,169,110,0.15)',
              fontFamily: "'Lora', serif",
              color: '#6B4C1E',
              borderLeft: '3px solid #C8A96E',
            }}
          >
            {devotional.verse}
          </div>

          {/* Title */}
          <h2
            className="text-xl font-bold mb-4 italic"
            style={{ fontFamily: "'Lora', serif", color: '#2D2D2D', lineHeight: 1.3 }}
          >
            "{devotional.title}"
          </h2>

          {/* Full body */}
          <div
            className="leading-relaxed"
            style={{ fontFamily: "'Lora', serif", color: '#2D2D2D', fontSize: '1.0625rem', lineHeight: 1.8 }}
          >
            {devotional.body.split('\n\n').map((paragraph, i) => (
              <p key={i} className={i > 0 ? 'mt-4' : ''}>
                {paragraph}
              </p>
            ))}
          </div>

          {/* Prayer */}
          {devotional.prayer && (
            <div
              className="mt-6 p-4 rounded-2xl text-sm italic leading-relaxed"
              style={{
                background: 'rgba(74,93,78,0.08)',
                fontFamily: "'Lora', serif",
                color: '#4A5D4E',
                borderLeft: '3px solid #4A5D4E',
              }}
            >
              🙏 <strong>Oração:</strong> {devotional.prayer}
            </div>
          )}
        </div>
      </FocusOverlay>
    </div>
  )
}
