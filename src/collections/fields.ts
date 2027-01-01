import type { Field } from 'payload'

export const slugify = (s: string) =>
  s.normalize('NFKD').replace(/[\u0300-\u036f'’]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80)

/** The web address ending. Filled in from the title when left blank. */
export const slug = (from = 'title'): Field => ({
  name: 'slug',
  label: 'Web address ending',
  type: 'text',
  unique: true,
  index: true,
  admin: { position: 'sidebar', description: 'Leave blank to create it from the title.' },
  hooks: {
    beforeValidate: [({ value, data }) => slugify(String(value || data?.[from] || '')) || undefined],
  },
})
export const title = (label = 'Title'): Field => ({ name: 'title', label, type: 'text', required: true })
export const image = (name: string, label: string, description?: string): Field => ({
  name, label, type: 'upload', relationTo: 'media', filterOptions: { mimeType: { contains: 'image' } }, admin: { description },
})
export const day = (name: string, label: string, required = false, description?: string): Field => ({
  name, label, type: 'date', required, index: true,
  admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' }, description },
})
export const moment = (name: string, label: string, required = false, description?: string): Field => ({
  name, label, type: 'date', required, index: true,
  admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy, HH:mm' }, description },
})
export const link = (name: string, label: string, description?: string): Field => ({
  name, label, type: 'text', admin: { description },
  validate: (v: unknown) => !v || /^https?:\/\/\S+$/i.test(String(v)) || 'Enter a full address that starts with https://',
})
