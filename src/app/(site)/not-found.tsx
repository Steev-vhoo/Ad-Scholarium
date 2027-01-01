import { Btn, Top } from '@/components/ui'

export default function NotFound() {
  return <Top title="This page is missing" intro="It may have been moved, or taken down."><Btn href="/" kind="yellow">Go to the homepage</Btn></Top>
}
