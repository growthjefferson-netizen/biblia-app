import VerseItem from './VerseItem'

function SkeletonReader() {
  return (
    <div className="mx-4 mb-4 rounded-3xl p-5" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)' }}>
      {[...Array(8)].map((_, i) => (
        <div key={i} className="flex gap-3 mb-4 animate-pulse">
          <div className="w-4 h-4 rounded" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }} />
          <div className="flex-1 space-y-2">
            <div className="h-3 rounded" style={{ background:'rgba(var(--pd-green-rgb),0.1)', width:'95%' }} />
            <div className="h-3 rounded" style={{ background:'rgba(var(--pd-green-rgb),0.1)', width:'80%' }} />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function BibleReader({ chapters, loading, error, fontScale=1, highlights, annotations, onToggleHighlight, onSaveAnnotation }) {
  if (loading) return <SkeletonReader />
  if (error) {
    return (
      <div className="mx-4 mb-4 rounded-3xl p-6 text-center" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-brown-rgb),0.2)' }}>
        <div className="text-3xl mb-2">📖</div>
        <p className="text-sm" style={{ fontFamily:"'Lora',serif", color:'var(--pd-brown)' }}>{error}</p>
      </div>
    )
  }
  return (
    <div className="mx-4 mb-4">
      <div className="flex items-center justify-between mb-3 px-1">
        <div className="flex items-center gap-2">
          <div className="w-0.5 h-4 rounded-full" style={{ background:'var(--pd-green)' }} />
          <span className="text-xs font-bold tracking-widest uppercase" style={{ color:'var(--pd-green)' }}>Leitura Cronologica</span>
        </div>
        <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background:'rgba(var(--pd-green-rgb),0.1)', color:'var(--pd-green)' }}>ACF</span>
      </div>
      <div className="rounded-3xl overflow-hidden" style={{ background:'var(--pd-surface)', border:'1px solid rgba(var(--pd-green-rgb),0.1)', boxShadow:'0 2px 20px rgba(var(--pd-text-rgb),0.05)' }}>
        {chapters.map((ch, idx) => (
          <div key={idx}>
            <div className="px-4 pt-4 pb-3" style={{ borderBottom:'1px solid rgba(var(--pd-green-rgb),0.08)' }}>
              <h2 className="font-bold" style={{ fontFamily:"'Lora',serif", color:'var(--pd-text)', fontStyle:'italic', fontSize:`${1.125*fontScale}rem` }}>{ch.book} {ch.chapter}</h2>
            </div>
            <div className="py-2 px-1" style={{ fontSize:`${fontScale}rem` }}>
              {ch.verses.map((v) => {
                const ref = `${ch.abbrev}${ch.chapter}_${v.v}`
                return <VerseItem key={ref} verse={v} verseRef={ref} reference={`${ch.book} ${ch.chapter}:${v.v}`}
                  highlighted={!!highlights[ref]} annotation={annotations[ref]}
                  onToggleHighlight={onToggleHighlight} onSaveAnnotation={onSaveAnnotation} />
              })}
            </div>
            {idx < chapters.length-1 && (
              <div className="flex items-center gap-3 px-4 py-3">
                <div className="flex-1 h-px" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }} />
                <span className="text-xs" style={{ color:'var(--pd-gold)' }}>✦</span>
                <div className="flex-1 h-px" style={{ background:'rgba(var(--pd-green-rgb),0.1)' }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
