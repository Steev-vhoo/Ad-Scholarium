import { CurrentPrompt } from '@/components/CurrentPrompt'
import { Guidelines } from '@/components/sections'
import { Top } from '@/components/ui'
import { CHARLEY } from '@/components/nav'

export const metadata = { title: 'Current Prompt', description: 'Write something of your own. Open to all adults aged 18 and over.' }

export default function Page() {
  return (
    <>
      <Top tone="yellow" title="Current Prompt" intro="Write something of your own. Open to all adults aged 18 and over." back={['Charley, the Ink Be Your Own!', CHARLEY]} />
      <CurrentPrompt />
      <Guidelines />
    </>
  )
}
