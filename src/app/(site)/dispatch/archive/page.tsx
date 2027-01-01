import { EditionRows } from '@/components/sections'
import { Band, Hold, Top } from '@/components/ui'
import { Filters, first } from '@/components/Filters'
import { list } from '@/lib/data'

export const metadata = { title: 'Dispatch Archive', description: 'Past editions of The Scholarium Dispatch.' }
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function Page({ searchParams }: Props) {
  const q = first((await searchParams).q)
  const year = first((await searchParams).year)
  const all = await list('editions', { sort: '-date', limit: 500 })
  const years = [...new Set(all.map((e) => e.date.slice(0, 4)))]
  const found = all.filter((e) => (!year || e.date.startsWith(year)) && `${e.title} ${e.intro}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <Top title="Dispatch Archive" intro="Every edition, newest first." back={['The Scholarium Dispatch', '/dispatch']} />
      <Band tight>
        {all.length > 0 && <Filters q={q} label="Search editions" selects={[{ name: 'year', label: 'Year', value: year, any: 'All years', options: years.map((y) => [y, y]) }]} />}
        {found.length ? <EditionRows docs={found} /> : <Hold>{all.length ? 'No editions match that search.' : 'Past editions will be kept here.'}</Hold>}
      </Band>
    </>
  )
}
