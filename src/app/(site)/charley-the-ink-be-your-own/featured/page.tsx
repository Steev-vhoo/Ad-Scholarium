import { Featured } from '@/components/sections'
import { Top } from '@/components/ui'
import { CHARLEY } from '@/components/nav'

export const metadata = { title: 'Featured Works', description: 'Selected works, given extra editorial prominence.' }

export default function Page() {
  return (
    <>
      <Top tone="yellow" title="Featured Works" intro="Selected works, given extra editorial prominence." back={['Charley, the Ink Be Your Own!', CHARLEY]} />
      <Featured full />
    </>
  )
}
