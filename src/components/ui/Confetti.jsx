// src/components/ui/Confetti.jsx
import { useEffect, useRef } from 'react'

const COLORS = ['#4A5D4E', '#8B9E6E', '#C8A96E', '#D4B896', '#6B7C63', '#A0522D', '#FDFBF7']

export default function Confetti({ active }) {
  const containerRef = useRef(null)

  useEffect(() => {
    if (!active || !containerRef.current) return

    const container = containerRef.current
    const pieces = 80

    for (let i = 0; i < pieces; i++) {
      const el = document.createElement('div')
      const size = 5 + Math.random() * 9
      const color = COLORS[Math.floor(Math.random() * COLORS.length)]
      const left = Math.random() * 100
      const delay = Math.random() * 1.2
      const duration = 2 + Math.random() * 1.5
      const rotate = Math.random() * 360
      const isRect = Math.random() > 0.4

      el.style.cssText = `
        position: absolute;
        left: ${left}%;
        top: -20px;
        width: ${isRect ? size : size * 0.6}px;
        height: ${isRect ? size * 0.45 : size * 0.6}px;
        background: ${color};
        border-radius: ${isRect ? '2px' : '50%'};
        transform: rotate(${rotate}deg);
        animation: confettiFall ${duration}s ease-in ${delay}s forwards;
        opacity: 0;
        pointer-events: none;
      `
      container.appendChild(el)
    }

    const timer = setTimeout(() => {
      if (container) container.innerHTML = ''
    }, 4000)

    return () => {
      clearTimeout(timer)
      if (container) container.innerHTML = ''
    }
  }, [active])

  if (!active) return null

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none overflow-hidden"
      style={{ zIndex: 9999 }}
    />
  )
}
