import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Newsletter } from '@/components/sections'
import { Band, Photo, Rich, Top } from '@/components/ui'
import { date, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('articles', (await params).slug)
  return d ? { title: d.title, description: d.excerpt } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('articles', (await params).slug)
  if (!d) notFound()
  return (
    <>
      <Top title={d.title} intro={d.excerpt} back={['The Scholarium Dispatch', '/dispatch']}><p>{d.column && `${d.column}. `}By {d.author}, {date(d.date)}</p></Top>
      <Band tight><Photo image={d.image} ratio="2 / 1" sizes="100vw" priority /><Rich data={d.body} /></Band>
      <Newsletter />
    </>
  )
}
