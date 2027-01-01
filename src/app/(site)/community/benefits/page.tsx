import { Benefits } from '@/components/sections'
import { Band, Btn, Top } from '@/components/ui'
import { JOIN } from '@/components/nav'

export const metadata = { title: 'Member Benefits', description: 'What Scholarians receive. Membership is currently free.' }

export default function Page() {
  return (
    <>
      <Top title="Member Benefits" intro="What Scholarians receive. Membership is currently free." back={['Community', '/community']} />
      <Benefits full />
      <Band tight><div><Btn href={JOIN}>Become a Scholarian</Btn></div></Band>
    </>
  )
}
