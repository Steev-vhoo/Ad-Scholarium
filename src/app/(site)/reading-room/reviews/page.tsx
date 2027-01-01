import { Reviews } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'Reviews', description: 'What our members and editors thought.' }

export default function Page() {
  return (
    <>
      <Top title="Reviews" intro="What our members and editors thought." back={['The Reading Room', '/reading-room']} />
      <Reviews full />
    </>
  )
}
