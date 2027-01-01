import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Newsletter } from '@/components/sections'
import { Band, Photo, Rich, Section, Top } from '@/components/ui'
import { date, list, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('editions', (await params).slug)
  return d ? { title: d.title, description: d.intro } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('editions', (await params).slug)
  if (!d) notFound()
  const articles = await list('articles', { where: { edition: { equals: d.id } }, sort: 'date' })
  return (
    <>
      <Top title={d.title} intro={<>{d.issue && `Issue ${d.issue}, `}{date(d.date)}</>} back={['The Scholarium Dispatch', '/dispatch']} />
      <Band tight><Photo image={d.cover} ratio="2 / 1" sizes="100vw" priority /><p className="lead pre">{d.intro}</p><Rich data={d.body} /></Band>
      {!!articles.length && <Section title="In this edition"><div className="rows">{articles.map((a) => <div key={a.id}><h3><Link href={`/dispatch/features/${a.slug}`}>{a.title}</Link></h3><div><p>{a.excerpt}</p><p className="small">By {a.author}</p></div></div>)}</div></Section>}
      <Newsletter />
    </>
  )
}
