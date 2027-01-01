import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/brevo'

/** Set SITE_HIDDEN=true on a preview copy to keep it out of search engines. */
export default function robots(): MetadataRoute.Robots {
  return process.env.SITE_HIDDEN === 'true' ? { rules: { userAgent: '*', disallow: '/' } } : { rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/'] }, sitemap: `${siteUrl()}/sitemap.xml` }
}
