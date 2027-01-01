import { CommunityEvents, Flagship, PastEvents, Upcoming } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'Events & Experiences', description: 'Community gatherings and flagship experiences from Ad Scholarium.' }

export default function Page() {
  return (
    <>
      <Top title="Events & Experiences" intro="Small community gatherings and larger flagship experiences, each with its own page." nav={[['Flagship Experiences', '#flagship'], ['Upcoming Events', '/events/upcoming'], ['Community Events', '#community'], ['Past Events', '/events/past']]} />
      <Flagship />
      <Upcoming />
      <CommunityEvents id="community" />
      <PastEvents />
    </>
  )
}
