import { ContactForm } from '@/components/forms'
import { first } from '@/components/Filters'
import { Band, Split, Top } from '@/components/ui'
import { page } from '@/lib/data'

export const metadata = { title: 'Contact & Partnerships', description: 'General enquiries, sponsorship and partnerships, and media enquiries.' }
type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function Page({ searchParams }: Props) {
  const about = first((await searchParams).about)
  const s = await page('site-settings')
  const mail = (e?: string | null) => (e ? <a href={`mailto:${e}`}>{e}</a> : 'Use the form on this page.')
  return (
    <>
      <Top title="Contact & Partnerships" intro="Questions, ideas, partnerships and press: start here." />
      <Band tight>
        <Split cols="1fr 1.1fr" top>
          <div className="rows one">
            <div><h2>General Enquiries</h2><p>{mail(s.generalEmail)}</p>{s.phone && <p>{s.phone}</p>}</div>
            <div><h2>Sponsorship & Partnerships</h2>{s.partnershipsText && <p className="pre">{s.partnershipsText}</p>}<p>{mail(s.partnershipsEmail)}</p></div>
            <div><h2>Media Enquiries</h2><p>{mail(s.mediaEmail)}</p></div>
          </div>
          <div className="card stack"><h2>Send a message</h2><ContactForm topic={['partnership', 'media'].includes(about) ? about : undefined} /></div>
        </Split>
      </Band>
    </>
  )
}
