import { Faqs } from '@/components/sections'
import { Band, Btn, Top } from '@/components/ui'
import { JOIN } from '@/components/nav'

export const metadata = { title: 'FAQs', description: 'How to join, take part and hear from us.' }

export default function Page() {
  return (
    <>
      <Top title="FAQs" intro="How to join, take part and hear from us." back={['Community', '/community']} />
      <Faqs full />
      <Band tight><div><Btn href={JOIN}>Become a Scholarian</Btn></div></Band>
    </>
  )
}
