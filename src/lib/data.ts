import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'
import type { Config } from '@/payload-types'

type Collections = Config['collections']
type Globals = Config['globals']
export type Listed = 'books' | 'reviews' | 'recommendations' | 'challenges' | 'conversations' | 'editions' | 'articles' | 'prompts' | 'published-works' | 'events' | 'spotlights' | 'impact-reports' | 'products'

export const db = () => getPayload({ config })

/** Everything the public site reads goes through visitor access rules, so drafts can never leak onto a page. */
export const list = async <S extends Listed>(collection: S, o: { where?: Where; sort?: string; limit?: number; page?: number } = {}) => {
  const r = await (await db()).find({ collection, overrideAccess: false, depth: 2, limit: 100, ...o })
  return r.docs as unknown as Collections[S][]
}
export const one = cache(async <S extends Listed>(collection: S, slug: string) => (await list(collection, { where: { slug: { equals: slug } }, limit: 1 }))[0] as Collections[S] | undefined)
export const page = cache(async <S extends keyof Globals>(slug: S) => (await (await db()).findGlobal({ slug, overrideAccess: false, depth: 1 })) as Globals[S])

const now = () => new Date().toISOString()
export const currentBook = cache(async () => (await list('books', { where: { month: { less_than_equal: now() } }, sort: '-month', limit: 1 }))[0])
export const currentPrompt = cache(async () => (await list('prompts', { where: { and: [{ opensAt: { less_than_equal: now() } }, { closesAt: { greater_than: now() } }] }, sort: '-opensAt', limit: 1 }))[0])
export const pastPrompts = (limit = 100) => list('prompts', { where: { closesAt: { less_than_equal: now() } }, sort: '-closesAt', limit })

const endedNow = (): Where => ({ or: [{ endsAt: { less_than: now() } }, { and: [{ endsAt: { exists: false } }, { startsAt: { less_than: new Date(Date.now() - 12 * 36e5).toISOString() } }] }] })
export const pastEvents = (limit = 100) => list('events', { where: endedNow(), sort: '-startsAt', limit })
export const upcomingEvents = (limit = 100) =>
  list('events', { where: { and: [{ startsAt: { exists: true } }, { or: [{ endsAt: { greater_than_equal: now() } }, { and: [{ endsAt: { exists: false } }, { startsAt: { greater_than_equal: new Date(Date.now() - 12 * 36e5).toISOString() } }] }] }] }, sort: 'startsAt', limit })

/** Ghana keeps UTC all year, so dates are shown in that zone wherever the server runs. */
const fmt = (o: Intl.DateTimeFormatOptions) => (d?: string | null) => (d ? new Intl.DateTimeFormat('en-GB', { timeZone: 'Africa/Accra', ...o }).format(new Date(d)) : '')
export const date = fmt({ day: 'numeric', month: 'long', year: 'numeric' })
export const month = fmt({ month: 'long', year: 'numeric' })
export const dateTime = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })
