import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/brevo'
import { list, type Listed } from '@/lib/data'

export const revalidate = 300
const C = '/charley-the-ink-be-your-own'
const FIXED = ['', '/about', '/community', '/community/scholarians', '/community/become-a-scholarian', '/community/activities', '/community/benefits', '/community/faqs', '/reading-room', '/reading-room/books', '/reading-room/reviews', '/reading-room/recommendations', '/reading-room/challenges', '/reading-room/conversations', '/reading-room/archive', '/events', '/events/upcoming', '/events/past', '/dispatch', '/dispatch/archive', '/dispatch/subscribe', C, ...['current-prompt', 'submit', 'gallery', 'featured', 'prompt-archive', 'guidelines', 'editorial-feedback'].map((x) => `${C}/${x}`), '/impact', '/shop', '/contact', '/privacy', '/submission-terms']
const DETAIL: [Listed, string, string?][] = [['books', '/reading-room/books', 'month'], ['reviews', '/reading-room/reviews'], ['challenges', '/reading-room/challenges'], ['conversations', '/reading-room/conversations'], ['events', '/events'], ['editions', '/dispatch'], ['articles', '/dispatch/features'], ['prompts', `${C}/prompts`, 'opensAt'], ['published-works', `${C}/gallery`]]

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date().toISOString()
  const pages = await Promise.all(DETAIL.map(async ([c, base, opens]) => (await list(c, { limit: 2000, where: opens ? { [opens]: { less_than_equal: now } } : {} })).map((d) => ({ url: `${siteUrl()}${base}/${(d as { slug?: string }).slug}`, lastModified: d.updatedAt }))))
  return [...FIXED.map((p) => ({ url: siteUrl() + p })), ...pages.flat()]
}
