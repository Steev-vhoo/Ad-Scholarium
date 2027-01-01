import { APIError, type CollectionConfig } from 'payload'
import { fieldOnly, hasRole, hideFrom, only, privateRecords } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Team member', plural: 'Team accounts' },
  auth: { maxLoginAttempts: 5, lockTime: 15 * 60 * 1000, tokenExpiration: 8 * 60 * 60, cookies: { sameSite: 'Lax', secure: process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https') } },
  admin: { useAsTitle: 'name', group: 'Administration', hidden: hideFrom(), defaultColumns: ['name', 'email', 'roles'] },
  access: {
    read: ({ req }) => hasRole(req.user) || (req.user ? { id: { equals: req.user.id } } : false),
    create: only(),
    update: ({ req }) => hasRole(req.user) || (req.user ? { id: { equals: req.user.id } } : false),
    delete: only(),
    unlock: only(),
    admin: ({ req }) => !!req.user,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'roles', type: 'select', hasMany: true, required: true, saveToJWT: true,
      access: { create: fieldOnly(), update: fieldOnly() },
      options: [
        { value: 'admin', label: 'Website Administrator' },
        { value: 'editorial', label: 'Editorial Administrator' },
        { value: 'community', label: 'Community Administrator' },
        { value: 'events', label: 'Events Administrator' },
      ],
    },
  ],
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (data?.password && String(data.password).length < 12) throw new APIError('Use a password of at least 12 characters.', 400, null, true)
        // The very first account sets the site up, so it is always a Website Administrator.
        if (operation === 'create' && data && (await req.payload.count({ collection: 'users', req })).totalDocs === 0) data.roles = ['admin']
        return data
      },
    ],
  },
}

export const Members: CollectionConfig = {
  slug: 'members',
  labels: { singular: 'Scholarian', plural: 'Membership registrations' },
  access: privateRecords('community'),
  admin: { group: 'Community', hidden: hideFrom('community'), useAsTitle: 'name', defaultColumns: ['name', 'whatsapp', 'status', 'createdAt'], description: 'Private. Send each new member their WhatsApp invitation, then mark them as invited.' },
  defaultSort: '-createdAt',
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'whatsapp', label: 'WhatsApp number', type: 'text', required: true },
    { name: 'status', type: 'select', required: true, defaultValue: 'new', index: true, options: [{ value: 'new', label: 'New: send invitation' }, { value: 'invited', label: 'Invited' }, { value: 'left', label: 'Left' }], admin: { position: 'sidebar' } },
    { name: 'adult', label: 'Declared they are 18 or older', type: 'checkbox', access: { update: () => false } },
    { name: 'consentAt', label: 'Agreed to the Privacy Notice on', type: 'date', access: { update: () => false }, admin: { date: { pickerAppearance: 'dayAndTime' } } },
    { name: 'notes', type: 'textarea' },
  ],
}

export const TOPICS = [
  { value: 'general', label: 'General enquiry' },
  { value: 'partnership', label: 'Sponsorship or partnership' },
  { value: 'media', label: 'Media enquiry' },
]
export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  access: privateRecords('community'),
  admin: { group: 'Community', hidden: hideFrom('community'), useAsTitle: 'name', defaultColumns: ['name', 'topic', 'status', 'createdAt'] },
  defaultSort: '-createdAt',
  fields: [
    { name: 'topic', type: 'select', required: true, options: TOPICS },
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'message', type: 'textarea', required: true },
    { name: 'status', type: 'select', defaultValue: 'new', options: [{ value: 'new', label: 'New' }, { value: 'done', label: 'Answered' }], admin: { position: 'sidebar' } },
  ],
}

export const NewsletterConsents: CollectionConfig = {
  slug: 'newsletter-consents',
  labels: { singular: 'Newsletter consent', plural: 'Newsletter consents' },
  access: { ...privateRecords(), update: () => false },
  admin: { group: 'Dispatch', hidden: hideFrom(), useAsTitle: 'email', defaultColumns: ['email', 'sentToBrevo', 'createdAt'], description: 'A record of who asked to subscribe, and the words they agreed to. Brevo holds the confirmed list.' },
  defaultSort: '-createdAt',
  fields: [
    { name: 'email', type: 'email', required: true, index: true },
    { name: 'wording', label: 'Words agreed to', type: 'text' },
    { name: 'sentToBrevo', label: 'Passed to Brevo', type: 'checkbox' },
  ],
}

/** Counts form posts per visitor to slow down abuse. Holds a one-way code, never an address. */
export const FormAttempts: CollectionConfig = {
  slug: 'form-attempts',
  access: { read: () => false, create: () => false, update: () => false, delete: () => false },
  admin: { hidden: true },
  fields: [{ name: 'key', type: 'text', required: true, index: true }],
}
