import { Band, Hold, Rich, Top } from '@/components/ui'
import { page } from '@/lib/data'

export const metadata = { title: 'Submission Terms', description: 'Ad Scholarium submission terms.' }

export default async function Page() {
  const legal = await page('legal')
  return (
    <>
      <Top title="Submission Terms" />
      <Band tight>{legal.terms ? <Rich data={legal.terms} /> : <Hold>This page is being finalised.</Hold>}</Band>
    </>
  )
}
