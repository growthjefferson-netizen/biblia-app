import { useEffect, useRef } from 'react'
const COLORS = ['#4A5D4E','#8B9E6E','#C8A96E','#D4B896','#6B7C63','#A0522D','#FDFBF7']

export default function Confetti({ active }) {
  const ref = useRef(null)
  useEffect(() => {
    if (!active || !ref.current) return
    const c = ref.current
    for (let i = 0; i < 90; i++) {
      const el = document.createElement('div')
      const s = 5 + Math.random()*9
      const rect = Math.random() > 0.4
      el.style.cssText = `position:absolute;left:${Math.random()*100}%;top:-20px;width:${rect?s:s*0.6}px;height:${rect?s*0.45:s*0.6}px;background:${COLORS[i%COLORS.length]};border-radius:${rect?'2px':'50%'};transform:rotate(${Math.random()*360}deg);animation:confettiFall ${2+Math.random()*1.5}s ease-in ${Math.random()*1.2}s forwards;opacity:0;pointer-events:none;`
      c.appendChild(el)
    }
    const t = setTimeout(() => { if (c) c.innerHTML = '' }, 4200)
    return () => { clearTimeout(t); if (c) c.innerHTML = '' }
  }, [active])
  if (!active) return null
  return <div ref={ref} className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 9999 }} />
}
