import type { CollectionConfig } from 'payload'
import { hideFrom, openRead, only, publicContent, type Role } from '../access'
import { refreshHooks } from '../lib/revalidate'
import { day, image, link, moment, slug, title } from './fields'

const make = (roles: Role[], c: Omit<CollectionConfig, 'access' | 'versions'>): CollectionConfig => ({
  ...publicContent(...roles),
  ...c,
  hooks: refreshHooks,
  admin: { useAsTitle: 'title', hidden: hideFrom(...roles), ...c.admin },
})
const ED: Role[] = ['editorial']

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Public image or file', plural: 'Public images and files' },
  access: {
    read: () => true,
    create: only('editorial', 'community', 'events'),
    update: only('editorial', 'community', 'events'),
    delete: only('editorial', 'community', 'events'),
  },
  custom: openRead,
  hooks: refreshHooks,
  admin: { group: 'Library', description: 'Everything here is public. Never upload submissions or private documents.' },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'application/pdf'],
    resizeOptions: { width: 2000, withoutEnlargement: true },
  },
  fields: [
    { name: 'alt', label: 'Describe the image', type: 'text', required: true, admin: { description: 'Read aloud to people who cannot see it.' } },
    { name: 'credit', label: 'Photo credit', type: 'text' },
    {
      name: 'permission', label: 'We have permission to publish this, including from anyone shown in it', type: 'checkbox', required: true,
      validate: (v: unknown) => v === true || 'Confirm permission before uploading.',
      access: { read: ({ req }) => !!req.user },
    },
  ],
}

export const Books = make(ED, {
  slug: 'books',
  labels: { singular: 'Monthly book', plural: 'Monthly books' },
  admin: { group: 'Reading Room', defaultColumns: ['title', 'author', 'month', '_status'] },
  defaultSort: '-month',
  fields: [
    title('Book title'),
    { name: 'author', type: 'text', required: true },
    { ...day('month', 'Month', true, 'This becomes the Book of the Month on the 1st, and moves to the archive when the next one starts.') } as never,
    image('cover', 'Cover image', 'The front cover on its own, with nothing else in the picture.'),
    { name: 'description', type: 'textarea' },
    { name: 'dailyTarget', label: 'Daily reading target', type: 'text', admin: { placeholder: '12 pages a day' } },
    { name: 'checkIns', label: 'Check-in calls', type: 'array', fields: [moment('date', 'Date and time', true), { name: 'note', type: 'text', label: 'What to have read' }] },
    image('schedule', 'Reading schedule graphic', 'Visitors can download this.'),
    link('playlist', 'Playlist link'),
    { name: 'activity', label: 'What happened that month', type: 'richText', admin: { description: 'For the archive, once the month is over.' } },
    slug(),
  ],
})
export const Reviews = make(ED, {
  slug: 'reviews',
  admin: { group: 'Reading Room', defaultColumns: ['title', 'reviewer', 'date', '_status'] },
  defaultSort: '-date',
  fields: [title('Book title'), { name: 'author', label: 'Book author', type: 'text' }, { name: 'reviewer', label: 'Reviewed by', type: 'text', required: true }, day('date', 'Date', true), image('cover', 'Cover image'), { name: 'excerpt', label: 'Opening lines', type: 'textarea', required: true, maxLength: 300 }, { name: 'body', label: 'Review', type: 'richText', required: true }, slug()],
})
export const Recommendations = make(ED, {
  slug: 'recommendations',
  labels: { singular: 'Recommendation list', plural: 'Recommendation lists' },
  admin: { group: 'Reading Room' },
  defaultSort: '-date',
  fields: [title('List theme'), day('date', 'Date', true), { name: 'intro', type: 'textarea' }, { name: 'books', type: 'array', required: true, minRows: 1, fields: [{ name: 'title', type: 'text', required: true }, { name: 'author', type: 'text', required: true }, image('cover', 'Cover image'), { name: 'note', label: 'Why we recommend it', type: 'textarea' }] }],
})
export const Challenges = make(ED, {
  slug: 'challenges',
  labels: { singular: 'Reading challenge', plural: 'Reading challenges' },
  admin: { group: 'Reading Room' },
  defaultSort: '-startDate',
  fields: [title('Challenge name'), day('startDate', 'Starts', true), day('endDate', 'Ends', false, 'The challenge moves to past challenges after this day.'), image('image', 'Graphic'), { name: 'summary', type: 'textarea', required: true }, { name: 'body', label: 'How it works', type: 'richText' }, slug()],
})
export const Conversations = make(ED, {
  slug: 'conversations',
  labels: { singular: 'Literary conversation', plural: 'Literary conversations' },
  admin: { group: 'Reading Room' },
  defaultSort: '-date',
  fields: [title('Topic'), day('date', 'Date', true), { name: 'excerpt', label: 'Short summary', type: 'textarea', required: true }, { name: 'body', type: 'richText', required: true }, slug()],
})
export const Editions = make(ED, {
  slug: 'editions',
  labels: { singular: 'Dispatch edition', plural: 'Dispatch editions' },
  admin: { group: 'Dispatch', defaultColumns: ['title', 'issue', 'date', '_status'] },
  defaultSort: '-date',
  fields: [title('Edition title'), { name: 'issue', label: 'Issue number', type: 'number', min: 1 }, day('date', 'Date', true), image('cover', 'Cover image'), { name: 'intro', label: 'Opening lines', type: 'textarea', required: true }, { name: 'body', type: 'richText' }, slug()],
})
export const Articles = make(ED, {
  slug: 'articles',
  labels: { singular: 'Feature or column', plural: 'Features and columns' },
  admin: { group: 'Dispatch', defaultColumns: ['title', 'column', 'author', 'date', '_status'] },
  defaultSort: '-date',
  fields: [title(), { name: 'column', label: 'Column name', type: 'text', admin: { description: 'Leave blank for a one-off feature.' } }, { name: 'author', label: 'Written by', type: 'text', required: true }, day('date', 'Date', true), { name: 'edition', label: 'Part of edition', type: 'relationship', relationTo: 'editions' }, image('image', 'Main image'), { name: 'excerpt', label: 'Short introduction', type: 'textarea', required: true }, { name: 'body', type: 'richText', required: true }, slug()],
})
export const Events = make(['events'], {
  slug: 'events',
  admin: { group: 'Events', defaultColumns: ['title', 'kind', 'startsAt', '_status'], description: 'A draft stays hidden from the website. Publish only when the details are approved.' },
  defaultSort: '-startsAt',
  fields: [
    title('Event name'),
    { name: 'kind', label: 'Type', type: 'select', required: true, defaultValue: 'community', options: [{ value: 'community', label: 'Community event' }, { value: 'flagship', label: 'Flagship experience' }] },
    { type: 'row', fields: [moment('startsAt', 'Starts', false, 'Ghana time. Leave blank for a recurring event with no single date.'), moment('endsAt', 'Ends')] },
    { name: 'recurring', label: 'How often it happens', type: 'text', admin: { description: 'For recurring events.' } },
    { name: 'summary', label: 'One-line description', type: 'textarea', required: true },
    image('artwork', 'Artwork or photo'),
    { name: 'description', type: 'richText' },
    { name: 'programme', type: 'array', fields: [{ name: 'time', type: 'text', required: true }, { name: 'item', type: 'text', required: true }] },
    { type: 'row', fields: [{ name: 'venue', label: 'Venue name', type: 'text' }, link('mapUrl', 'Map link')] },
    { name: 'address', label: 'Address and directions', type: 'textarea' },
    link('registerUrl', 'Registration or ticket link'),
    { name: 'registerNote', label: 'Registration or ticket details', type: 'textarea' },
    { name: 'partners', type: 'array', fields: [{ name: 'name', type: 'text', required: true }, image('logo', 'Logo'), link('url', 'Website')] },
    { name: 'recap', label: 'After the event', type: 'richText' },
    { name: 'gallery', label: 'Event photos', type: 'upload', relationTo: 'media', hasMany: true },
    slug(),
  ],
})
export const Spotlights = make(['community'], {
  slug: 'spotlights',
  labels: { singular: 'Member spotlight', plural: 'Member spotlights' },
  admin: { group: 'Community', useAsTitle: 'name' },
  defaultSort: '-date',
  fields: [{ name: 'name', type: 'text', required: true }, day('date', 'Date', true), image('photo', 'Portrait', 'One person, plain background.'), { name: 'story', type: 'textarea', required: true }, { name: 'permission', label: 'This member has agreed to this being published', type: 'checkbox', required: true, validate: (v: unknown) => v === true || 'Get the member’s permission first.', access: { read: ({ req }) => !!req.user } }],
})
export const ImpactReports = make(ED, {
  slug: 'impact-reports',
  labels: { singular: 'Impact report', plural: 'Impact reports' },
  admin: { group: 'Pages' },
  defaultSort: '-date',
  fields: [title('Report title'), day('date', 'Date', true), { name: 'summary', type: 'textarea', required: true }, { name: 'file', label: 'Report file (PDF)', type: 'upload', relationTo: 'media' }],
})
export const Products = make([], {
  slug: 'products',
  labels: { singular: 'Shop item', plural: 'Shop items' },
  admin: { group: 'Pages', description: 'A showcase only. There is no online checkout.' },
  orderable: true,
  fields: [title('Item name'), image('image', 'Photo', 'The item on its own, plain background.'), { name: 'description', type: 'textarea' }],
})
