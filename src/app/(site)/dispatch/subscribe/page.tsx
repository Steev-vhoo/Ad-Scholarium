import { NewsForm } from '@/components/forms'
import { Band, Hold, Split, Top } from '@/components/ui'

export const metadata = { title: 'Subscribe to the Dispatch', description: 'Get The Scholarium Dispatch by email, twice a month.' }
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function Page({ searchParams }: Props) {
  const confirmed = !!(await searchParams).confirmed
  return (
    <>
      <Top title="Subscribe" intro="Get The Scholarium Dispatch by email, twice a month." back={['The Scholarium Dispatch', '/dispatch']} />
      <Band tight>
        {confirmed ? <Hold>Your subscription is confirmed. Look out for the next edition.</Hold> : <Split><div className="card"><NewsForm /></div><div className="stack"><h2>What you will receive</h2><p className="lead">Editorial features, columns and community news from The Ad Scholarium Editorial Desk.</p><p>You can unsubscribe from a link in any email.</p></div></Split>}
      </Band>
    </>
  )
}
