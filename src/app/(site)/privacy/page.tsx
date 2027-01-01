import { Band, Hold, Rich, Top } from '@/components/ui'
import { page } from '@/lib/data'

export const metadata = { title: 'Privacy Notice', description: 'Ad Scholarium privacy notice.' }

export default async function Page() {
  const legal = await page('legal')
  return (
    <>
      <Top title="Privacy Notice" />
      <Band tight>{legal.privacy ? <Rich data={legal.privacy} /> : <Hold>This page is being finalised.</Hold>}</Band>
    </>
  )
}
