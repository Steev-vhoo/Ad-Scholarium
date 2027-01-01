import { BookGrid, pastBooks } from '@/components/sections'
import { Band, Hold, Top } from '@/components/ui'
import { Filters, first } from '@/components/Filters'

export const metadata = { title: 'Reading Archive', description: 'Every book we have read together.' }
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function Page({ searchParams }: Props) {
  const q = first((await searchParams).q)
  const year = first((await searchParams).year)
  const all = await pastBooks()
  const years = [...new Set(all.map((b) => b.month.slice(0, 4)))]
  const found = all.filter((b) => (!year || b.month.startsWith(year)) && `${b.title} ${b.author}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <Top title="Reading Archive" intro="Every book we have read together." back={['The Reading Room', '/reading-room']} />
      <Band tight>
        <h2 className="vh">Results</h2>
        {all.length > 0 && <Filters q={q} label="Search books" selects={[{ name: 'year', label: 'Year', value: year, any: 'All years', options: years.map((y) => [y, y]) }]} />}
        {found.length ? <BookGrid books={found} /> : <Hold>{all.length ? 'No books match that search.' : 'Each monthly read will be kept here once the next one begins.'}</Hold>}
      </Band>
    </>
  )
}
