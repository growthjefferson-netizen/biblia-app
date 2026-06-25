// src/components/bible/VerseItem.jsx
import { useState, useRef, useEffect } from 'react'

export default function VerseItem({ verse, highlighted, annotation, onToggleHighlight, onSaveAnnotation }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [annotating, setAnnotating] = useState(false)
  const [noteText, setNoteText] = useState(annotation || '')
  const [saving, setSaving] = useState(false)
  const wrapRef = useRef(null)
  const textareaRef = useRef(null)

  // Sincroniza anotação externa
  useEffect(() => {
    setNoteText(annotation || '')
  }, [annotation])

  // Fecha menu ao clicar fora
  useEffect(() => {
    if (!menuOpen) return
    function handleOutsideClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleOutsideClick)
    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [menuOpen])

  // Foca no textarea ao abrir anotação
  useEffect(() => {
    if (annotating && textareaRef.current) {
      textareaRef.current.focus()
    }
  }, [annotating])

  function handleVerseClick() {
    setMenuOpen(v => !v)
  }

  function handleHighlight() {
    onToggleHighlight(verse.v)
    setMenuOpen(false)
  }

  function handleAnnotateOpen() {
    setAnnotating(true)
    setMenuOpen(false)
  }

  function handleNoteSave() {
    setSaving(true)
    onSaveAnnotation(verse.v, noteText)
    setTimeout(() => {
      setSaving(false)
      if (!noteText.trim()) setAnnotating(false)
    }, 600)
  }

  function handleNoteKeyDown(e) {
    if (e.key === 'Enter' && e.metaKey) handleNoteSave()
    if (e.key === 'Escape') setAnnotating(false)
  }

  const hasAnnotation = annotation && annotation.trim().length > 0

  return (
    <div ref={wrapRef} className="relative mb-0.5">

      {/* ── Floating menu ─────────────────────────────────────── */}
      {menuOpen && (
        <div
          className="absolute z-50 flex items-center gap-1 px-1 py-1.5 rounded-xl shadow-xl"
          style={{
            top: '-52px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#2D2D2D',
            whiteSpace: 'nowrap',
          }}
        >
          <button
            onClick={handleHighlight}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              fontFamily: "'Lora', serif",
              background: highlighted ? '#C8A96E' : 'rgba(200,169,110,0.18)',
              color: highlighted ? '#2D2D2D' : '#C8A96E',
            }}
          >
            ✦ {highlighted ? 'Remover' : 'Grifar'}
          </button>
          <button
            onClick={handleAnnotateOpen}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              fontFamily: "'Lora', serif",
              background: hasAnnotation ? 'rgba(74,93,78,0.25)' : 'rgba(74,93,78,0.15)',
              color: '#8B9E6E',
            }}
          >
            ✏ {hasAnnotation ? 'Editar nota' : 'Anotar'}
          </button>
          <button
            onClick={() => setMenuOpen(false)}
            className="px-2 py-1.5 rounded-lg text-sm transition-all"
            style={{ background: 'transparent', color: '#888' }}
          >
            ✕
          </button>
          {/* Arrow */}
          <div
            className="absolute"
            style={{
              bottom: -6,
              left: '50%',
              transform: 'translateX(-50%)',
              width: 12,
              height: 12,
              background: '#2D2D2D',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            }}
          />
        </div>
      )}

      {/* ── Verse row ─────────────────────────────────────────── */}
      <div
        onClick={handleVerseClick}
        className="flex gap-3 items-start px-3.5 py-2.5 rounded-lg cursor-pointer select-none transition-all duration-200"
        style={{
          background: highlighted ? 'rgba(200,169,110,0.2)' : 'transparent',
          borderLeft: `3px solid ${highlighted ? '#C8A96E' : 'transparent'}`,
        }}
      >
        <span
          className="text-xs font-bold pt-1 flex-shrink-0 w-5 text-right"
          style={{ color: '#4A5D4E', fontFamily: "'Lora', serif", opacity: 0.75 }}
        >
          {verse.v}
        </span>
        <span
          className="text-verse"
          style={{
            fontFamily: "'Lora', serif",
            color: '#2D2D2D',
            lineHeight: 1.8,
            letterSpacing: '0.01em',
          }}
        >
          {verse.text}
        </span>
        {hasAnnotation && !annotating && (
          <span className="flex-shrink-0 mt-1 text-xs" style={{ color: '#4A5D4E', opacity: 0.6 }}>
            📝
          </span>
        )}
      </div>

      {/* ── Annotation area ───────────────────────────────────── */}
      {(annotating || hasAnnotation) && (
        <div
          className="mx-3 mb-2 rounded-lg p-3"
          style={{
            marginLeft: '2.75rem',
            background: 'rgba(74,93,78,0.07)',
            borderLeft: '2px solid #4A5D4E',
          }}
        >
          {annotating ? (
            <>
              <textarea
                ref={textareaRef}
                value={noteText}
                onChange={e => setNoteText(e.target.value)}
                onKeyDown={handleNoteKeyDown}
                placeholder="Escreva sua reflexão sobre este versículo..."
                rows={3}
                className="w-full bg-transparent border-none outline-none resize-none text-sm leading-relaxed"
                style={{
                  fontFamily: "'Lora', serif",
                  color: '#2D2D2D',
                  fontSize: '0.875rem',
                }}
              />
              <div className="flex items-center justify-between mt-2 pt-2" style={{ borderTop: '1px solid rgba(74,93,78,0.15)' }}>
                <span className="text-xs" style={{ color: '#9E9E9E', fontFamily: "'Lora', serif" }}>
                  ⌘↵ para salvar
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setAnnotating(false)}
                    className="text-xs px-3 py-1 rounded-full"
                    style={{ color: '#9E9E9E', fontFamily: "'Lora', serif" }}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleNoteSave}
                    className="text-xs px-3 py-1 rounded-full font-semibold transition-all"
                    style={{
                      background: saving ? '#8B9E6E' : '#4A5D4E',
                      color: '#FDFBF7',
                      fontFamily: "'Lora', serif",
                    }}
                  >
                    {saving ? '✓ Salvo' : 'Salvar'}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div
              onClick={() => setAnnotating(true)}
              className="cursor-pointer"
            >
              <p
                className="text-sm leading-relaxed"
                style={{ fontFamily: "'Lora', serif", color: '#4A5D4E', fontStyle: 'italic' }}
              >
                {annotation}
              </p>
              <span className="text-xs mt-1 block" style={{ color: '#9E9E9E' }}>
                toque para editar
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
