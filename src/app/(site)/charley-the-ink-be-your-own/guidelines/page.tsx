import { Guidelines } from '@/components/sections'
import { Band, Btn, Top } from '@/components/ui'
import { CHARLEY } from '@/components/nav'

export const metadata = { title: 'Submission Guidelines', description: 'Who can submit, how long it should be, and what happens to your work.' }

export default function Page() {
  return (
    <>
      <Top tone="yellow" title="Submission Guidelines" intro="Who can submit, how long it should be, and what happens to your work." back={['Charley, the Ink Be Your Own!', CHARLEY]} />
      <Guidelines full />
      <Band tight><div><Btn href={`${CHARLEY}/submit`}>Submit Your Work</Btn></div></Band>
    </>
  )
}
