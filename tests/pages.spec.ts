import { expect, test } from '@playwright/test'

const C = '/charley-the-ink-be-your-own'
/** Every address in the brief, plus the two legal pages and one of each detail page. */
const PAGES = ['/', '/about', '/community', '/community/scholarians', '/community/become-a-scholarian', '/community/activities', '/community/benefits', '/community/faqs', '/reading-room', '/reading-room/books', '/reading-room/reviews', '/reading-room/recommendations', '/reading-room/challenges', '/reading-room/conversations', '/reading-room/archive', '/events', '/events/upcoming', '/events/past', '/dispatch', '/dispatch/archive', '/dispatch/subscribe', C, ...['current-prompt', 'submit', 'gallery', 'featured', 'prompt-archive', 'guidelines', 'editorial-feedback'].map((p) => `${C}/${p}`), '/impact', '/shop', '/contact', '/privacy', '/submission-terms',
  '/reading-room/books/test-book', '/reading-room/reviews/test-book', '/reading-room/challenges/test-challenge', '/reading-room/conversations/test-topic', '/events/test-gathering', '/events/test-past-event', '/dispatch/test-edition', '/dispatch/features/test-article', `${C}/prompts/test-prompt`]

for (const path of PAGES)
  test(`page ${path}`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
    await page.addInitScript(() => localStorage.setItem('ads-opened', '1'))
    for (const width of [360, 768, 1280]) {
      await page.setViewportSize({ width, height: 800 })
      expect((await page.goto(path))!.status()).toBe(200)
      await expect(page.locator('h1')).toHaveCount(1)
      const over = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      expect(over, `sideways scroll at ${width}`).toBeLessThanOrEqual(0)
    }
    expect(await page.locator('main').innerText(), 'no placeholder text').not.toMatch(/\[[A-Z ]{3,}|undefined|Invalid Date/)
    const dead = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!).filter((h) => h.length < 2 || !document.getElementById(h.slice(1))))
    expect(dead, 'links to missing sections').toEqual([])
    const bare = await page.locator('input:not([type=hidden]), select, textarea').evaluateAll((els) => els.filter((e) => !(e as HTMLInputElement).labels?.length).length)
    expect(bare, 'fields without labels').toBe(0)
    expect(errors).toEqual([])
  })

test('internal links all lead somewhere', async ({ page, request }) => {
  const seen = new Set<string>()
  for (const p of PAGES) {
    await page.goto(p)
    for (const h of await page.locator('a[href^="/"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!.split('#')[0]))) seen.add(h)
  }
  for (const h of seen) expect((await request.get(h)).status(), h).toBe(200)
})
test('unknown addresses show the missing page', async ({ page }) => {
  expect((await page.goto('/nothing/here'))!.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'This page is missing' })).toBeVisible()
})
test('the opening plays once, then never again', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('.curtain')).toBeVisible()
  await expect(page.locator('html')).not.toHaveClass(/opening/, { timeout: 6000 })
  await page.reload()
  await expect(page.locator('.curtain')).toBeHidden()
})
test('the opening can be skipped, and respects reduced motion', async ({ page, browser }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  await expect(page.locator('.curtain')).toBeHidden()
  const calm = await (await browser.newContext({ reducedMotion: 'reduce', baseURL: 'http://localhost:3000' })).newPage()
  await calm.goto('/')
  await expect(calm.locator('.curtain')).toBeHidden()
})
test('the phone menu opens, moves and closes', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ads-opened', '1'))
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.getByRole('dialog').getByRole('link', { name: 'Charley', exact: true }).click()
  await expect(page).toHaveURL(new RegExp(C))
  await expect(page.getByRole('dialog')).toBeHidden()
})
