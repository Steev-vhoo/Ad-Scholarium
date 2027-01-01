import type { Field, GlobalConfig } from 'payload'
import { fieldOnly, hideFrom, publicGlobal, type Role } from './access'
import { image, link } from './collections/fields'
import { CATEGORIES, DEFAULT_LIMITS } from './lib/categories'
import { refreshGlobal } from './lib/revalidate'

const page = (slug: string, label: string, roles: Role[], fields: Field[], description?: string): GlobalConfig => ({
  ...publicGlobal(...roles), slug, label, hooks: refreshGlobal, fields,
  admin: { group: 'Pages', hidden: hideFrom(...roles), description: description ?? 'Anything left blank shows a short holding message, or is left off the page.' },
})
const text = (name: string, label: string, defaultValue?: string): Field => ({ name, label, type: 'textarea', defaultValue })
const list = (name: string, label: string, a: [string, string], b: [string, string], bRequired = true): Field => ({
  name, label, type: 'array', fields: [{ name: a[0], label: a[1], type: 'text', required: true }, { name: b[0], label: b[1], type: 'textarea', required: bRequired }],
})
const inbox = (name: string, label: string): Field => ({ name, label, type: 'email', access: { read: fieldOnly() } })

export const globals: GlobalConfig[] = [
  page('home', 'Home', ['editorial'], [
    { name: 'headline', type: 'textarea', required: true, defaultValue: 'Classy minds.\nMessy bookshelves.' },
    text('intro', 'Introduction', 'An open literary community that brings people together through reading, ideas, publications and cultural experiences.'),
    image('readingImage', 'Reading Room picture', 'One open book. A drawing shows until you add a photo.'),
    image('dispatchImage', 'Dispatch picture', 'One page.'),
    image('writingImage', 'Writing picture', 'One hand, one pen.'),
    image('eventsImage', 'Events picture', 'One clear moment.'),
    image('communityImage', 'Community photo', 'Shown beside Become a Scholarian.'),
  ]),
  page('about', 'About', ['editorial'], [
    { name: 'story', label: 'Our Story', type: 'richText' }, image('storyImage', 'Story photo'),
    text('vision', 'Vision'), text('mission', 'Mission'), list('values', 'Values', ['name', 'Value'], ['meaning', 'What it means in practice']),
  ]),
  page('community', 'Community', ['community'], [
    list('activities', 'Community activities', ['name', 'Activity'], ['detail', 'How and when it happens']),
    image('activitiesImage', 'Activities photo'),
    list('benefits', 'Member benefits', ['name', 'Benefit'], ['detail', 'Short explanation']),
    { ...list('faqs', 'FAQs', ['question', 'Question'], ['answer', 'Answer']),
      defaultValue: [
        { question: 'How do I join?', answer: 'Fill in the short form on the Become a Scholarian page. There is no application or selection process.' },
        { question: 'Is membership free?', answer: 'Yes. Membership is currently free.' },
        { question: 'Who can join?', answer: 'Adults aged 18 and over.' },
        { question: 'How will you contact me?', answer: 'The team sends your WhatsApp group invitation privately. You will not receive The Scholarium Dispatch unless you subscribe to it separately.' },
      ] } as Field,
  ], 'List only real, confirmed benefits. Never put the WhatsApp group link on the website.'),
  page('writing', 'Charley, the Ink Be Your Own!', ['editorial'], [
    text('about', 'About the initiative', 'Charley encourages original voices and creative expression through fortnightly writing prompts. Every submission is read by the editorial team before anything is published, and not every submission will be published.'),
    { name: 'limits', label: 'Length limits', type: 'array', defaultValue: DEFAULT_LIMITS, admin: { description: 'The submission form and the guidelines both use these.' },
      fields: [{ type: 'row', fields: [
        { name: 'category', type: 'select', required: true, options: CATEGORIES.map((c) => ({ ...c })) },
        { name: 'unit', label: 'Count', type: 'select', required: true, defaultValue: 'words', options: [{ value: 'words', label: 'Words' }, { value: 'lines', label: 'Lines' }, { value: 'none', label: 'At editorial discretion' }] },
        { name: 'min', label: 'At least', type: 'number', min: 0 }, { name: 'max', label: 'At most', type: 'number', min: 0 }] }] },
    { name: 'onePerPrompt', label: 'One submission per person per prompt', type: 'checkbox', defaultValue: true },
    text('aiGuidance', 'Originality and AI tools', 'Your work must be your own.'),
    text('rights', 'Rights', 'You keep the copyright in your work. You give us non-exclusive permission to publish accepted work on this website and related agreed channels. We ask separately for any other use, such as an anthology or anything commercial.'),
    text('dataHandling', 'How details and work are handled', 'Only the editorial team can see your contact details and unpublished work. You can ask us to correct or delete them.'),
    text('feedback', 'Editorial feedback', 'You can ask for feedback when you submit. It depends on editorial capacity and is not guaranteed.'),
  ]),
  page('impact', 'Our Impact', ['editorial'], [
    text('vision', 'Literacy Vision'), image('visionImage', 'Literacy photo'),
    text('outreach', 'School Outreach'), list('initiatives', 'Confirmed community initiatives', ['name', 'Initiative'], ['detail', 'Details']),
  ], 'Describe future plans as plans. Do not suggest that a programme has happened if it has not.'),
  page('legal', 'Privacy Notice and Submission Terms', [], [
    { name: 'privacy', label: 'Privacy Notice', type: 'richText' }, { name: 'terms', label: 'Submission Terms', type: 'richText' },
  ], 'Both must be approved and filled in before launch. The forms link to them.'),
  {
    ...page('site-settings', 'Contact details and inboxes', [], [
      { type: 'collapsible', label: 'Shown on the website', fields: [
        { name: 'generalEmail', label: 'General email', type: 'email' }, { name: 'partnershipsEmail', label: 'Partnerships email', type: 'email' }, { name: 'mediaEmail', label: 'Media email', type: 'email' }, { name: 'phone', type: 'text' },
        text('partnershipsText', 'Sponsorship and partnerships', 'We welcome partners, sponsors and collaborators who share our interest in reading and writing.'),
        { name: 'socials', label: 'Social links', type: 'array', fields: [{ name: 'name', type: 'text', required: true }, { ...link('url', 'Link'), required: true } as Field] },
      ] },
      { type: 'collapsible', label: 'Where form messages go (private)', fields: [inbox('generalInbox', 'General enquiries'), inbox('partnershipsInbox', 'Partnership enquiries'), inbox('mediaInbox', 'Media enquiries'), inbox('membershipInbox', 'New membership alerts'), inbox('editorialInbox', 'New submission alerts, and replies from contributors')] },
    ]),
    admin: { group: 'Administration', hidden: hideFrom() },
  },
]
