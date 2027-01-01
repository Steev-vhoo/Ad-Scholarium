import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Band, Rich, Top } from '@/components/ui'
import { date, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('conversations', (await params).slug)
  return d ? { title: d.title, description: d.excerpt } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('conversations', (await params).slug)
  if (!d) notFound()
  return (
    <>
      <Top title={d.title} intro={d.excerpt} back={['Literary Conversations', '/reading-room/conversations']} />
      <Band tight><p className="small">{date(d.date)}</p><Rich data={d.body} /></Band>
    </>
  )
}
