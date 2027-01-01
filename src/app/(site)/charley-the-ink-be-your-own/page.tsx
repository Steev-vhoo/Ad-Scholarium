import { CurrentPrompt } from '@/components/CurrentPrompt'
import { Featured, Gallery, Guidelines, PromptArchive } from '@/components/sections'
import { Btn, Section, Top } from '@/components/ui'
import { CHARLEY } from '@/components/nav'
import { page } from '@/lib/data'

export const metadata = { title: 'Charley, the Ink Be Your Own!', description: 'An open writing initiative with a new prompt every fortnight, for all adults aged 18 and over.' }

export default async function Page() {
  const g = await page('writing')
  return (
    <>
      <Top tone="yellow" title="Charley, the Ink Be Your Own!" intro="A new writing prompt every fortnight. Open to all adults aged 18 and over, not only Scholarians." nav={[['Current Prompt', `${CHARLEY}/current-prompt`], ['Gallery', `${CHARLEY}/gallery`], ['Featured Works', `${CHARLEY}/featured`], ['Prompt Archive', `${CHARLEY}/prompt-archive`], ['Guidelines', `${CHARLEY}/guidelines`], ['Editorial Feedback', `${CHARLEY}/editorial-feedback`]]}>
        <Btn href={`${CHARLEY}/submit`}>Submit Your Work</Btn>
      </Top>
      <CurrentPrompt />
      {g.about && <Section title="About the Initiative"><p className="lead pre">{g.about}</p></Section>}
      <Featured />
      <Gallery />
      <PromptArchive />
      <Guidelines />
      {g.feedback && <Section title="Request Editorial Feedback"><p className="lead pre">{g.feedback}</p></Section>}
    </>
  )
}
