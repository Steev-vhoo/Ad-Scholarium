import { PromptArchive } from '@/components/sections'
import { Top } from '@/components/ui'
import { CHARLEY } from '@/components/nav'

export const metadata = { title: 'Prompt Archive', description: 'Every prompt so far, with the work it inspired.' }

export default function Page() {
  return (
    <>
      <Top tone="yellow" title="Prompt Archive" intro="Every prompt so far, with the work it inspired." back={['Charley, the Ink Be Your Own!', CHARLEY]} />
      <PromptArchive full />
    </>
  )
}
