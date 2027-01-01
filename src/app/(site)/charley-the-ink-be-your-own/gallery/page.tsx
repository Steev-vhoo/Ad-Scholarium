import { GalleryHold, WorkGrid } from '@/components/sections'
import { Band, Hold, More, Top } from '@/components/ui'
import { Filters, first } from '@/components/Filters'
import { CHARLEY } from '@/components/nav'
import { CATEGORIES } from '@/lib/categories'
import { list } from '@/lib/data'
import type { Where } from 'payload'

export const metadata = { title: 'Community Gallery', description: 'Work by our contributors, published after editorial review.' }
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }
const SIZE = 24
export default async function Page({ searchParams }: Props) {
  const s = await searchParams
  const [q, category, prompt] = [first(s.q).slice(0, 80), first(s.category), first(s.prompt)]
  const at = Math.max(1, Math.min(500, Number.parseInt(first(s.page)) || 1))
  const and: Where[] = []
  if (q) and.push({ or: [{ title: { like: q } }, { contributor: { like: q } }] })
  if (CATEGORIES.some((c) => c.value === category)) and.push({ category: { equals: category } })
  if (/^\d{1,9}$/.test(prompt)) and.push({ prompt: { equals: Number(prompt) } })
  const [works, prompts, next] = await Promise.all([
    list('published-works', { where: { and }, sort: '-publishedAt', limit: SIZE, page: at }),
    list('prompts', { sort: '-opensAt' }),
    list('published-works', { where: { and }, sort: '-publishedAt', limit: SIZE, page: at + 1 }),
  ])
  const filtered = and.length > 0
  const to = (n: number) => `?${new URLSearchParams({ q, category, prompt, page: String(n) })}`
  return (
    <>
      <Top tone="yellow" title="Community Gallery" intro="Work by our contributors, published after editorial review." back={['Charley, the Ink Be Your Own!', CHARLEY]} />
      <Band tight>
        <h2 className="vh">Results</h2>
        {(works.length > 0 || filtered) && <Filters q={q} label="Search by title or name" selects={[{ name: 'category', label: 'Category', value: category, any: 'All categories', options: CATEGORIES.map((c) => [c.value, c.label]) }, { name: 'prompt', label: 'Prompt', value: prompt, any: 'All prompts', options: prompts.filter((p) => p.opensAt <= new Date().toISOString()).map((p) => [String(p.id), p.title]) }]} />}
        {works.length ? <WorkGrid works={works} /> : filtered || at > 1 ? <Hold>No works match that search.</Hold> : <GalleryHold />}
        {(at > 1 || next.length > 0) && <div className="filters">{at > 1 && <More href={to(at - 1)}>Newer works</More>}{next.length > 0 && <More href={to(at + 1)}>Older works</More>}</div>}
      </Band>
    </>
  )
}
