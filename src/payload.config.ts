import path from 'path'
import { fileURLToPath } from 'url'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import { buildConfig } from 'payload'
import { payloadTotp } from 'payload-totp'
import sharp from 'sharp'
import { hasRole } from './access'
import { Articles, Books, Challenges, Conversations, Editions, Events, ImpactReports, Media, Products, Recommendations, Reviews, Spotlights } from './collections/content'
import { Enquiries, FormAttempts, Members, NewsletterConsents, Users } from './collections/people'
import { Prompts, PublishedWorks, SubmissionFiles, Submissions } from './collections/writing'
import { globals } from './globals'
import { brevoAdapter, siteUrl } from './lib/brevo'
import { blobToken, privateBucket, publicBucket } from './lib/storage'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const s3Config = {
  endpoint: process.env.S3_ENDPOINT,
  region: process.env.S3_REGION || 'auto',
  forcePathStyle: true,
  credentials: { accessKeyId: process.env.S3_ACCESS_KEY_ID || '', secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '' },
}
if (process.env.NODE_ENV === 'production' && !process.env.PAYLOAD_SECRET) throw new Error('PAYLOAD_SECRET is not set')

export default buildConfig({
  serverURL: siteUrl(),
  admin: {
    avatar: 'default',
    user: 'users',
    importMap: { baseDir: dirname },
    meta: { titleSuffix: ' | Ad Scholarium' },
    components: { graphics: { Logo: '/components/AdminLogo#AdminLogo' } },
  },
  graphQL: { disable: true },
  collections: [Books, Reviews, Recommendations, Challenges, Conversations, Editions, Articles, Prompts, Submissions, PublishedWorks, SubmissionFiles, Events, Members, Spotlights, Enquiries, NewsletterConsents, ImpactReports, Products, Media, Users, FormAttempts],
  globals,
  editor: lexicalEditor(),
  email: brevoAdapter,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL || '' }, migrationDir: path.resolve(dirname, 'migrations'), push: process.env.NODE_ENV === 'development' }),
  upload: { limits: { fileSize: 4_000_000 }, abortOnLimit: true },
  sharp,
  plugins: [
    // Kept apart on purpose: nothing a contributor sends ever sits beside public images.
    // alwaysInsertFields keeps the database the same whether or not storage is connected.
    ...(publicBucket ? [] : [vercelBlobStorage({ token: blobToken, alwaysInsertFields: true, collections: { media: true } })]),
    s3Storage({ enabled: !!publicBucket, alwaysInsertFields: !!publicBucket, bucket: publicBucket || '', collections: { media: true }, config: s3Config }),
    s3Storage({ enabled: !!privateBucket, alwaysInsertFields: true, bucket: privateBucket || '', collections: { 'submission-files': true }, config: s3Config }),
    // Must stay last: it wraps the access rules of everything above.
    payloadTotp({ collection: 'users', forceSetup: true, disabled: process.env.DISABLE_TWO_STEP === 'true' && process.env.NODE_ENV !== 'production', canAdministrate: ({ user }) => hasRole(user as never), totp: { issuer: 'Ad Scholarium' }, forceWhiteBackgroundOnQrCode: true }),
  ],
})
