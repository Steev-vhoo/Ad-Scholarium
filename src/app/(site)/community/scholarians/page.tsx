import { Spotlights } from '@/components/sections'
import { Band, Btn, Top } from '@/components/ui'
import { JOIN } from '@/components/nav'

export const metadata = { title: 'Meet the Scholarians', description: 'Stories from our members, shared with their permission.' }

export default function Page() {
  return (
    <>
      <Top title="Meet the Scholarians" intro="Stories from our members, shared with their permission." back={['Community', '/community']} />
      <Spotlights full />
      <Band tight><div><Btn href={JOIN}>Become a Scholarian</Btn></div></Band>
    </>
  )
}
