import { Band, Grid, Hold, Photo, Top } from '@/components/ui'
import { list } from '@/lib/data'

export const metadata = { title: 'Shop', description: 'Ad Scholarium merchandise in burgundy and butter yellow.' }

export default async function Page() {
  const items = await list('products', { sort: '_order' })
  return (
    <>
      <Top tone="yellow" title="Shop" intro="Ad Scholarium merchandise in burgundy and butter yellow." />
      <Band tight>
        <Hold>{items.length ? 'This page is a showcase for now. There is no online checkout.' : 'Our first pieces are on the way. Please check back soon.'}</Hold>
        {!!items.length && <Grid min={280}>{items.map((x) => <li key={x.id} className="item"><Photo image={x.image} ratio="1 / 1" sizes="(min-width:800px) 33vw, 100vw" /><h3>{x.title}</h3>{x.description && <p>{x.description}</p>}</li>)}</Grid>}
      </Band>
    </>
  )
}
