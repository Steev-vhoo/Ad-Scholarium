import Link from 'next/link'
import { SubmitForm } from '@/components/forms'
import { Band, Hold, Split, Top } from '@/components/ui'
import { currentPrompt, date, page } from '@/lib/data'
import { canUploadWork } from '@/lib/storage'
import { CHARLEY } from '@/components/nav'

export const metadata = { title: 'Submit Your Work', description: 'Send us your response to the current prompt.' }

export default async function Page() {
  const [p, g] = await Promise.all([currentPrompt(), page('writing')])
  return (
    <>
      <Top tone="yellow" title="Submit Your Work" intro="Send us your response to the current prompt." back={['Charley, the Ink Be Your Own!', CHARLEY]} />
      <Band tight>
        {!p ? <Hold>Submissions are closed until the next prompt opens. <Link href={`${CHARLEY}/guidelines`}>Read the guidelines</Link> while you wait.</Hold> : (
          <Split cols="1.5fr 1fr" top>
            <div className="card"><SubmitForm key={p.id} prompt={p.id} limits={g.limits ?? []} files={canUploadWork} /></div>
            <div className="stack">
              <h2>Writing to</h2>
              <h3>{p.title}</h3>
              <p className="pre">{p.prompt}</p>
              <p>Open until {date(p.closesAt)}.</p>
              <div className="rows one">
                <div><h3>We read everything</h3><p>Nothing is published automatically.</p></div>
                <div><h3>Publication is not guaranteed</h3><p>Accepted work joins the Community Gallery. Some is chosen for Featured Works.</p></div>
                {g.onePerPrompt && <div><h3>One per prompt</h3><p>Send one submission for each prompt.</p></div>}
              </div>
              <Link className="more" href={`${CHARLEY}/guidelines`}>Read the full guidelines</Link>
            </div>
          </Split>
        )}
      </Band>
    </>
  )
}
