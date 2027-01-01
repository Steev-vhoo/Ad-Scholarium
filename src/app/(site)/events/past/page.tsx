import { PastEvents } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'Past Events', description: 'Recaps, photographs and thanks.' }

export default function Page() {
  return (
    <>
      <Top title="Past Events" intro="Recaps, photographs and thanks." back={['Events & Experiences', '/events']} />
      <PastEvents full />
    </>
  )
}
