import type { MetadataRoute } from 'next'

import { getSiteUrl } from '@/lib/env'
import {
  getCollections,
  getPages,
  getShopPolicies,
  getSitemapProducts,
} from '@/lib/shopify'

const STATIC_ROUTES = [
  '/',
  '/shop',
  '/about',
  '/blog',
  '/press',
  '/spotted-on/contrachloe',
] as const

const EXCLUDED_PAGE_HANDLES = new Set([
  'about',
  'account',
  'admin',
  'api',
  'blog',
  'cart',
  'checkout',
  'collections',
  'graphiql',
  'policies',
  'press',
  'product',
  'products',
  'search',
  'shop',
])

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl()

  const [collections, pages, policies, products] = await Promise.all([
    getCollections(),
    getPages(),
    getShopPolicies(),
    getSitemapProducts(),
  ])

  const entries: MetadataRoute.Sitemap = [
    ...STATIC_ROUTES.map((path) => ({
      url: path === '/' ? siteUrl : `${siteUrl}${path}`,
    })),
    ...collections.map((collection) => ({
      lastModified: collection.updatedAt,
      url: `${siteUrl}${collection.path}`,
    })),
    ...products.map((product) => ({
      lastModified: product.updatedAt,
      url: `${siteUrl}/product/${product.handle}`,
    })),
    ...pages
      .filter((page) => !EXCLUDED_PAGE_HANDLES.has(page.handle))
      .map((page) => ({
        lastModified: page.updatedAt,
        url: `${siteUrl}/${page.handle}`,
      })),
    ...policies.map((policy) => ({
      url: `${siteUrl}/policies/${policy.handle}`,
    })),
  ]

  const seen = new Set<string>()
  return entries.filter((entry) => {
    if (seen.has(entry.url)) return false
    seen.add(entry.url)
    return true
  })
}
