import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { CHARLEY } from '@/components/nav'
import { WorkGrid } from '@/components/sections'
import { Hold, Section, Top } from '@/components/ui'
import { date, list, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('prompts', (await params).slug)
  return d ? { title: d.title, description: d.prompt.slice(0, 160) } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('prompts', (await params).slug)
  if (!d) notFound()
  if (d.opensAt > new Date().toISOString()) notFound()
  const works = await list('published-works', { where: { prompt: { equals: d.id } }, sort: '-publishedAt' })
  return (
    <>
      <Top tone="yellow" title={d.title} intro={<span className="pre">{d.prompt}</span>} back={['Prompt Archive', `${CHARLEY}/prompt-archive`]}><p>{date(d.opensAt)} to {date(d.closesAt)}</p></Top>
      <Section title="Published responses">{works.length ? <WorkGrid works={works} /> : <Hold>No responses have been published yet.</Hold>}</Section>
    </>
  )
}
