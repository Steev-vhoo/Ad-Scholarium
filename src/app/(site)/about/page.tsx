import { Band, Hold, media, More, Photo, Rich, Section, Split, Top, Wave } from '@/components/ui'
import { CHARLEY } from '@/components/nav'
import { page } from '@/lib/data'

export const metadata = { title: 'About', description: 'Ad Scholarium is an open literary community, founded in 2025.' }

export default async function Page() {
  const a = await page('about')
  return (
    <>
      <Top title="About Ad Scholarium" intro="An open literary community, founded in 2025." nav={[['Our Story', '#story'], ['Vision & Mission', '#vision'], ['Values', '#values'], ['What We Do', '#what-we-do']]} />
      <Band id="story" tight>
        <Split cols={media(a.storyImage) ? '.8fr 1.2fr' : '1fr'}>
          <Photo image={a.storyImage} ratio="4 / 5" />
          <div className="stack"><h2>Our Story</h2>{a.story ? <Rich data={a.story} /> : <Hold>Ad Scholarium was founded in 2025. Our full story is coming soon.</Hold>}</div>
        </Split>
      </Band>
      <Wave from="paper" to="yellow" flip />
      <Band id="vision" tone="yellow">
        <Split top>
          <div className="stack"><h2>Vision</h2><p className="lead pre">{a.vision || 'Our vision statement is coming soon.'}</p></div>
          <div className="stack"><h2>Mission</h2><p className="lead pre">{a.mission || 'Our mission statement is coming soon.'}</p></div>
        </Split>
      </Band>
      <Wave from="yellow" to="paper" />
      <Section id="values" title="Values">{a.values?.length ? <div className="rows">{a.values.map((v) => <div key={v.id}><h3>{v.name}</h3><p>{v.meaning}</p></div>)}</div> : <Hold>The principles that guide our community will be shared here soon.</Hold>}</Section>
      <Section id="what-we-do" title="What We Do">
        <div className="rows">
          <div><h3>Reading</h3><div><p>A shared book every month.</p><More href="/reading-room">The Reading Room</More></div></div>
          <div><h3>Writing</h3><div><p>An open writing initiative with a prompt every fortnight.</p><More href={CHARLEY}>Charley, the Ink Be Your Own!</More></div></div>
          <div><h3>Publications</h3><div><p>An editorial publication, twice a month.</p><More href="/dispatch">The Scholarium Dispatch</More></div></div>
          <div><h3>Events</h3><div><p>Community gatherings and flagship experiences.</p><More href="/events">Events & Experiences</More></div></div>
          <div><h3>Community</h3><div><p>People who share an interest in books, ideas and culture.</p><More href="/community">Community</More></div></div>
        </div>
      </Section>
    </>
  )
}
