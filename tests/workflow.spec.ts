import { expect, test, type APIRequestContext, type Page } from '@playwright/test'
import { readFileSync } from 'fs'
import { Secret, TOTP } from 'otpauth'

/* One story, in order: the team sets up, a visitor joins and submits, an editor publishes. */
test.describe.configure({ mode: 'serial' })

const PASS = 'correct horse battery'
const C = '/charley-the-ink-be-your-own'
const day = 864e5
const iso = (ms: number) => new Date(Date.now() + ms).toISOString()
const log = () => readFileSync('test-server.log', 'utf8')
let admin: APIRequestContext

async function enrol(api: APIRequestContext) {
  const secret = new Secret({ size: 20 }).base32
  const token = new TOTP({ secret: Secret.fromBase32(secret), issuer: 'Ad Scholarium' }).generate()
  return (await api.post('/api/setup-totp', { data: { secret, token } })).json()
}
const create = async (api: APIRequestContext, c: string, data: object) => {
  const r = await api.post(`/api/${c}`, { data: { _status: 'published', ...data } })
  expect(r.ok(), `${c}: ${await r.text()}`).toBe(true)
  return (await r.json()).doc
}
const rich = (text: string) => ({ root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: [{ type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr', children: [{ type: 'text', version: 1, text, format: 0, mode: 'normal', style: '', detail: 0 }] }] } })
async function fillSubmission(page: Page, email: string) {
  await page.goto(`${C}/submit`)
  await page.getByLabel('Full name').fill('Test Writer')
  await page.getByLabel('Name to publish under').fill('T. Writer')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Title of work').fill('Test Poem')
  for (const t of [/18 or older/, /own original work/, /non-exclusive permission/, /Submission Terms/]) await page.getByRole('checkbox', { name: t }).check()
}

test.beforeAll(async ({ playwright }) => {
  admin = await playwright.request.newContext({ baseURL: 'http://localhost:3000', extraHTTPHeaders: { origin: 'http://localhost:3000' } })
})

test('the first account needs a strong password, becomes administrator and must set up two-step login', async () => {
  const weak = await admin.post('/api/users/first-register', { data: { name: 'Admin', email: 'admin@example.com', password: 'short', roles: ['events'] } })
  expect(weak.ok()).toBe(false)
  const r = await admin.post('/api/users/first-register', { data: { name: 'Admin', email: 'admin@example.com', password: PASS, roles: ['events'] } })
  expect(r.ok(), await r.text()).toBe(true)
  expect((await admin.get('/api/members')).status()).toBe(403)
  expect(await enrol(admin)).toMatchObject({ ok: true })
  expect((await admin.get('/api/members')).ok()).toBe(true)
})

test('a visitor joins; mistakes are explained; repeats reveal nothing', async ({ page }) => {
  await page.goto('/community/become-a-scholarian')
  await page.getByLabel('Full name').fill('Test Member')
  await page.getByRole('button', { name: 'Join Ad Scholarium' }).click()
  await expect(page.getByRole('alert').filter({ hasText: 'highlighted' })).toBeFocused()
  await expect(page.getByText('You must be 18 or older.')).toBeVisible()
  await expect(page.getByLabel('Full name')).toHaveValue('Test Member')
  for (const email of ['member@example.com', 'MEMBER@example.com']) {
    await page.goto('/community/become-a-scholarian')
    await page.getByLabel('Full name').fill('Test Member')
    await page.getByLabel('Email address').fill(email)
    await page.getByLabel('WhatsApp number').fill('024 000 0000')
    await page.getByRole('checkbox', { name: /18 or older/ }).check()
    await page.getByRole('checkbox', { name: /Privacy Notice/ }).check()
    await page.getByRole('button', { name: 'Join Ad Scholarium' }).click()
    await expect(page.getByRole('heading', { name: 'Welcome, Scholarian' })).toBeVisible()
  }
  expect((await (await admin.get('/api/members')).json()).totalDocs).toBe(1)
  expect((await (await admin.get('/api/newsletter-consents')).json()).totalDocs).toBe(0)
})

test('a message reaches the enquiries list, and the newsletter form is honest when Brevo is not connected', async ({ page }) => {
  await page.goto('/contact?about=media')
  await expect(page.getByLabel('What is it about?')).toHaveValue('media')
  await page.getByLabel('Full name').fill('Test Reporter')
  await page.getByLabel('Email address').fill('press@example.com')
  await page.getByLabel('Message').fill('A question for the team.')
  await page.getByRole('button', { name: 'Send message' }).click()
  await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible()
  expect((await (await admin.get('/api/enquiries')).json()).docs[0].topic).toBe('media')
  await page.goto('/dispatch/subscribe')
  await page.getByLabel('Email address').fill('reader@example.com')
  await page.getByRole('checkbox', { name: /Yes, email me/ }).check()
  await page.getByRole('button', { name: 'Subscribe' }).click()
  await expect(page.getByText('not open yet')).toBeVisible()
})

test('a submission goes from the form to the gallery, and only after review', async ({ page, request }) => {
  await page.goto(`${C}/submit`)
  await expect(page.getByText('Submissions are closed')).toBeVisible()
  const prompt = await create(admin, 'prompts', { title: 'Test Prompt', prompt: 'Write a test.', opensAt: iso(-day), closesAt: iso(day) })

  await fillSubmission(page, 'writer@example.com')
  await page.getByLabel('Type or paste your work').fill('line\n'.repeat(41))
  await page.getByRole('button', { name: 'Submit my work' }).click()
  await expect(page.getByText('Your work has 41 lines')).toBeVisible()
  await page.getByLabel('Type or paste your work').fill('First line\n  indented line\n\nLast line')
  await page.getByRole('button', { name: 'Submit my work' }).click()
  await expect(page.getByRole('heading', { name: 'Your work has arrived' })).toBeVisible()
  await expect.poll(log).toContain('We have received "Test Poem"')

  await fillSubmission(page, 'Writer@example.com')
  await page.getByLabel('Type or paste your work').fill('Again')
  await page.getByRole('button', { name: 'Submit my work' }).click()
  await expect(page.getByText('already have a submission')).toBeVisible()

  const sub = (await (await admin.get('/api/submissions')).json()).docs[0]
  expect(sub).toMatchObject({ status: 'received', declarations: { adult: true, original: true, publish: true, terms: true } })
  expect(sub.prompt.id).toBe(prompt.id)
  const set = async (data: object) => (await (await admin.patch(`/api/submissions/${sub.id}`, { data })).json()).doc
  await page.goto(`${C}/gallery`)
  await expect(page.getByText('Test Poem')).toHaveCount(0)
  await set({ status: 'accepted', note: 'Lovely.' })
  expect(log()).toContain('"Test Poem" has been accepted')
  const done = await set({ status: 'published' })
  expect(done.history.map((h: { status: string }) => h.status)).toEqual(['received', 'accepted', 'published'])
  expect(done.history[1]).toMatchObject({ by: 'Admin', note: 'Lovely.' })

  await page.goto(`${C}/gallery`)
  await page.getByRole('link', { name: 'Test Poem' }).click()
  await expect(page.getByText('By T. Writer')).toBeVisible()
  await expect(page.locator('.work')).toHaveText('First line\n  indented line\n\nLast line')
  const works = await (await request.get('/api/published-works')).text()
  expect(works).toContain('Test Poem')
  expect(works).not.toContain('writer@example.com')
  expect(works).not.toContain('"submission"')

  await set({ status: 'withdrawn' })
  expect((await page.goto(`${C}/gallery/${done.publishedWork.slug}`))!.status()).toBe(404)
  await set({ status: 'published' })
})

test('uploaded files are checked and stay private', async ({ page, request }) => {
  await fillSubmission(page, 'file@example.com')
  await page.getByLabel('Or upload a Word or PDF file').setInputFiles({ name: 'fake.pdf', mimeType: 'application/pdf', buffer: Buffer.from('<script>') })
  await page.getByRole('button', { name: 'Submit my work' }).click()
  await expect(page.getByText('Upload a Word (.doc or .docx) or PDF file.')).toBeVisible()
  await page.getByLabel('Or upload a Word or PDF file').setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4 cut short') })
  await page.getByRole('button', { name: 'Submit my work' }).click()
  await expect(page.getByText('seems to be damaged')).toBeVisible()
  for (const ext of ['docx', 'doc', 'pdf']) {
    await fillSubmission(page, `${ext}@example.com`)
    await page.getByLabel('Or upload a Word or PDF file').setInputFiles(`tests/files/sample.${ext}`)
    await page.getByRole('button', { name: 'Submit my work' }).click()
    await expect(page.getByRole('heading', { name: 'Your work has arrived' }), ext).toBeVisible()
  }
  const sub = (await (await admin.get('/api/submissions?where[email][equals]=pdf@example.com')).json()).docs[0]
  expect((await request.get(sub.file.url)).status()).toBe(403)
  expect((await admin.get(sub.file.url)).status()).toBe(200)
  const early = await admin.patch(`/api/submissions/${sub.id}`, { data: { status: 'published' } })
  expect(await early.text()).toContain('Paste the final text')
  await admin.delete(`/api/submissions/${sub.id}`)
  expect((await admin.get(sub.file.url)).ok()).toBe(false)
})

test('visitors cannot read or write anything private', async ({ request }) => {
  for (const c of ['members', 'submissions', 'submission-files', 'enquiries', 'newsletter-consents', 'users', 'form-attempts']) {
    expect((await request.get(`/api/${c}`)).status(), c).toBe(403)
    expect((await request.post(`/api/${c}`, { data: {} })).status(), c).toBe(403)
  }
  for (const c of ['events', 'published-works', 'media']) expect((await request.post(`/api/${c}`, { data: {} })).status(), c).toBe(403)
  expect((await request.post('/api/globals/home', { data: { intro: 'x' } })).status()).toBe(403)
  expect(await (await request.get('/api/events?draft=true')).text()).not.toContain('Becoming')
  expect((await request.get('/events/charley-were-still-becoming')).status()).toBe(404)
  await admin.post('/api/globals/site-settings', { data: { generalInbox: 'private-inbox@example.com' } })
  expect(await (await request.get('/api/globals/site-settings')).text()).not.toContain('private-inbox')
})

test('each role sees only its own work', async ({ playwright }) => {
  const can: Record<string, string[]> = { editorial: ['submissions', 'submission-files'], community: ['members', 'enquiries'], events: [] }
  for (const [role, allowed] of Object.entries(can)) {
    const email = `${role}@example.com`
    expect((await admin.post('/api/users', { data: { name: role, email, password: PASS, roles: [role] } })).ok()).toBe(true)
    const api = await playwright.request.newContext({ baseURL: 'http://localhost:3000', extraHTTPHeaders: { origin: 'http://localhost:3000' } })
    const me = (await (await api.post('/api/users/login', { data: { email, password: PASS } })).json()).user
    expect(await (await api.get('/api/events')).text(), 'no drafts before two-step login').not.toContain('Becoming')
    expect(await enrol(api)).toMatchObject({ ok: true })
    for (const c of ['submissions', 'submission-files', 'members', 'enquiries', 'newsletter-consents']) expect((await api.get(`/api/${c}`)).status(), `${role} ${c}`).toBe(allowed.includes(c) ? 200 : 403)
    await api.patch(`/api/users/${me.id}`, { data: { roles: ['admin'] } })
    expect((await (await api.get('/api/users/me')).json()).user.roles).toEqual([role])
    expect((await (await api.get('/api/events?draft=true')).text()).includes('Becoming')).toBe(role === 'events')
    await api.dispose()
  }
})

test('staff can add content that appears straight away', async ({ page }) => {
  await create(admin, 'books', { title: 'Test Book', author: 'Test Author', month: iso(-day), dailyTarget: '10 pages a day', checkIns: [{ date: iso(day) }] })
  await create(admin, 'books', { title: 'Older Test Book', author: 'Test Author', month: iso(-40 * day) })
  await create(admin, 'books', { title: 'Future Test Book', author: 'Test Author', month: iso(40 * day) })
  await create(admin, 'reviews', { title: 'Test Book', reviewer: 'Test Reviewer', date: iso(-day), excerpt: 'Opening lines.', body: rich('The review.') })
  await create(admin, 'recommendations', { title: 'Test List', date: iso(-day), books: [{ title: 'One', author: 'A' }, { title: 'Two', author: 'B' }] })
  await create(admin, 'challenges', { title: 'Test Challenge', startDate: iso(-day), summary: 'How it goes.' })
  await create(admin, 'conversations', { title: 'Test Topic', date: iso(-day), excerpt: 'In short.', body: rich('At length.') })
  const ed = await create(admin, 'editions', { title: 'Test Edition', issue: 1, date: iso(-day), intro: 'Opening lines.' })
  await create(admin, 'articles', { title: 'Test Article', author: 'Test Columnist', date: iso(-day), excerpt: 'In short.', body: rich('At length.'), edition: ed.id })
  await create(admin, 'events', { title: 'Test Gathering', summary: 'Come along.', startsAt: iso(5 * day), venue: 'Test Hall', address: 'Test Road', programme: [{ time: '5pm', item: 'Welcome' }] })
  await create(admin, 'events', { title: 'Test Past Event', summary: 'It happened.', startsAt: iso(-5 * day) })
  await page.goto('/')
  for (const t of ['Test Prompt', 'Test Edition', 'Test Gathering']) await expect(page.getByRole('heading', { name: t })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Test Book', exact: true })).toBeVisible()
  await page.goto('/reading-room')
  await expect(page.getByText('Future Test Book')).toHaveCount(0)
  await expect(page.getByText('Older Test Book').first()).toBeVisible()
  await page.goto('/events/past')
  await expect(page.getByText('Test Past Event')).toBeVisible()
  await expect(page.getByText('Test Gathering')).toHaveCount(0)
})

test('an uploaded photo appears on the page', async ({ page }) => {
  const up = await admin.post('/api/media', { multipart: { _payload: JSON.stringify({ alt: 'A test picture', permission: true }), file: { name: 'sample.jpg', mimeType: 'image/jpeg', buffer: readFileSync('tests/files/sample.jpg') } } })
  expect(up.ok(), await up.text()).toBe(true)
  expect((await admin.post('/api/globals/home', { data: { communityImage: (await up.json()).doc.id } })).ok()).toBe(true)
  await page.goto('/')
  const img = page.getByAltText('A test picture')
  await img.scrollIntoViewIfNeeded()
  await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0)
})

test('the admin area asks for the two-step code and opens for staff', async ({ page }) => {
  await page.goto('/admin/login')
  await page.getByLabel(/Email/).fill('admin@example.com')
  await page.getByLabel(/Password/).fill(PASS)
  await page.getByRole('button', { name: 'Login' }).click()
  await expect(page).toHaveURL(/verify-totp/)
  await page.context().addCookies((await admin.storageState()).cookies)
  await page.goto('/admin/collections/submissions')
  await expect(page.getByText('Test Poem').first()).toBeVisible()
})
