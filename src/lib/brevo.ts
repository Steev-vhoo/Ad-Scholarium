import type { EmailAdapter, SendEmailOptions } from 'payload'

const API = 'https://api.brevo.com/v3'
const call = (path: string, body: unknown) =>
  fetch(API + path, {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY!, 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(10_000),
  })

const addresses = (to: SendEmailOptions['to']) =>
  (Array.isArray(to) ? to : [to])
    .filter(Boolean)
    .map((t) => (typeof t === 'string' ? { email: t } : { email: t!.address, name: t!.name || undefined }))

/** Sends site email through Brevo. Without an API key it only logs the subject, so nothing leaves a test site. */
export const brevoAdapter: EmailAdapter<unknown> = ({ payload }) => ({
  name: 'brevo',
  defaultFromAddress: process.env.EMAIL_FROM || 'no-reply@example.com',
  defaultFromName: 'Ad Scholarium',
  sendEmail: async (m) => {
    if (!process.env.BREVO_API_KEY) {
      payload.logger.info(`[email not sent, no BREVO_API_KEY] ${m.subject}`)
      return
    }
    const replyTo = typeof m.replyTo === 'string' ? { email: m.replyTo } : undefined
    const res = await call('/smtp/email', {
      sender: { email: process.env.EMAIL_FROM, name: 'Ad Scholarium' },
      to: addresses(m.to),
      replyTo,
      subject: m.subject,
      htmlContent: m.html || undefined,
      textContent: m.text || undefined,
    })
    if (!res.ok) throw new Error(`Brevo refused an email (${res.status})`)
  },
})

export const newsletterReady = () =>
  !!(process.env.BREVO_API_KEY && process.env.BREVO_LIST_ID && process.env.BREVO_DOI_TEMPLATE_ID)

/** Double opt-in: Brevo emails a confirmation link, and adds the person only after they click it. */
export async function startSubscription(email: string) {
  const res = await call('/contacts/doubleOptinConfirmation', {
    email,
    includeListIds: [Number(process.env.BREVO_LIST_ID)],
    templateId: Number(process.env.BREVO_DOI_TEMPLATE_ID),
    redirectionUrl: `${siteUrl()}/dispatch/subscribe?confirmed=1`,
  })
  if (!res.ok) throw new Error(`Brevo refused a subscription (${res.status})`)
}
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '')
