import Link from 'next/link'
import { CATEGORIES, categoryLabel, describeLimit } from '@/lib/categories'
import { currentBook, date, dateTime, list, month, page, pastEvents, pastPrompts, upcomingEvents } from '@/lib/data'
import { canUploadWork } from '@/lib/storage'
import type { Event } from '@/payload-types'
import { NewsForm } from './forms'
import { CHARLEY } from './nav'
import { Band, Btn, Cover, Drawing, Grid, Hold, media, More, Photo, Section, Split, Wave } from './ui'

/* Each section appears on its hub page and, in full, on its own page. `full` shows everything. */
type P = { full?: boolean; id?: string }
const all = (full?: boolean, n = 3) => (full ? 100 : n)

export const Newsletter = ({ from = 'paper' as const }) => (
  <>
    <Wave from={from} to="yellow" flip />
    <Band tone="yellow" id="subscribe">
      <Split>
        <div className="stack">
          <p className="script">Twice a month</p>
          <h2>The Dispatch, in your inbox</h2>
          <p>Editorial features, columns and community news from The Ad Scholarium Editorial Desk.</p>
        </div>
        <NewsForm />
      </Split>
    </Band>
  </>
)

/* ---------- Reading Room ---------- */
export async function BookOfTheMonth() {
  const b = await currentBook()
  if (!b) return <Section title="Book of the Month"><Hold>Our next monthly read will be announced here soon.</Hold></Section>
  const schedule = media(b.schedule)
  return (
    <Band id="book-of-the-month" tight>
      <Split cols="0.75fr 1.25fr">
        <Cover image={b.cover} title={b.title} author={b.author} priority />
        <div className="stack">
          <p>Book of the Month, {month(b.month)}</p>
          <h2>{b.title}</h2>
          <p className="lead">{b.author}</p>
          {b.description && <p className="pre">{b.description}</p>}
          <div className="rows">
            {b.dailyTarget && <div><h3>Daily target</h3><p>{b.dailyTarget}</p></div>}
            {!!b.checkIns?.length && <div><h3>Check-in calls</h3><div>{b.checkIns.map((c) => <p key={c.id}>{dateTime(c.date)}{c.note && `. ${c.note}`}</p>)}</div></div>}
            {b.playlist && <div><h3>Playlist</h3><p><a href={b.playlist}>Listen to this month’s playlist</a></p></div>}
          </div>
          {schedule && <Btn href={schedule.url!} download>Download the reading schedule</Btn>}
        </div>
      </Split>
    </Band>
  )
}
export async function Reviews({ full, id }: P) {
  const docs = await list('reviews', { sort: '-date', limit: all(full) })
  return (
    <Section id={id} title={full ? 'All reviews' : 'Reviews'}>
      {docs.length ? (
        <Grid min={270}>{docs.map((r) => <li key={r.id} className="card item"><h3><Link href={`/reading-room/reviews/${r.slug}`}>{r.title}</Link></h3>{r.author && <p className="small">{r.author}</p>}<p>{r.excerpt}</p><p className="small">Reviewed by {r.reviewer}, {date(r.date)}</p></li>)}</Grid>
      ) : <Hold>Our first reviews are being written.</Hold>}
      {!full && docs.length > 2 && <More href="/reading-room/reviews">All reviews</More>}
    </Section>
  )
}
export async function Recommendations({ full, id }: P) {
  const docs = await list('recommendations', { sort: '-date', limit: all(full, 1) })
  if (!docs.length) return <Section id={id} title="Recommendations"><Hold>Our first themed reading list is on its way.</Hold></Section>
  return (
    <>
      <Wave from="paper" to="yellow" flip />
      <Band id={id} tone="yellow">
        {docs.map((l) => (
          <div key={l.id} className="stack" style={{ alignItems: 'stretch', gap: 24 }}>
            <div className="stack">{!full && <p>Recommendations</p>}<h2>{l.title}</h2>{l.intro && <p>{l.intro}</p>}</div>
            <Grid min={180}>{l.books.slice(0, full ? undefined : 5).map((b) => <li key={b.id} className="item"><Cover image={b.cover} title={b.title} author={b.author} /><h3>{b.title}</h3><p className="small">{b.author}</p>{full && b.note && <p className="small">{b.note}</p>}</li>)}</Grid>
          </div>
        ))}
        {!full && <More href="/reading-room/recommendations">All recommendations</More>}
      </Band>
      <Wave from="yellow" to="paper" />
    </>
  )
}
export async function Challenges({ full, id }: P) {
  const docs = await list('challenges', { sort: '-startDate' })
  const today = new Date().toISOString().slice(0, 10)
  const isOn = (d: (typeof docs)[0]) => !d.endDate || d.endDate.slice(0, 10) >= today
  const on = docs.filter(isOn).slice(0, all(full, 1))
  const past = docs.filter((d) => !isOn(d))
  return (
    <>
      <Section id={id} title={full ? 'Current challenges' : 'Reading Challenges'}>
        {on.length ? on.map((c) => (
          <Split key={c.id} cols={media(c.image) ? undefined : '1fr'}>
            <Photo image={c.image} />
            <div className="stack"><h3><Link href={`/reading-room/challenges/${c.slug}`}>{c.title}</Link></h3><p>{c.summary}</p><p className="small">From {date(c.startDate)}{c.endDate && ` to ${date(c.endDate)}`}</p></div>
          </Split>
        )) : <Hold>There is no challenge running at the moment. The next one will appear here.</Hold>}
        {!full && docs.length > 1 && <More href="/reading-room/challenges">All challenges</More>}
      </Section>
      {full && !!past.length && <Section title="Past challenges"><div className="rows">{past.map((c) => <div key={c.id}><h3><Link href={`/reading-room/challenges/${c.slug}`}>{c.title}</Link></h3><p>{c.summary}</p></div>)}</div></Section>}
    </>
  )
}
export async function Conversations({ full, id }: P) {
  const docs = await list('conversations', { sort: '-date', limit: all(full) })
  return (
    <Section id={id} title={full ? 'Topics' : 'Literary Conversations'}>
      {docs.length ? <div className="rows">{docs.map((c) => <div key={c.id}><h3><Link href={`/reading-room/conversations/${c.slug}`}>{c.title}</Link></h3><p>{c.excerpt}</p></div>)}</div> : <Hold>Reflections from our discussions will appear here.</Hold>}
      {!full && docs.length > 2 && <More href="/reading-room/conversations">All conversations</More>}
    </Section>
  )
}
export async function pastBooks() {
  const current = await currentBook()
  return current ? list('books', { where: { month: { less_than: current.month } }, sort: '-month' }) : []
}
type BookRow = Awaited<ReturnType<typeof pastBooks>>
export const BookGrid = ({ books }: { books: BookRow }) => (
  <Grid min={150}>{books.map((b) => <li key={b.id} className="item"><Cover image={b.cover} title={b.title} author={b.author} /><h3><Link href={`/reading-room/books/${b.slug}`}>{b.title}</Link></h3><p className="small">{month(b.month)}</p></li>)}</Grid>
)
export async function ReadingArchive({ id }: P) {
  const books = await pastBooks()
  return (
    <Section id={id} title="Reading Archive">
      {books.length ? <><BookGrid books={books.slice(0, 6)} /><More href="/reading-room/archive">Search the full archive</More></> : <Hold>Each monthly read will be kept here once the next one begins.</Hold>}
    </Section>
  )
}

/* ---------- Events ---------- */
const where = (e: Event) => [dateTime(e.startsAt) || e.recurring, e.venue].filter(Boolean).join(', ')
export const EventRows = ({ events }: { events: Event[] }) => (
  <div className="rows">{events.map((e) => <div key={e.id}><h3>{date(e.startsAt)}</h3><div className="item"><h3><Link href={`/events/${e.slug}`}>{e.title}</Link></h3>{e.venue && <p>{e.venue}</p>}<p>{e.summary}</p></div></div>)}</div>
)
export async function Flagship() {
  const e = (await list('events', { where: { kind: { equals: 'flagship' } }, sort: '-startsAt', limit: 1 }))[0]
  if (!e) return <Section id="flagship" title="Flagship Experiences"><Hold>Something larger is taking shape. Details will appear here once they are confirmed.</Hold></Section>
  const body = <><p>Flagship experience</p><h2>{e.title}</h2><p>{where(e)}</p><p>{e.summary}</p><Btn href={`/events/${e.slug}`} kind="yellow">See the experience</Btn></>
  return (
    <Band id="flagship" tight>
      {media(e.artwork) ? <div className="flag"><Photo image={e.artwork} ratio="2 / 1" sizes="100vw" priority /><div className="card on-burgundy stack">{body}</div></div> : <div className="on-burgundy stack" style={{ padding: 'clamp(28px,5vw,64px)' }}>{body}</div>}
    </Band>
  )
}
export async function Upcoming({ full, id }: P) {
  const docs = await upcomingEvents(all(full, 4))
  return (
    <Section id={id} title={full ? 'Coming up' : 'Upcoming Events'}>
      {docs.length ? <EventRows events={docs} /> : <Hold>No events are open at the moment. New dates will appear here.</Hold>}
      {!full && docs.length > 3 && <More href="/events/upcoming">All upcoming events</More>}
    </Section>
  )
}
export async function CommunityEvents({ id }: P) {
  const docs = await list('events', { where: { and: [{ kind: { equals: 'community' } }, { startsAt: { exists: false } }] }, sort: 'title' })
  return (
    <Section id={id} title="Community Events">
      {docs.length ? <Grid min={270}>{docs.map((e) => <li key={e.id} className="item"><Photo image={e.artwork} sizes="(min-width:800px) 33vw, 100vw" /><h3><Link href={`/events/${e.slug}`}>{e.title}</Link></h3>{e.recurring && <p>{e.recurring}</p>}<p>{e.summary}</p></li>)}</Grid> : <Hold>Our regular gatherings will be listed here.</Hold>}
    </Section>
  )
}
export async function PastEvents({ full, id }: P) {
  const docs = await pastEvents(all(full))
  return (
    <Section id={id} title={full ? 'Our archive' : 'Past Events'}>
      {docs.length ? <EventRows events={docs} /> : <Hold>Our event stories will live here. Check back after our next gathering.</Hold>}
      {!full && docs.length > 2 && <More href="/events/past">All past events</More>}
    </Section>
  )
}

/* ---------- Dispatch ---------- */
export async function LatestEdition() {
  const e = (await list('editions', { sort: '-date', limit: 1 }))[0]
  if (!e) return <Section id="latest" title="Latest Edition"><Hold>The first website edition of the Dispatch is being prepared.</Hold></Section>
  return (
    <Band id="latest" tight>
      <Split cols="1.3fr 1fr">
        <Photo image={e.cover} ratio="3 / 2" priority fallback={<Drawing of="page" />} />
        <div className="stack"><p>Latest Edition, {date(e.date)}</p><h2>{e.title}</h2><p className="lead">{e.intro}</p><Btn href={`/dispatch/${e.slug}`}>Read this edition</Btn></div>
      </Split>
    </Band>
  )
}
export async function Features() {
  const [lead, ...rest] = await list('articles', { sort: '-date', limit: 9 })
  return (
    <Section id="features" title="Editorial Features & Columns">
      {lead ? (
        <Split cols={rest.length ? '1.2fr 1fr' : '1fr'} top>
          <div className="item"><Photo image={lead.image} ratio="16 / 10" /><h3><Link href={`/dispatch/features/${lead.slug}`}>{lead.title}</Link></h3><p>{lead.excerpt}</p><p className="small">{lead.column && `${lead.column}. `}By {lead.author}, {date(lead.date)}</p></div>
          {!!rest.length && <div className="rows one">{rest.map((a) => <div key={a.id}><h3><Link href={`/dispatch/features/${a.slug}`}>{a.title}</Link></h3><p className="small">{a.column && `${a.column}. `}By {a.author}, {date(a.date)}</p></div>)}</div>}
        </Split>
      ) : <Hold>Our columns and features will appear here.</Hold>}
    </Section>
  )
}
export const EditionRows = ({ docs }: { docs: Awaited<ReturnType<typeof list<'editions'>>> }) => (
  <div className="rows">{docs.map((e) => <div key={e.id}><h3><Link href={`/dispatch/${e.slug}`}>{e.title}</Link></h3><p>{e.issue && `Issue ${e.issue}, `}{date(e.date)}</p></div>)}</div>
)

/* ---------- Charley ---------- */
type Works = Awaited<ReturnType<typeof list<'published-works'>>>
export const WorkGrid = ({ works }: { works: Works }) => (
  <Grid min={270}>{works.map((w) => <li key={w.id} className="card item"><p className="small">{categoryLabel(w.category)}</p><h3><Link href={`${CHARLEY}/gallery/${w.slug}`}>{w.title}</Link></h3><p className="pre">{w.body.split('\n').filter(Boolean).slice(0, 2).join('\n').slice(0, 140)}</p><p className="small">By {w.contributor}</p></li>)}</Grid>
)
export const GalleryHold = () => <Hold>The gallery opens with the first accepted works. <Link href={`${CHARLEY}/current-prompt`}>See the current prompt</Link></Hold>
export async function Gallery({ id }: P) {
  const works = await list('published-works', { sort: '-publishedAt', limit: 6 })
  return <Section id={id} title="Community Gallery">{works.length ? <><WorkGrid works={works} /><More href={`${CHARLEY}/gallery`}>Browse the whole gallery</More></> : <GalleryHold />}</Section>
}
export async function Featured({ full, id }: P) {
  const works = await list('published-works', { where: { featured: { equals: true } }, sort: '-publishedAt', limit: all(full, 1) })
  return (
    <Section id={id} title={full ? 'Selected by the editors' : 'Featured Works'} intro="Featured Works are given extra editorial prominence. This is not a contest or a ranking.">
      {!works.length ? <Hold>Featured Works will appear here once the first works are published.</Hold> : works.map((w) => (
        <Split key={w.id} cols={media(w.image) ? undefined : '1fr'}>
          <Photo image={w.image} ratio="3 / 2" />
          <div className="stack"><p className="small">{categoryLabel(w.category)}, by {w.contributor}</p><h3><Link href={`${CHARLEY}/gallery/${w.slug}`}>{w.title}</Link></h3><p className="work">{w.body.split('\n').slice(0, 5).join('\n').slice(0, 320)}</p><More href={`${CHARLEY}/gallery/${w.slug}`}>{`Read “${w.title}”`}</More></div>
        </Split>
      ))}
      {!full && !!works.length && <More href={`${CHARLEY}/featured`}>All Featured Works</More>}
    </Section>
  )
}
export async function PromptArchive({ full, id }: P) {
  const docs = await pastPrompts(all(full))
  return (
    <Section id={id} title={full ? 'Previous prompts' : 'Prompt Archive'}>
      {docs.length ? <div className="rows">{docs.map((p) => <div key={p.id}><h3><Link href={`${CHARLEY}/prompts/${p.slug}`}>{p.title}</Link></h3><p>{date(p.opensAt)} to {date(p.closesAt)}</p></div>)}</div> : <Hold>Each prompt will be kept here after it closes.</Hold>}
      {!full && docs.length > 2 && <More href={`${CHARLEY}/prompt-archive`}>All prompts</More>}
    </Section>
  )
}
export async function Guidelines({ full, id }: P) {
  const g = await page('writing')
  return (
    <Section id={id} title={full ? 'Before you write' : 'Submission Guidelines'}>
      <div className="rows">
        <div><h3>Who can submit</h3><p>Any adult aged 18 or over. You do not need to be a Scholarian.{g.onePerPrompt && ' Send one submission for each prompt.'}</p></div>
        <div><h3>Length</h3><div>{CATEGORIES.map((c) => <p key={c.value}>{c.label}: {describeLimit(g.limits?.find((l) => l.category === c.value)).replace(/^./, (x) => x.toLowerCase())}</p>)}</div></div>
        <div><h3>Format</h3><p>{canUploadWork ? 'Type your work into the form, or upload a Word or PDF file.' : 'Type or paste your work into the form.'}</p></div>
        {g.aiGuidance && <div><h3>Originality and AI tools</h3><p className="pre">{g.aiGuidance}</p></div>}
        <div><h3>How we decide</h3><p>The editorial team reads every submission before anything is published. Accepted work joins the Community Gallery, and some is chosen for Featured Works. Not every submission is published.</p></div>
        {g.rights && <div><h3>Your rights</h3><p className="pre">{g.rights}</p></div>}
        {g.dataHandling && <div><h3>Your details</h3><p className="pre">{g.dataHandling} See our <Link href="/privacy">Privacy Notice</Link> and <Link href="/submission-terms">Submission Terms</Link>.</p></div>}
      </div>
    </Section>
  )
}

/* ---------- Community ---------- */
export async function Spotlights({ full, id }: P) {
  const docs = await list('spotlights', { sort: '-date', limit: all(full) })
  return (
    <Section id={id} title={full ? 'Member spotlights' : 'Meet the Scholarians'}>
      {docs.length ? <Grid min={260}>{docs.map((s) => <li key={s.id} className="item"><Photo image={s.photo} ratio="4 / 5" sizes="(min-width:800px) 33vw, 100vw" /><h3>{s.name}</h3><p className="pre">{s.story}</p></li>)}</Grid> : <Hold>We will introduce some of our members here, with their permission.</Hold>}
      {!full && docs.length > 2 && <More href="/community/scholarians">Meet more Scholarians</More>}
    </Section>
  )
}
export async function Activities({ id, full }: P) {
  const c = await page('community')
  return (
    <Section id={id} title={full ? 'What we do together' : 'Community Activities'}>
      {c.activities?.length ? <Split cols={media(c.activitiesImage) ? '.8fr 1.2fr' : '1fr'}><Photo image={c.activitiesImage} ratio="1 / 1" /><div className="rows">{c.activities.map((a) => <div key={a.id}><h3>{a.name}</h3><p className="pre">{a.detail}</p></div>)}</div></Split> : <Hold>Details of our discussions, challenges and gatherings are coming soon.</Hold>}
    </Section>
  )
}
export async function Benefits({ id, full }: P) {
  const c = await page('community')
  return <Section id={id} title={full ? 'What members receive' : 'Member Benefits'}>{c.benefits?.length ? <div className="rows">{c.benefits.map((b) => <div key={b.id}><h3>{b.name}</h3><p className="pre">{b.detail}</p></div>)}</div> : <Hold>We will list member benefits here once they are confirmed.</Hold>}</Section>
}
export async function Faqs({ id, full }: P) {
  const c = await page('community')
  return <Section id={id} title={full ? 'Questions and answers' : 'FAQs'}>{c.faqs?.length ? <div>{c.faqs.map((f) => <details key={f.id}><summary>{f.question}</summary><p className="pre">{f.answer}</p></details>)}</div> : <Hold>Answers to common questions are coming soon.</Hold>}</Section>
}
