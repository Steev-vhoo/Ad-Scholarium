import { Activities } from '@/components/sections'
import { Band, Btn, Top } from '@/components/ui'
import { JOIN } from '@/components/nav'

export const metadata = { title: 'Community Activities', description: 'Reading discussions, challenges and gatherings.' }

export default function Page() {
  return (
    <>
      <Top title="Community Activities" intro="Reading discussions, challenges and gatherings." back={['Community', '/community']} />
      <Activities full />
      <Band tight><div><Btn href={JOIN}>Become a Scholarian</Btn></div></Band>
    </>
  )
}
