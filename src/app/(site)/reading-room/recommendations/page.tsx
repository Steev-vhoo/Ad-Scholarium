import { Recommendations } from '@/components/sections'
import { Top } from '@/components/ui'

export const metadata = { title: 'Recommendations', description: 'Themed reading lists chosen by the editorial team.' }

export default function Page() {
  return (
    <>
      <Top title="Recommendations" intro="Themed reading lists chosen by the editorial team." back={['The Reading Room', '/reading-room']} />
      <Recommendations full />
    </>
  )
}
