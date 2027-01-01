'use server'
import { createHmac } from 'crypto'
import { headers } from 'next/headers'
import { after } from 'next/server'
import type { Payload } from 'payload'
import { newsletterReady, siteUrl, startSubscription } from './brevo'
import { CATEGORIES, checkLength } from './categories'
import { currentPrompt, db, page } from './data'
import { mail } from './emails'
import { NEWSLETTER_WORDING, type FormState } from './forms'
import { canUploadWork } from './storage'

const str = (f: FormData, k: string, max = 200) => String(f.get(k) ?? '').trim().slice(0, max)
const ticked = (f: FormData, k: string) => f.get(k) === 'on'
const isEmail = (s: string) => s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s)
const fail = (errors: FormState['errors'], message = 'Please check the highlighted answers.'): FormState => ({ ok: false, errors, message })
const EMAIL_ERR = 'Enter a full email address, such as name@example.com.'
const ADULT_ERR = 'You must be 18 or older.'
const broken = fail({}, 'Something went wrong on our side and nothing was sent. Please try again in a few minutes.')

/** Hidden field, Cloudflare Turnstile when configured, then an hourly cap per visitor. */
async function guard(payload: Payload, f: FormData, form: string): Promise<FormState | 'bot' | null> {
  if (f.get('website')) return 'bot'
  const h = await headers()
  const ip = h.get('x-real-ip') || h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (process.env.TURNSTILE_SECRET_KEY) {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: str(f, 'cf-turnstile-response', 3000), remoteip: ip }),
      signal: AbortSignal.timeout(8000),
    }).then((r) => r.json()).catch(() => null)
    if (!res?.success) return fail({}, 'The spam check did not finish. Please try again.')
  }
  const key = createHmac('sha256', payload.secret).update(`${form}:${ip}`).digest('hex')
  const hour = new Date(Date.now() - 36e5).toISOString()
  // Generous, because many phones on one mobile network can share an address.
  const { totalDocs } = await payload.count({ collection: 'form-attempts', where: { and: [{ key: { equals: key } }, { createdAt: { greater_than: hour } }] } })
  if (totalDocs >= 40) return fail({}, 'There have been too many messages from your network. Please try again in an hour.')
  await payload.create({ collection: 'form-attempts', data: { key } })
  after(() => payload.delete({ collection: 'form-attempts', where: { createdAt: { less_than: hour } } }).catch(() => {}))
  return null
}
const inboxes = (payload: Payload) => payload.findGlobal({ slug: 'site-settings' })
const isDuplicate = (e: unknown) => {
  const errs = (e as { data?: { errors?: { message?: string }[] } })?.data?.errors
  return !!errs?.some((x) => /unique/i.test(x.message ?? ''))
}

export async function join(_: FormState, f: FormData): Promise<FormState> {
  const d = { name: str(f, 'name'), email: str(f, 'email', 255).toLowerCase(), whatsapp: str(f, 'whatsapp', 30) }
  const errors: FormState['errors'] = {}
  if (!d.name) errors.name = 'Enter your full name.'
  if (!isEmail(d.email)) errors.email = EMAIL_ERR
  if (!/^\+?[\d\s()-]{9,20}$/.test(d.whatsapp)) errors.whatsapp = 'Enter your number, such as 024 000 0000. Add the country code if it is not a Ghana number.'
  if (!ticked(f, 'adult')) errors.adult = ADULT_ERR
  if (!ticked(f, 'privacy')) errors.privacy = 'Please read and agree to the Privacy Notice.'
  if (Object.keys(errors).length) return fail(errors)
  const done: FormState = { ok: true }
  const payload = await db()
  try {
    const g = await guard(payload, f, 'join')
    if (g === 'bot') return done
    if (g) return g
    // Someone who is already registered sees the same message, so the form never reveals who is a member.
    const { totalDocs } = await payload.count({ collection: 'members', where: { email: { equals: d.email } } })
    if (totalDocs) return done
    await payload.create({ collection: 'members', data: { ...d, status: 'new', adult: true, consentAt: new Date().toISOString() } })
    after(async () => {
      const to = (await inboxes(payload)).membershipInbox
      if (to) await mail(payload, to, 'A new Scholarian has registered', ['Someone has just joined. Open their registration to send the WhatsApp invitation:', `${siteUrl()}/admin/collections/members`], { signoff: 'Ad Scholarium website' })
    })
    return done
  } catch (err) {
    if (isDuplicate(err)) return done
    payload.logger.error({ err }, 'join failed')
    return broken
  }
}

export async function contact(_: FormState, f: FormData): Promise<FormState> {
  const topic = str(f, 'topic') as 'general' | 'partnership' | 'media'
  const d = { name: str(f, 'name'), email: str(f, 'email', 255), message: str(f, 'message', 5000) }
  const errors: FormState['errors'] = {}
  if (!['general', 'partnership', 'media'].includes(topic)) errors.topic = 'Choose what your message is about.'
  if (!d.name) errors.name = 'Enter your full name.'
  if (!isEmail(d.email)) errors.email = EMAIL_ERR
  if (d.message.length < 10) errors.message = 'Write a short message.'
  if (Object.keys(errors).length) return fail(errors)
  const payload = await db()
  try {
    const g = await guard(payload, f, 'contact')
    if (g === 'bot') return { ok: true }
    if (g) return g
    await payload.create({ collection: 'enquiries', data: { topic, ...d, status: 'new' } })
    after(async () => {
      const s = await inboxes(payload)
      const to = { general: s.generalInbox, partnership: s.partnershipsInbox, media: s.mediaInbox }[topic] || s.generalInbox
      const label = { general: 'General enquiry', partnership: 'Partnership enquiry', media: 'Media enquiry' }[topic]
      if (to) await mail(payload, to, `${label} from the website`, [`From: ${d.name} (${d.email})`, d.message], { replyTo: d.email, signoff: 'Ad Scholarium website' })
    })
    return { ok: true }
  } catch (err) {
    payload.logger.error({ err }, 'contact failed')
    return broken
  }
}

export async function subscribe(_: FormState, f: FormData): Promise<FormState> {
  const email = str(f, 'email', 255).toLowerCase()
  const errors: FormState['errors'] = {}
  if (!isEmail(email)) errors.email = EMAIL_ERR
  if (!ticked(f, 'consent')) errors.consent = 'Tick the box to agree to receive our emails.'
  if (Object.keys(errors).length) return fail(errors)
  const payload = await db()
  try {
    const g = await guard(payload, f, 'subscribe')
    if (g === 'bot') return { ok: true }
    if (g) return g
    // Never say "check your inbox" when nothing was sent.
    if (!newsletterReady()) return fail({}, 'Newsletter sign-up is not open yet. Please come back soon.')
    const rec = await payload.create({ collection: 'newsletter-consents', data: { email, wording: NEWSLETTER_WORDING, sentToBrevo: false } })
    await startSubscription(email)
    await payload.update({ collection: 'newsletter-consents', id: rec.id, data: { sentToBrevo: true } })
    return { ok: true }
  } catch (err) {
    payload.logger.error({ err }, 'subscribe failed')
    return broken
  }
}

const MAX_FILE = 3_500_000
/** Checks what the file really is, not just its name. */
function fileType(name: string, b: Buffer) {
  const ext = name.toLowerCase().split('.').pop()
  if (ext === 'pdf' && b.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf'
  if (ext === 'docx' && b.subarray(0, 4).toString('hex') === '504b0304') return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  if (ext === 'doc' && b.subarray(0, 8).toString('hex') === 'd0cf11e0a1b11ae1') return 'application/msword'
  return null
}

export async function submitWork(_: FormState, f: FormData): Promise<FormState> {
  const d = { contributorName: str(f, 'name'), penName: str(f, 'penName'), email: str(f, 'email', 255).toLowerCase(), title: str(f, 'title') }
  const category = CATEGORIES.find((c) => c.value === str(f, 'category'))?.value
  const text = String(f.get('text') ?? '').replace(/\r\n/g, '\n').trim()
  const upload = f.get('file')
  const file = upload instanceof File && upload.size > 0 ? upload : null
  const errors: FormState['errors'] = {}
  if (!d.contributorName) errors.name = 'Enter your full name.'
  if (!isEmail(d.email)) errors.email = EMAIL_ERR
  if (!d.title) errors.title = 'Enter a title. "Untitled" is fine.'
  if (!category) errors.category = 'Choose a category.'
  if (!text && !file) errors.text = canUploadWork ? 'Type or paste your work, or upload a file below.' : 'Type or paste your work.'
  if (text && file) errors.file = 'Send your work one way only: clear the text box or remove the file.'
  if (file && !canUploadWork) errors.text = 'File uploads are not available yet. Please paste your work here.'
  if (text.length > 40_000) errors.text = 'This is too long for the form.'
  if (file && file.size > MAX_FILE) errors.file = 'The file is too big. The limit is 3.5 MB.'
  if (!ticked(f, 'adult')) errors.adult = ADULT_ERR
  if (!ticked(f, 'original')) errors.original = 'Confirm that this is your own original work.'
  if (!ticked(f, 'publish')) errors.publish = 'We can only consider work we have permission to publish.'
  if (!ticked(f, 'terms')) errors.terms = 'Please read and agree to the Submission Terms and Privacy Notice.'

  const payload = await db()
  let fileId: number | undefined
  try {
    const rules = await page('writing')
    if (text && category && !errors.text) {
      const e = checkLength(text, rules.limits?.find((l) => l.category === category))
      if (e) errors.text = e
    }
    const bytes = file && !errors.file ? Buffer.from(await file.arrayBuffer()) : null
    const mimetype = file && bytes ? fileType(file.name, bytes) : null
    if (bytes && !mimetype) errors.file = 'Upload a Word (.doc or .docx) or PDF file.'
    if (Object.keys(errors).length || !category) return fail(errors)

    const prompt = await currentPrompt()
    if (!prompt) return fail({}, 'This prompt has closed. Please come back for the next one.')
    if (String(prompt.id) !== str(f, 'prompt')) return fail({}, 'A new prompt has opened since you loaded this page. Copy your work, then reload the page to see it.')

    const g = await guard(payload, f, 'submit')
    if (g === 'bot') return { ok: true }
    if (g) return g

    const dedupeKey = rules.onePerPrompt ? `${prompt.id}:${d.email}` : undefined
    const repeat = fail({ email: 'We already have a submission from this email address for this prompt.' })
    if (dedupeKey && (await payload.count({ collection: 'submissions', where: { dedupeKey: { equals: dedupeKey } } })).totalDocs) return repeat

    if (file && bytes && mimetype) {
      const ext = file.name.toLowerCase().split('.').pop()
      try {
        const saved = await payload.create({ collection: 'submission-files', data: {}, file: { data: bytes, mimetype, name: `submission-${crypto.randomUUID()}.${ext}`, size: bytes.length } })
        fileId = saved.id
      } catch (err) {
        if ((err as { name?: string }).name !== 'ValidationError') throw err
        return fail({ file: 'This file seems to be damaged. Save it again, or paste your work into the box above.' })
      }
    }
    try {
      await payload.create({
        collection: 'submissions',
        data: { ...d, penName: d.penName || undefined, category, text: text || undefined, file: fileId, prompt: prompt.id, status: 'received', dedupeKey, feedbackRequested: ticked(f, 'feedback'), declarations: { adult: true, original: true, publish: true, terms: true, at: new Date().toISOString() } },
      })
    } catch (err) {
      if (fileId) await payload.delete({ collection: 'submission-files', id: fileId }).catch(() => {})
      if (isDuplicate(err)) return repeat
      throw err
    }
    after(async () => {
      const s = await inboxes(payload)
      await mail(payload, d.email, `We have received "${d.title}"`, [`Hello ${d.penName || d.contributorName},`, `Thank you for sending us "${d.title}". The editorial team will read it and email you when a decision is made.`, 'Publication is not guaranteed. You keep the copyright in your work.', ...(ticked(f, 'feedback') ? ['You asked for editorial feedback. We give it when we have the capacity, so we cannot promise it.'] : [])], { replyTo: s.editorialInbox || undefined })
      if (s.editorialInbox) await mail(payload, s.editorialInbox, 'A new submission has arrived', [`"${d.title}" is ready to review:`, `${siteUrl()}/admin/collections/submissions`], { signoff: 'Ad Scholarium website' })
    })
    return { ok: true }
  } catch (err) {
    payload.logger.error({ err }, 'submission failed')
    return broken
  }
}
