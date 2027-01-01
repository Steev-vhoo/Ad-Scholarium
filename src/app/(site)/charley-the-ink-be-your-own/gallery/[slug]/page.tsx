import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { CHARLEY } from '@/components/nav'
import { Band, Photo, Top } from '@/components/ui'
import { categoryLabel } from '@/lib/categories'
import { date, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('published-works', (await params).slug)
  return d ? { title: d.title, description: `${categoryLabel(d.category)} by ${d.contributor}` } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('published-works', (await params).slug)
  if (!d) notFound()
  const prompt = typeof d.prompt === 'object' ? d.prompt : null
  return (
    <>
      <Top tone="yellow" title={d.title} intro={`By ${d.contributor}`} back={['Community Gallery', `${CHARLEY}/gallery`]} />
      <Band tight>
        <p className="small">{categoryLabel(d.category)}, {date(d.publishedAt)}</p>
        <Photo image={d.image} ratio="2 / 1" sizes="100vw" priority />
        <p className="work">{d.body}</p>
        {prompt && <p>Written for the prompt <Link href={`${CHARLEY}/prompts/${prompt.slug}`}>{prompt.title}</Link>.</p>}
        <p className="small">© {d.contributor}. Published with permission.</p>
      </Band>
    </>
  )
}
