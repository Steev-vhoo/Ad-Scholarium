'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { JOIN, NAV } from './nav'

const Logo = () => (
  <Link className="logo" href="/">
    <b>Ad Scholarium</b>
    <span>The Chapter People</span>
  </Link>
)
export function Header() {
  const path = usePathname()
  const menu = useRef<HTMLDialogElement>(null)
  const here = (h: string) => ((h === '/' ? path === '/' : path === h || path.startsWith(h + '/')) ? 'page' : undefined)
  useEffect(() => menu.current?.close(), [path])
  return (
    <header className="site">
      <div className="bar">
        <Logo />
        <Link className="btn" href={JOIN}>Become a Scholarian</Link>
        <button type="button" className="menu-btn" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
          <svg aria-hidden="true" width="24" height="18"><path d="M0 2h24M0 9h24M0 16h24" stroke="currentColor" strokeWidth="2" /></svg>
          Menu
        </button>
      </div>
      <nav className="main" aria-label="Main">
        {NAV.map(([t, h]) => <Link key={h} href={h} aria-current={here(h)}>{t}</Link>)}
      </nav>
      <dialog ref={menu} className="menu" aria-label="Menu">
        <div className="bar">
          <Logo />
          <button type="button" className="menu-btn" onClick={() => menu.current?.close()}>Close</button>
        </div>
        <nav aria-label="Main menu">
          {NAV.map(([t, h, short]) => <Link key={h} href={h} aria-current={here(h)} onClick={() => menu.current?.close()}>{short ?? t}</Link>)}
        </nav>
        <Link className="btn yellow" href={JOIN} onClick={() => menu.current?.close()}>Become a Scholarian</Link>
      </dialog>
    </header>
  )
}
