import type { MetadataRoute } from 'next'

import { getSiteUrl } from '@/lib/env'

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl()

  return {
    rules: {
      allow: '/',
      disallow: ['/api/', '/cart', '/monitoring', '/newsletter/confirm', '/search'],
      userAgent: '*',
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  }
}
