import type { Metadata, Viewport } from 'next'
import { Outfit, Sacramento, Tenor_Sans } from 'next/font/google'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Header } from '@/components/Header'
import { JOIN, NAV } from '@/components/nav'
import { openingScript } from '@/components/Opening'
import { siteUrl } from '@/lib/brevo'
import { page } from '@/lib/data'
import './site.css'

const tenor = Tenor_Sans({ weight: '400', subsets: ['latin', 'latin-ext'], variable: '--tenor' })
const outfit = Outfit({ subsets: ['latin', 'latin-ext'], variable: '--outfit' })
const sacramento = Sacramento({ weight: '400', subsets: ['latin'], variable: '--sacramento' })

/** Pages refresh as soon as staff save. This catches changes that only time brings, such as a prompt closing. */
export const revalidate = 300
export const viewport: Viewport = { themeColor: '#6D0101' }
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: 'Ad Scholarium | The Chapter People', template: '%s | Ad Scholarium' },
  description: 'An open literary community that brings people together through reading, ideas, publications and cultural experiences.',
  openGraph: { siteName: 'Ad Scholarium', locale: 'en_GH', type: 'website' },
  twitter: { card: 'summary_large_image' },
}

const Links = ({ of }: { of: typeof NAV }) => <ul>{of.map(([t, h]) => <li key={h}><Link href={h}>{t}</Link></li>)}</ul>

export default async function Layout({ children }: { children: ReactNode }) {
  const s = await page('site-settings')
  return (
    <html lang="en-GB" className={`${tenor.variable} ${outfit.variable} ${sacramento.variable}`} suppressHydrationWarning>
      <body>
        {/* First in the body, not in the head: in the head it makes React redraw about 1 page in 70. */}
        <script dangerouslySetInnerHTML={{ __html: openingScript }} />
        <a className="skip" href="#main">Skip to content</a>
        <Header />
        <main id="main">{children}</main>
        <footer className="site">
          <div>
            <div className="foot">
              <div className="stack"><h2>Classy minds.<br />Messy bookshelves.</h2><p>Ad Scholarium | The Chapter People</p><Link className="btn yellow" href={JOIN}>Become a Scholarian</Link></div>
              <nav aria-label="Footer"><Links of={NAV.slice(1, 5)} /></nav>
              <nav aria-label="More pages"><Links of={NAV.slice(5)} /></nav>
            </div>
            <ul className="base">
              {s.socials?.map((x) => <li key={x.id}><a href={x.url}>{x.name}</a></li>)}
              {s.generalEmail && <li><a href={`mailto:${s.generalEmail}`}>{s.generalEmail}</a></li>}
              <li><Link href="/dispatch/subscribe">Subscribe</Link></li>
              <li><Link href="/privacy">Privacy Notice</Link></li>
              <li><Link href="/submission-terms">Submission Terms</Link></li>
            </ul>
          </div>
        </footer>
      </body>
    </html>
  )
}
