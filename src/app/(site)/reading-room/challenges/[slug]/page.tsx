import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Band, Photo, Rich, Top } from '@/components/ui'
import { date, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('challenges', (await params).slug)
  return d ? { title: d.title, description: d.summary } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('challenges', (await params).slug)
  if (!d) notFound()
  return (
    <>
      <Top title={d.title} intro={<>{date(d.startDate)}{d.endDate && ` to ${date(d.endDate)}`}</>} back={['Reading Challenges', '/reading-room/challenges']} />
      <Band tight><Photo image={d.image} ratio="2 / 1" sizes="100vw" priority /><p className="lead">{d.summary}</p><Rich data={d.body} /></Band>
    </>
  )
}
