import { Upcoming } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'Upcoming Events', description: 'What is coming up, and how to take part.' }

export default function Page() {
  return (
    <>
      <Top title="Upcoming Events" intro="What is coming up, and how to take part." back={['Events & Experiences', '/events']} />
      <Upcoming full />
    </>
  )
}
