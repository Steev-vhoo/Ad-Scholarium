import { Activities, Benefits, Faqs, Spotlights } from '@/components/sections'
import { Btn, Top } from '@/components/ui'
import { JOIN } from '@/components/nav'

export const metadata = { title: 'Community', description: 'Meet the Scholarians and see how to take part in the Ad Scholarium community.' }

export default function Page() {
  return (
    <>
      <Top title="Community" script="The Chapter People" intro="Members are known as Scholarians. Membership is for adults aged 18 and over, and is currently free." nav={[['Meet the Scholarians', '/community/scholarians'], ['Community Activities', '/community/activities'], ['Member Benefits', '/community/benefits'], ['FAQs', '/community/faqs']]}>
        <Btn href={JOIN} kind="yellow">Become a Scholarian</Btn>
      </Top>
      <Spotlights />
      <Activities />
      <Benefits />
      <Faqs />
    </>
  )
}
