import Link from 'next/link'
import { Curtain } from '@/components/Opening'
import { Newsletter } from '@/components/sections'
import { Shelf } from '@/components/Shelf'
import { Band, Btn, Cover, Drawing, media, More, Photo, Split, Wave } from '@/components/ui'
import { CHARLEY, JOIN } from '@/components/nav'
import { currentBook, currentPrompt, date, dateTime, list, page, upcomingEvents } from '@/lib/data'

const DO = [
  ['Reading', 'A book each month, with reviews, challenges and literary conversations.', '/reading-room'],
  ['Writing', 'Charley, the Ink Be Your Own! A new prompt every fortnight.', CHARLEY],
  ['Publishing', 'The Scholarium Dispatch, twice a month.', '/dispatch'],
  ['Gathering', 'Community events and flagship experiences.', '/events'],
  ['Community', 'The Scholarians, and how to become one.', '/community'],
]
export default async function Home() {
  const [home, book, prompt, [edition], [event]] = await Promise.all([page('home'), currentBook(), currentPrompt(), list('editions', { sort: '-date', limit: 1 }), upcomingEvents(1)])
  const ways = [
    ['/reading-room', 'Explore the Reading Room', 'Monthly reads, reviews and recommendations', home.readingImage, 'book'],
    ['/dispatch', 'Read the Dispatch', 'Our twice-monthly publication', home.dispatchImage, 'page'],
    [`${CHARLEY}/submit`, 'Submit Your Writing', 'Fortnightly prompts, open to all adults', home.writingImage, 'pen'],
    ['/events', 'Explore Events', 'Gatherings and flagship experiences', home.eventsImage, 'ticket'],
  ] as const
  return (
    <>
      <Curtain />
      <section className="hero">
        <div className="hero-text">
          <h1>{home.headline}</h1>
          {home.intro && <p>{home.intro}</p>}
          <Btn href={JOIN} kind="yellow">Become a Scholarian</Btn>
        </div>
        <Shelf />
        <Wave to="paper" />
      </section>
      <Band>
        <div className="ways">
          {ways.map(([href, title, text, image, drawing]) => (
            <Link key={href} href={href}>
              <Photo image={image} ratio="" sizes="(min-width: 800px) 25vw, 50vw" fallback={<Drawing of={drawing} />} />
              <b>{title}</b>
              <span>{text}</span>
            </Link>
          ))}
        </div>
      </Band>
      <Band tight>
        <h2>On our shelves now</h2>
        <Split cols="1.5fr 1fr" top>
          <div className="card">
            {book ? (
              <Split cols="1fr 1.2fr">
                <Cover image={book.cover} title={book.title} author={book.author} />
                <div className="stack">
                  <p className="small">Book of the Month</p>
                  <h3 style={{ fontSize: 32 }}>{book.title}</h3>
                  <p>{book.author}</p>
                  {book.dailyTarget && <p>Daily target: {book.dailyTarget}</p>}
                  <Btn href="/reading-room/books" kind="line">See this month’s read</Btn>
                </div>
              </Split>
            ) : (
              <div className="stack"><p className="small">Book of the Month</p><h3>Our next read is being chosen</h3><p>It will be announced here soon.</p><More href="/reading-room">Explore the Reading Room</More></div>
            )}
          </div>
          <div className="rows one">
            <div className="item"><p className="small">Current writing prompt</p><h3>{prompt?.title ?? 'The next prompt is on its way'}</h3>{prompt && <p>Open until {date(prompt.closesAt)}.</p>}<More href={prompt ? `${CHARLEY}/current-prompt` : CHARLEY}>{prompt ? 'Read the prompt' : 'About the writing initiative'}</More></div>
            <div className="item"><p className="small">Latest Dispatch</p><h3>{edition?.title ?? 'The first edition is being prepared'}</h3>{edition && <p>{date(edition.date)}</p>}<More href={edition ? `/dispatch/${edition.slug}` : '/dispatch'}>{edition ? 'Read this edition' : 'About the Dispatch'}</More></div>
            {event && <div className="item"><p className="small">Upcoming event</p><h3>{event.title}</h3><p>{dateTime(event.startsAt)}{event.venue && `, ${event.venue}`}</p><More href={`/events/${event.slug}`}>See event details</More></div>}
          </div>
        </Split>
      </Band>
      <Wave from="paper" to="burgundy" />
      <Band tone="burgundy">
        <div><p className="script">More than a book club</p><h2>What we do</h2></div>
        <div className="rows do">{DO.map(([t, d, h]) => <Link key={h} href={h}><b>{t}</b><span>{d}</span></Link>)}</div>
      </Band>
      <Wave from="burgundy" to="paper" flip />
      <Band>
        <Split cols={media(home.communityImage) ? '1.2fr 1fr' : '1fr'}>
          <Photo image={home.communityImage} ratio="5 / 4" />
          <div className="stack">
            <p className="script">Pull up a chair</p>
            <h2>Become a Scholarian</h2>
            <p className="lead">Membership is open to adults aged 18 and over, and is currently free. Fill in a short form and you are in. There is no selection process.</p>
            <Btn href={JOIN}>Become a Scholarian</Btn>
          </div>
        </Split>
      </Band>
      <Newsletter />
    </>
  )
}
