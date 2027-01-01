import { Band, Btn, Top } from '@/components/ui'
import { page } from '@/lib/data'
import { CHARLEY } from '@/components/nav'

export const metadata = { title: 'Request Editorial Feedback', description: 'Ask the editorial team for their thoughts on your work.' }

export default async function Page() {
  const g = await page('writing')
  return (
    <>
      <Top tone="yellow" title="Request Editorial Feedback" intro="Ask the editorial team for their thoughts on your work." back={['Charley, the Ink Be Your Own!', CHARLEY]} />
      <Band tight>
        {g.feedback && <p className="lead pre">{g.feedback}</p>}
        <p>To ask, tick “I would like editorial feedback” on the submission form.</p>
        <div><Btn href={`${CHARLEY}/submit`}>Submit Your Work</Btn></div>
      </Band>
    </>
  )
}
