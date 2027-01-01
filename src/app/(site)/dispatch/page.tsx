import { EditionRows, Features, LatestEdition, Newsletter } from '@/components/sections'
import { Hold, More, Section, Top } from '@/components/ui'
import { list } from '@/lib/data'

export const metadata = { title: 'The Scholarium Dispatch', description: 'Ad Scholarium’s editorial publication, twice a month.' }

export default async function Page() {
  const docs = (await list('editions', { sort: '-date', limit: 5 })).slice(1)
  return (
    <>
      <Top title="The Scholarium Dispatch" intro="Our editorial publication, twice a month, from The Ad Scholarium Editorial Desk." nav={[['Latest Edition', '#latest'], ['Features & Columns', '#features'], ['Archive', '/dispatch/archive'], ['Subscribe', '/dispatch/subscribe']]} />
      <LatestEdition />
      <Features />
      <Section title="Dispatch Archive">{docs.length ? <><EditionRows docs={docs} /><More href="/dispatch/archive">Search the full archive</More></> : <Hold>Past editions will be kept here.</Hold>}</Section>
      <Newsletter />
    </>
  )
}
