import { Challenges } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'Reading Challenges', description: 'Current and past challenges to stretch your reading.' }

export default function Page() {
  return (
    <>
      <Top title="Reading Challenges" intro="Current and past challenges to stretch your reading." back={['The Reading Room', '/reading-room']} />
      <Challenges full />
    </>
  )
}
