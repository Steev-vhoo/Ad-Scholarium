import { Band, Hold, media, More, Photo, Section, Split, Top } from '@/components/ui'
import { date, list, page } from '@/lib/data'

export const metadata = { title: 'Our Impact', description: 'Our long-term commitment to reading, literacy and informed engagement.' }

export default async function Page() {
  const [i, reports] = await Promise.all([page('impact'), list('impact-reports', { sort: '-date' })])
  return (
    <>
      <Top title="Our Impact" intro="Our long-term commitment to reading, literacy and informed engagement." nav={[['Literacy Vision', '#vision'], ['School Outreach', '#outreach'], ['Community Initiatives', '#initiatives'], ['Impact Reports', '#reports']]} />
      <Band id="vision" tight>
        <Split cols={media(i.visionImage) ? '1.2fr .8fr' : '1fr'}>
          <div className="stack"><h2>Literacy Vision</h2>{i.vision ? <p className="lead pre">{i.vision}</p> : <Hold>We will share our literacy vision here soon.</Hold>}</div>
          <Photo image={i.visionImage} ratio="1 / 1" />
        </Split>
      </Band>
      <Section id="outreach" title="School Outreach">{i.outreach ? <p className="lead pre">{i.outreach}</p> : <Hold>Work with schools is one of our future ambitions. Plans will appear here once they are confirmed.</Hold>}<More href="/contact?about=partnership">Talk to us about working together</More></Section>
      <Section id="initiatives" title="Community Initiatives">{i.initiatives?.length ? <div className="rows">{i.initiatives.map((x) => <div key={x.id}><h3>{x.name}</h3><p className="pre">{x.detail}</p></div>)}</div> : <Hold>Confirmed activities and partnerships will be listed here.</Hold>}</Section>
      <Section id="reports" title="Impact Reports">{reports.length ? <div className="rows">{reports.map((r) => <div key={r.id}><h3>{r.title}</h3><div><p>{r.summary}</p><p className="small">{date(r.date)}</p>{media(r.file) && <a className="more" href={media(r.file)!.url!}>Download the report</a>}</div></div>)}</div> : <Hold>Our first report will be published once we have reliable results to share.</Hold>}</Section>
    </>
  )
}
