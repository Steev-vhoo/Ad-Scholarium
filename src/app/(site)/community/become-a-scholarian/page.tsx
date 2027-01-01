import Link from 'next/link'
import { JoinForm } from '@/components/forms'
import { Band, Split, Top } from '@/components/ui'

export const metadata = { title: 'Become a Scholarian', description: 'Join Ad Scholarium. Membership is for adults aged 18 and over, and is currently free.' }

export default function Page() {
  return (
    <>
      <Top title="Become a Scholarian" intro="Fill in this short form to join. Membership is currently free, and there is no application or selection process." back={['Community', '/community']} />
      <Band tight>
        <Split cols="1.2fr 1fr" top>
          <div className="card"><JoinForm /></div>
          <div className="stack">
            <h2>What happens next</h2>
            <div className="rows one">
              <div><h3>You join</h3><p>A confirmation appears as soon as you send the form.</p></div>
              <div><h3>We get in touch</h3><p>The team sends your WhatsApp group invitation privately.</p></div>
              <div><h3>You read with us</h3><p>Start with the current <Link href="/reading-room/books">Book of the Month</Link>.</p></div>
              <div><h3>Want the Dispatch too?</h3><p>Our newsletter has its own sign-up. <Link href="/dispatch/subscribe">Subscribe to the Dispatch</Link></p></div>
            </div>
          </div>
        </Split>
      </Band>
    </>
  )
}
