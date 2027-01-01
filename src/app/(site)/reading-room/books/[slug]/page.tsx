import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Band, Cover, Rich, Split, Top } from '@/components/ui'
import { month, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('books', (await params).slug)
  return d ? { title: d.title, description: d.description?.slice(0, 160) || `${d.title} by ${d.author}` } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('books', (await params).slug)
  if (!d) notFound()
  if (d.month > new Date().toISOString()) notFound()
  return (
    <>
      <Top title={d.title} intro={`${d.author}. Our read for ${month(d.month)}.`} back={['Reading Archive', '/reading-room/archive']} />
      <Band tight><Split cols=".6fr 1.4fr" top><Cover image={d.cover} title={d.title} author={d.author} priority /><div className="stack">{d.description && <p className="lead pre">{d.description}</p>}<Rich data={d.activity} /></div></Split></Band>
    </>
  )
}
