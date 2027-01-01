import Image from 'next/image'
import Link from 'next/link'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { CSSProperties, ReactNode } from 'react'
import type { Media } from '@/payload-types'

type Tone = 'paper' | 'yellow' | 'burgundy'
const FILL: Record<Tone, string> = { paper: '#FCF4F0', yellow: '#F3E5A0', burgundy: '#6D0101' }
const cls = (t: Tone) => (t === 'paper' ? '' : ` on-${t}`)

export const Wave = ({ from, to, flip }: { from?: Tone; to: Tone; flip?: boolean }) => (
  <svg className="wave" aria-hidden="true" viewBox="0 0 1440 120" preserveAspectRatio="none" style={from && { background: `linear-gradient(${FILL[from]} 88%, ${FILL[to]} 88%)` }}>
    <path fill={FILL[to]} d={flip ? 'M0 40C260 120 520 110 760 58S1220-6 1440 62V121H0Z' : 'M0 70C220 10 420 10 680 62S1180 128 1440 44V121H0Z'} />
  </svg>
)
export const Band = ({ id, tone = 'paper', tight, children }: { id?: string; tone?: Tone; tight?: boolean; children: ReactNode }) => (
  <section id={id} className={`band${cls(tone)}${tight ? ' tight' : ''}`}>
    <div>{children}</div>
  </section>
)
export const Section = ({ id, title, intro, children, tone }: { id?: string; title: string; intro?: string; tone?: Tone; children: ReactNode }) => (
  <Band id={id} tone={tone}>
    <div className="stack">
      <h2>{title}</h2>
      {intro && <p>{intro}</p>}
    </div>
    {children}
  </Band>
)
export const Top = ({ title, intro, script, tone = 'burgundy', nav, back, children }: { title: string; intro?: ReactNode; script?: string; tone?: Tone; nav?: [string, string][]; back?: [string, string]; children?: ReactNode }) => (
  <>
    <div className={`top${cls(tone)}`}>
      <div>
        {back && <Link className="crumb" href={back[1]}>{back[0]}</Link>}
        {script && <p className="script">{script}</p>}
        <h1>{title}</h1>
        {intro && <p className="lead">{intro}</p>}
        {children}
        {nav && (
          <nav aria-label="In this section">
            {nav.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}
          </nav>
        )}
      </div>
    </div>
    <Wave from={tone} to="paper" />
  </>
)
export const Btn = ({ href, kind = '', children, download }: { href: string; kind?: '' | 'line' | 'yellow'; children: ReactNode; download?: boolean }) =>
  /^https?:/.test(href) || download ? <a className={`btn ${kind}`} href={href} download={download || undefined}>{children}</a> : <Link className={`btn ${kind}`} href={href}>{children}</Link>
export const More = ({ href, children }: { href: string; children: ReactNode }) => <Link className="more" href={href}>{children}</Link>
export const Hold = ({ children }: { children: ReactNode }) => <div className="hold">{children}</div>
export const Split = ({ cols, top, children }: { cols?: string; top?: boolean; children: ReactNode }) => <div className={`split${top ? ' start' : ''}`} style={cols ? ({ '--cols': cols } as CSSProperties) : undefined}>{children}</div>
export const Grid = ({ min = 260, children }: { min?: number; children: ReactNode }) => <ul className="grid" style={{ '--min': `${min}px` } as CSSProperties}>{children}</ul>

type Pic = number | Media | null | undefined
/** Drops the domain from the CMS address, because the image resizer only accepts addresses within this site. */
export const media = (m: Pic) => (m && typeof m === 'object' && m.url ? { ...m, url: m.url.replace(/^https?:\/\/[^/]+/, '') } : null)
/** One subject per picture. Shows the fallback drawing or cover when there is no photo yet. */
export function Photo({ image, ratio = '4 / 3', sizes = '(min-width: 800px) 50vw, 100vw', fallback, contain, priority }: { image: Pic; ratio?: string; sizes?: string; fallback?: ReactNode; contain?: boolean; priority?: boolean }) {
  const m = media(image)
  if (!m && !fallback) return null
  return (
    <div className={`pic${contain ? ' contain' : ''}`} style={{ '--ratio': ratio } as CSSProperties}>
      {m ? <Image src={m.url!} alt={m.alt} fill sizes={sizes} preload={priority} /> : fallback}
    </div>
  )
}
export const Cover = ({ image, title, author, priority }: { image: Pic; title: string; author?: string | null; priority?: boolean }) => (
  <Photo image={image} ratio="2 / 3" priority={priority} sizes="(min-width: 800px) 30vw, 60vw" fallback={<div className="cover" aria-hidden="true"><b>{title}</b><i>{author}</i></div>} />
)
export const Rich = ({ data }: { data: unknown }) => (data ? <RichText className="rich" data={data as never} /> : null)

const A = { fill: 'none', stroke: '#6D0101', strokeWidth: 5, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
/** One plain object each, used until the team adds photographs. */
export const Drawing = ({ of }: { of: 'book' | 'page' | 'pen' | 'ticket' }) => (
  <svg viewBox="0 0 320 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <ellipse cx="160" cy="292" rx="104" ry="9" fill="#E0C9BE" />
    {of === 'book' && (<><path d="M50 150q58-26 110 6v130q-52-32-110-6z" fill="#FCF4F0" /><path d="M270 150q-58-26-110 6v130q52-32 110-6z" fill="#F3E5A0" /><path d="M44 158v132q62-22 116 4 54-26 116-4V158" {...A} strokeWidth={9} /><path d="M72 178q36-10 66 4M72 204q36-10 66 4M72 230q36-10 66 4M182 182q30-14 66-4M182 208q30-14 66-4" {...A} strokeWidth={4} /></>)}
    {of === 'page' && (<><path d="M88 104h112l34 34v152H88z" fill="#FCF4F0" /><path d="M200 104v34h34z" fill="#E4CF7A" /><path d="M108 158h106v46H108z" fill="#6D0101" /><path d="M108 134h66M108 226h106M108 244h106M108 262h70" {...A} /></>)}
    {of === 'pen' && (<g transform="rotate(32 160 200)"><path d="M140 84h40v124h-40z" fill="#6D0101" /><path d="M140 84h12v124h-12z" fill="#8F1D1A" /><path d="M136 196h48v18h-48z" fill="#F3E5A0" /><path d="M142 214h36l-18 62z" fill="#FCF4F0" stroke="#6D0101" strokeWidth="5" strokeLinejoin="round" /><path d="M160 272v-30" stroke="#6D0101" strokeWidth="4" /><circle cx="160" cy="238" r="5" fill="#6D0101" /></g>)}
    {of === 'ticket' && (<g transform="rotate(-9 160 200)"><path d="M48 146h224v34a20 20 0 0 0 0 40v34H48v-34a20 20 0 0 0 0-40z" fill="#F3E5A0" /><path d="M208 152v96" stroke="#6D0101" strokeWidth="4" strokeDasharray="7 9" /><path d="M84 178h94M84 200h70M84 222h84" {...A} strokeWidth={6} /><path d="m240 184 5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#6D0101" /></g>)}
  </svg>
)
