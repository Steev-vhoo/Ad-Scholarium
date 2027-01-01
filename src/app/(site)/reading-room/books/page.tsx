import { BookOfTheMonth, ReadingArchive } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'Book of the Month', description: 'This month’s read, with the schedule, daily target and check-in calls.' }

export default function Page() {
  return (
    <>
      <Top title="Book of the Month" intro="One book, read together." back={['The Reading Room', '/reading-room']} />
      <BookOfTheMonth />
      <ReadingArchive />
    </>
  )
}
