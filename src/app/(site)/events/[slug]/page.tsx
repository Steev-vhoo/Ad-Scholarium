import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Band, Btn, Grid, Hold, media, Photo, Rich, Section, Split, Wave } from '@/components/ui'
import { dateTime, one } from '@/lib/data'

type Props = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const d = await one('events', (await params).slug)
  return d ? { title: d.title, description: d.summary } : {}
}
export default async function Page({ params }: Props) {
  const d = await one('events', (await params).slug)
  if (!d) notFound()
  const end = d.endsAt ? +new Date(d.endsAt) : d.startsAt ? +new Date(d.startsAt) + 12 * 36e5 : Infinity
  const over = end < new Date().getTime()
  const register = d.registerUrl && !over ? <Btn href={d.registerUrl}>Register or get tickets</Btn> : null
  return (
    <>
      <Band>
        <Link className="crumb" href="/events">Events & Experiences</Link>
        <Split cols={media(d.artwork) ? undefined : '1fr'}>
          <Photo image={d.artwork} ratio="4 / 5" priority />
          <div className="stack">
            <p>{d.kind === 'flagship' ? 'Flagship experience' : 'Community event'}</p>
            <h1>{d.title}</h1>
            {(d.startsAt || d.recurring) && <p className="lead">{d.startsAt ? dateTime(d.startsAt) : d.recurring}</p>}
            {d.venue && <p className="lead">{d.venue}</p>}
            <p>{d.summary}</p>
            {register}
          </div>
        </Split>
      </Band>
      {d.description && <Band tight><Rich data={d.description} /></Band>}
      {!!d.programme?.length && (
        <>
          <Wave from="paper" to="burgundy" />
          <Band tone="burgundy"><h2>Programme</h2><div className="rows">{d.programme.map((x) => <div key={x.id}><h3>{x.time}</h3><p>{x.item}</p></div>)}</div></Band>
          <Wave from="burgundy" to="paper" flip />
        </>
      )}
      {(d.address || d.registerNote) && (
        <Section title="Venue and registration">
          <div className="stack">{d.venue && <h3>{d.venue}</h3>}{d.address && <p className="pre">{d.address}</p>}{d.mapUrl && <a className="more" href={d.mapUrl}>Open the map</a>}{d.registerNote && <p className="pre">{d.registerNote}</p>}{register}</div>
        </Section>
      )}
      {!!d.partners?.length && <Section title="With thanks to our partners"><Grid min={180}>{d.partners.map((p) => <li key={p.id} className="item">{media(p.logo) && <Photo image={p.logo} ratio="3 / 2" contain sizes="25vw" />}{p.url ? <a href={p.url}>{p.name}</a> : <p>{p.name}</p>}</li>)}</Grid></Section>}
      {over && <Section title="After the event">{d.recap || d.gallery?.length ? <><Rich data={d.recap} />{!!d.gallery?.length && <Grid min={280}>{d.gallery.map((g, i) => <li key={i}><Photo image={g} /></li>)}</Grid>}</> : <Hold>Photos and highlights will appear here soon.</Hold>}</Section>}
    </>
  )
}
