import { BookOfTheMonth, Challenges, Conversations, ReadingArchive, Recommendations, Reviews } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'The Reading Room', description: 'Discover books, follow the monthly read and join the conversation.' }

export default function Page() {
  return (
    <>
      <Top title="The Reading Room" intro="Discover books, follow the monthly read and join the conversation." nav={[['Book of the Month', '/reading-room/books'], ['Reviews', '/reading-room/reviews'], ['Recommendations', '/reading-room/recommendations'], ['Challenges', '/reading-room/challenges'], ['Conversations', '/reading-room/conversations'], ['Archive', '/reading-room/archive']]} />
      <BookOfTheMonth />
      <Reviews />
      <Recommendations />
      <Challenges />
      <Conversations />
      <ReadingArchive />
    </>
  )
}
