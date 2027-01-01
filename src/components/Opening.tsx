'use client'
import { useEffect } from 'react'

/** Runs before the page is drawn, so returning visitors never see a flash of the curtain. */
export const openingScript = `try{if(location.pathname==='/'&&!localStorage.getItem('ads-opened')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('opening')}}catch(e){}`

/** The yellow curtain. It plays on a visitor's first visit only, and any key, tap or scroll skips it. */
export function Curtain() {
  useEffect(() => {
    const root = document.documentElement
    if (!root.classList.contains('opening')) return
    const events = ['pointerdown', 'keydown', 'wheel', 'touchmove'] as const
    const end = () => {
      root.classList.remove('opening')
      clearTimeout(timer)
      events.forEach((e) => removeEventListener(e, end))
    }
    const timer = setTimeout(end, 3600)
    events.forEach((e) => addEventListener(e, end, { passive: true }))
    try {
      localStorage.setItem('ads-opened', '1')
    } catch {
      /* private browsing: the opening simply plays again next time */
    }
    return () => {
      clearTimeout(timer)
      events.forEach((e) => removeEventListener(e, end))
    }
  }, [])
  return (
    <div className="curtain" aria-hidden="true">
      <b>Ad Scholarium</b>
      <i>The Chapter People</i>
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none"><path fill="#F3E5A0" d="M0 0H1440V50C1180 130 940 110 680 60S220 10 0 76Z" /></svg>
    </div>
  )
}
