import { Conversations } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'Literary Conversations', description: 'Discussion topics and reflections from our reading.' }

export default function Page() {
  return (
    <>
      <Top title="Literary Conversations" intro="Discussion topics and reflections from our reading." back={['The Reading Room', '/reading-room']} />
      <Conversations full />
    </>
  )
}
