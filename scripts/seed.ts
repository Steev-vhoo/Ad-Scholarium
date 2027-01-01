import config from '../src/payload.config'
import { getPayload } from 'payload'

/** First-time setup. Adds nothing public: only the unannounced flagship event, kept as a hidden draft. Safe to run again. */
const payload = await getPayload({ config })
const slug = 'charley-were-still-becoming'
const { totalDocs } = await payload.count({ collection: 'events', where: { slug: { equals: slug } } })
if (!totalDocs) {
  await payload.create({ collection: 'events', draft: true, data: { title: 'Charley, We’re Still Becoming', slug, kind: 'flagship', _status: 'draft' } as never })
  payload.logger.info('Added the draft event "Charley, We’re Still Becoming". Visitors cannot see it until it is published.')
}
process.exit(0)
