import type { Payload } from 'payload'
import { siteUrl } from './brevo'

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)
const wrap = (paras: string[], signoff: string) =>
  `<div style="background:#FCF4F0;padding:32px 16px;font-family:Arial,sans-serif;color:#222222;font-size:16px;line-height:1.55"><div style="max-width:560px;margin:0 auto;background:#ffffff;padding:32px"><p style="margin:0 0 24px;font-size:22px;color:#6D0101">AD SCHOLARIUM</p>${paras
    .map((p) => `<p style="margin:0 0 16px;white-space:pre-line">${esc(p)}</p>`)
    .join('')}<p style="margin:24px 0 0">${esc(signoff)}</p></div></div>`

/** Never throws: a mail problem must not lose a submission or block an editor. */
export async function mail(payload: Payload, to: string, subject: string, paras: string[], o: { signoff?: string; replyTo?: string } = {}) {
  const signoff = o.signoff ?? 'The Ad Scholarium Editorial Desk'
  try {
    await payload.sendEmail({ to, subject, replyTo: o.replyTo, html: wrap(paras, signoff), text: [...paras, signoff].join('\n\n') })
    return true
  } catch (err) {
    payload.logger.error({ err }, `Email failed: ${subject}`)
    return false
  }
}

export type Decision = 'revision' | 'accepted' | 'declined' | 'published'
export const decisionEmail = (d: Decision, name: string, title: string, note?: string | null, slug?: string) => {
  const extra = note?.trim() ? [`A note from the editors:\n${note.trim()}`] : []
  const hello = `Hello ${name},`
  switch (d) {
    case 'revision':
      return { subject: `A revision request for "${title}"`, paras: [hello, `Thank you for sending us "${title}". We would like to see some changes before we make a final decision.`, ...extra, 'Please reply to this email with your revised work.'] }
    case 'accepted':
      return { subject: `"${title}" has been accepted`, paras: [hello, `Thank you for sending us "${title}". We are glad to tell you that it has been accepted for Charley, the Ink Be Your Own!`, ...extra, 'You keep the copyright in your work.'] }
    case 'declined':
      return { subject: `About your submission "${title}"`, paras: [hello, `Thank you for sending us "${title}". We will not be publishing it this time.`, ...extra, 'You are welcome to write to a future prompt.'] }
    case 'published':
      return { subject: `"${title}" is now on our website`, paras: [hello, `Your work "${title}" is now published in the Community Gallery.`, `${siteUrl()}/charley-the-ink-be-your-own/gallery/${slug}`, ...extra] }
  }
}
