import { APIError, type CollectionConfig } from 'payload'
import { fieldOnly, hideFrom, privateRecords, publicContent } from '../access'
import { CATEGORIES } from '../lib/categories'
import { decisionEmail, mail, type Decision } from '../lib/emails'
import { refreshHooks } from '../lib/revalidate'
import { image, moment, slug, slugify, title } from './fields'

const hidden = hideFrom('editorial')
const group = 'Charley, the Ink Be Your Own!'
const categories = CATEGORIES.map((c) => ({ ...c }))

export const Prompts: CollectionConfig = {
  ...publicContent('editorial'),
  slug: 'prompts',
  labels: { singular: 'Writing prompt', plural: 'Writing prompts' },
  admin: { group, hidden, useAsTitle: 'title', defaultColumns: ['title', 'opensAt', 'closesAt', '_status'] },
  defaultSort: '-opensAt',
  hooks: refreshHooks,
  fields: [
    title('Prompt title'),
    { name: 'prompt', label: 'The prompt', type: 'textarea', required: true },
    { name: 'theme', type: 'text' },
    { name: 'instructions', label: 'Extra instructions', type: 'textarea' },
    {
      type: 'row',
      fields: [
        moment('opensAt', 'Opens', true, 'Ghana time.'),
        {
          ...moment('closesAt', 'Closes', true),
          validate: (v: unknown, { siblingData }: { siblingData: { opensAt?: string } }) =>
            !v ? 'Choose a closing date.' : !siblingData?.opensAt || new Date(String(v)) > new Date(siblingData.opensAt) || 'The prompt must close after it opens.',
        } as never,
      ],
    },
    slug(),
  ],
}

export const PublishedWorks: CollectionConfig = {
  ...publicContent('editorial'),
  slug: 'published-works',
  labels: { singular: 'Published work', plural: 'Published works' },
  admin: { group, hidden, useAsTitle: 'title', defaultColumns: ['title', 'contributor', 'category', 'featured', '_status'], description: 'Setting a submission to Published creates its entry here. Correct or unpublish it here.' },
  defaultSort: '-publishedAt',
  hooks: refreshHooks,
  fields: [
    title('Title of work'),
    { name: 'contributor', label: 'Published under the name', type: 'text', required: true },
    { name: 'category', type: 'select', required: true, options: categories },
    { name: 'prompt', type: 'relationship', relationTo: 'prompts' },
    { name: 'body', label: 'The work', type: 'textarea', required: true, admin: { rows: 18, description: 'Line breaks appear exactly as typed.' } },
    image('image', 'Image'),
    { name: 'featured', label: 'Show in Featured Works', type: 'checkbox', defaultValue: false, index: true, admin: { position: 'sidebar', description: 'Extra editorial prominence, not a ranking.' } },
    { ...moment('publishedAt', 'Published on', true), defaultValue: () => new Date().toISOString() } as never,
    { name: 'submission', type: 'relationship', relationTo: 'submissions', access: { read: fieldOnly('editorial') }, admin: { position: 'sidebar', readOnly: true } },
    slug(),
  ],
}

export const SubmissionFiles: CollectionConfig = {
  slug: 'submission-files',
  labels: { singular: 'Submitted file', plural: 'Submitted files' },
  access: { ...privateRecords('editorial'), update: () => false },
  admin: { group, hidden, description: 'Private. Only the editorial team can open these.' },
  upload: { staticDir: 'private-uploads', mimeTypes: ['application/pdf', 'application/msword', 'application/x-cfb' /* how older .doc files are detected */, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'] },
  fields: [],
}

export const STATUSES = [
  { value: 'received', label: 'Received' },
  { value: 'review', label: 'In Review' },
  { value: 'revision', label: 'Revision Requested' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'declined', label: 'Declined' },
  { value: 'published', label: 'Published' },
  { value: 'withdrawn', label: 'Withdrawn / removed' },
]
const EMAILED = ['revision', 'accepted', 'declined', 'published']
const ro = { readOnly: true }
const fixed = { update: () => false }

export const Submissions: CollectionConfig = {
  slug: 'submissions',
  access: privateRecords('editorial'),
  admin: { group, hidden, useAsTitle: 'title', defaultColumns: ['title', 'contributorName', 'category', 'prompt', 'status', 'createdAt'], description: 'Private. Changing the status to Revision Requested, Accepted, Declined or Published emails the contributor.' },
  defaultSort: '-createdAt',
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'The work',
          fields: [
            title('Title of work'),
            { name: 'category', type: 'select', required: true, options: categories },
            { name: 'prompt', type: 'relationship', relationTo: 'prompts', required: true, access: fixed },
            { name: 'text', label: 'Text', type: 'textarea', admin: { rows: 20, description: 'If the work came as a file, paste the final text here before publishing.' } },
            { name: 'file', label: 'Submitted file', type: 'upload', relationTo: 'submission-files', access: fixed },
          ],
        },
        {
          label: 'Contributor',
          fields: [
            { name: 'contributorName', label: 'Full name', type: 'text', required: true },
            { name: 'penName', label: 'Name to publish under', type: 'text' },
            { name: 'email', type: 'email', required: true },
            { name: 'feedbackRequested', label: 'Asked for editorial feedback', type: 'checkbox', access: fixed },
          ],
        },
        {
          label: 'Permissions and record',
          fields: [
            {
              name: 'declarations', type: 'group', access: fixed, admin: { description: 'What the contributor agreed to when submitting. This cannot be edited.' },
              fields: [
                { name: 'adult', label: '18 or older', type: 'checkbox', admin: ro },
                { name: 'original', label: 'Original work, and AI guidance followed', type: 'checkbox', admin: ro },
                { name: 'publish', label: 'Non-exclusive permission to publish if accepted', type: 'checkbox', admin: ro },
                { name: 'terms', label: 'Read the Submission Terms and Privacy Notice', type: 'checkbox', admin: ro },
                { name: 'at', label: 'Agreed on', type: 'date', admin: { ...ro, date: { pickerAppearance: 'dayAndTime' } } },
              ],
            },
            { name: 'otherPermissions', label: 'Separate permissions', type: 'textarea', admin: { description: 'Record any permission for anthologies, commercial use or other uses, with the date.' } },
            {
              name: 'history', label: 'Decisions', type: 'array', access: fixed, admin: { ...ro, initCollapsed: false },
              fields: [{ name: 'status', type: 'select', options: STATUSES }, { name: 'at', type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } }, { name: 'by', type: 'text' }, { name: 'note', type: 'textarea' }],
            },
          ],
        },
      ],
    },
    { name: 'status', type: 'select', required: true, defaultValue: 'received', index: true, options: STATUSES, admin: { position: 'sidebar' } },
    { name: 'note', label: 'Note to the contributor', type: 'textarea', admin: { position: 'sidebar', description: 'Included in the email when you change the status. Cleared after sending.' } },
    { name: 'internalNotes', label: 'Editors’ notes (private)', type: 'textarea', admin: { position: 'sidebar' } },
    { name: 'publishedWork', type: 'relationship', relationTo: 'published-works', access: fixed, admin: { position: 'sidebar', readOnly: true } },
    { name: 'dedupeKey', type: 'text', unique: true, access: { read: () => false, update: () => false }, admin: { hidden: true } },
  ],
  hooks: {
    beforeChange: [
      async ({ data, originalDoc, operation, req, context }) => {
        const doc = { ...originalDoc, ...data }
        const changed = operation === 'create' || doc.status !== originalDoc?.status
        if (!changed) return data
        const user = req.user as { name?: string; email?: string } | null
        data.history = [...(originalDoc?.history ?? []), { status: doc.status, at: new Date().toISOString(), by: user?.name || user?.email || 'Website form', note: data.note || undefined }]
        if (operation === 'create') return data

        if (doc.status === 'published') {
          if (!doc.text?.trim()) throw new APIError('Paste the final text into the Text field before publishing.', 400, null, true)
          const prompt = typeof doc.prompt === 'object' ? doc.prompt?.id : doc.prompt
          const work = { title: doc.title, contributor: doc.penName || doc.contributorName, category: doc.category, prompt, body: doc.text, submission: originalDoc.id, _status: 'published' as const }
          const existing = typeof doc.publishedWork === 'object' ? doc.publishedWork?.id : doc.publishedWork
          const saved = existing
            ? await req.payload.update({ collection: 'published-works', id: existing, data: work, req })
            : await req.payload.create({ collection: 'published-works', data: { ...work, publishedAt: new Date().toISOString(), slug: `${slugify(doc.title) || 'work'}-${originalDoc.id}` }, req })
          data.publishedWork = saved.id
          context.slug = saved.slug
        } else if (originalDoc?.status === 'published' && doc.publishedWork) {
          const id = typeof doc.publishedWork === 'object' ? doc.publishedWork.id : doc.publishedWork
          await req.payload.update({ collection: 'published-works', id, data: { _status: 'draft' }, req })
        }
        context.emailNote = data.note
        context.statusChanged = true
        if (EMAILED.includes(doc.status)) data.note = null
        return data
      },
    ],
    afterChange: [
      async ({ doc, req, context }) => {
        if (!context.statusChanged || !EMAILED.includes(doc.status)) return
        context.statusChanged = false
        const m = decisionEmail(doc.status as Decision, doc.penName || doc.contributorName, doc.title, context.emailNote as string, context.slug as string)
        const settings = await req.payload.findGlobal({ slug: 'site-settings', req })
        await mail(req.payload, doc.email, m.subject, m.paras, { replyTo: settings.editorialInbox || undefined })
      },
    ],
    /** Deleting a submission also removes the private file, so a deletion request is complete. */
    afterDelete: [
      async ({ doc, req }) => {
        const file = typeof doc.file === 'object' ? doc.file?.id : doc.file
        if (file) await req.payload.delete({ collection: 'submission-files', id: file, req })
      },
    ],
  },
}
