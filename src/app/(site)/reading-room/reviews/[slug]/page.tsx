import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Band, Cover, media, Rich, Split, Top } from '@/components/ui'
import { date, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('reviews', (await params).slug)
  return d ? { title: `Review: ${d.title}`, description: d.excerpt } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('reviews', (await params).slug)
  if (!d) notFound()
  return (
    <>
      <Top title={d.title} intro={<>{d.author && <>{d.author}. </>}Reviewed by {d.reviewer}, {date(d.date)}.</>} back={['Reviews', '/reading-room/reviews']} />
      <Band tight>{media(d.cover) ? <Split cols=".5fr 1.5fr" top><Cover image={d.cover} title={d.title} priority /><Rich data={d.body} /></Split> : <Rich data={d.body} />}</Band>
    </>
  )
}
