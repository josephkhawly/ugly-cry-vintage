import { decode } from 'html-entities'

import type { Product, ShopPolicy } from '@/lib/shopify/types'
import { isAvailableForSale } from '@/lib/utils'

export interface BreadcrumbItem {
  name: string
  path: string
}

export interface FaqItem {
  answer: string
  name: string
}

const INSTAGRAM_URL = 'https://www.instagram.com/uglycryvintage'
const ORGANIZATION_NAME = 'Ugly Cry Vintage'
const SCHEMA_IN_STOCK = 'https://schema.org/InStock'
const SCHEMA_OUT_OF_STOCK = 'https://schema.org/OutOfStock'
const SCHEMA_USED_CONDITION = 'https://schema.org/UsedCondition'
const SUBSTACK_URL = 'https://uglycryvintage.substack.com/'

const SALES_FINAL_PATTERN =
  /all sales[\s\S]{0,80}final|sales are final|does not accept returns|do not (?:offer|accept) refunds/i
const US_MARKET_PATTERN = /\bdomestic\b|\bunited states\b|\bU\.S\.A?\b|\bUSA\b/i

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export function absoluteUrl(siteUrl: string, path: string): string {
  if (/^https?:\/\//i.test(path)) return path
  const origin = siteUrl.replace(/\/$/, '')
  const pathname = path.startsWith('/') ? path : `/${path}`
  return `${origin}${pathname}`
}

export function buildSiteJsonLd(siteUrl: string) {
  const origin = siteUrl.replace(/\/$/, '')
  const organizationId = `${origin}/#organization`

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@id': organizationId,
        '@type': 'Organization',
        name: ORGANIZATION_NAME,
        sameAs: [INSTAGRAM_URL, SUBSTACK_URL],
        url: origin,
      },
      {
        '@id': `${origin}/#website`,
        '@type': 'WebSite',
        name: ORGANIZATION_NAME,
        potentialAction: {
          '@type': 'SearchAction',
          'query-input': 'required name=search_term_string',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${origin}/search?q={search_term_string}`,
          },
        },
        publisher: { '@id': organizationId },
        url: origin,
      },
    ],
  }
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[], siteUrl: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      item: absoluteUrl(siteUrl, item.path),
      name: item.name,
      position: index + 1,
    })),
  }
}

export function parseFaqItems(html: string): FaqItem[] {
  const blocks = html.split(/<\/p>/i)
  const items: FaqItem[] = []
  let current: { answers: string[]; name: string } | null = null

  for (const block of blocks) {
    const strong = block.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i)
    const text = htmlToPlainText(block)
    if (!text) continue

    if (strong) {
      const name = htmlToPlainText(strong[1])
      if (!name) continue
      if (current) {
        pushFaqItem(items, current)
      }
      const remainder = htmlToPlainText(block.replace(strong[0], ''))
      current = {
        answers: remainder ? [remainder] : [],
        name,
      }
      continue
    }

    if (current) {
      current.answers.push(text)
    }
  }

  if (current) {
    pushFaqItem(items, current)
  }

  return items
}

export function buildFaqPageJsonLd(html: string) {
  const mainEntity = parseFaqItems(html).map((item) => ({
    '@type': 'Question',
    acceptedAnswer: {
      '@type': 'Answer',
      text: item.answer,
    },
    name: item.name,
  }))

  if (mainEntity.length === 0) return undefined

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity,
  }
}

export function buildMerchantReturnPolicy(refundPolicy: ShopPolicy | undefined, siteUrl: string) {
  if (!refundPolicy?.body.trim()) return undefined

  const text = htmlToPlainText(refundPolicy.body)
  if (!SALES_FINAL_PATTERN.test(text)) return undefined

  return {
    '@type': 'MerchantReturnPolicy',
    ...(US_MARKET_PATTERN.test(text) ? { applicableCountry: 'US' } : {}),
    merchantReturnLink: absoluteUrl(siteUrl, `/policies/${refundPolicy.handle}`),
    returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
  }
}

export function buildProductJsonLd({
  product,
  refundPolicy,
  siteUrl,
}: {
  product: Product
  refundPolicy?: ShopPolicy
  siteUrl: string
}) {
  const productUrl = absoluteUrl(siteUrl, `/product/${product.handle}`)
  const variant = product.variants[0]
  const sku = variant?.sku?.trim() || product.id
  const vendor = product.vendor?.trim()
  const images = productImageUrls(product)
  const availability = isAvailableForSale(product) ? SCHEMA_IN_STOCK : SCHEMA_OUT_OF_STOCK
  const merchantReturnPolicy = buildMerchantReturnPolicy(refundPolicy, siteUrl)

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    ...(vendor
      ? {
          brand: {
            '@type': 'Brand',
            name: vendor,
          },
        }
      : {}),
    description: product.description,
    image: images.length === 1 ? images[0] : images,
    itemCondition: SCHEMA_USED_CONDITION,
    name: product.title,
    offers: buildOffers({
      availability,
      merchantReturnPolicy,
      product,
      productUrl,
    }),
    sku,
  }
}

function buildOffers({
  availability,
  merchantReturnPolicy,
  product,
  productUrl,
}: {
  availability: string
  merchantReturnPolicy: ReturnType<typeof buildMerchantReturnPolicy>
  product: Product
  productUrl: string
}) {
  const maxPrice = product.priceRange.maxVariantPrice
  const minPrice = product.priceRange.minVariantPrice
  const hasMultiplePrices = minPrice.amount !== maxPrice.amount

  if (hasMultiplePrices || product.variants.length > 1) {
    const nestedOffers =
      product.variants.length > 1
        ? product.variants.map((variant) =>
            buildOffer({
              availability: variant.availableForSale ? SCHEMA_IN_STOCK : SCHEMA_OUT_OF_STOCK,
              merchantReturnPolicy,
              price: variant.price.amount,
              priceCurrency: variant.price.currencyCode,
              url: productUrl,
            }),
          )
        : undefined

    return {
      '@type': 'AggregateOffer',
      availability,
      ...(merchantReturnPolicy ? { hasMerchantReturnPolicy: merchantReturnPolicy } : {}),
      highPrice: maxPrice.amount,
      lowPrice: minPrice.amount,
      ...(nestedOffers
        ? {
            offerCount: nestedOffers.length,
            offers: nestedOffers,
          }
        : {}),
      priceCurrency: minPrice.currencyCode,
      url: productUrl,
    }
  }

  const variant = product.variants[0]

  return buildOffer({
    availability,
    merchantReturnPolicy,
    price: variant?.price.amount ?? minPrice.amount,
    priceCurrency: variant?.price.currencyCode ?? minPrice.currencyCode,
    url: productUrl,
  })
}

function buildOffer({
  availability,
  merchantReturnPolicy,
  price,
  priceCurrency,
  url,
}: {
  availability: string
  merchantReturnPolicy: ReturnType<typeof buildMerchantReturnPolicy>
  price: string
  priceCurrency: string
  url: string
}) {
  const offer: Record<string, unknown> = {
    '@type': 'Offer',
    availability,
    itemCondition: SCHEMA_USED_CONDITION,
    price,
    priceCurrency,
    url,
  }

  if (merchantReturnPolicy) {
    offer.hasMerchantReturnPolicy = merchantReturnPolicy
  }

  return offer
}

function productImageUrls(product: Product): string[] {
  const urls = uniqueAbsoluteUrls(product.images.map((image) => image.url))
  if (urls.length > 0) return urls

  return uniqueAbsoluteUrls([product.featuredImage?.url])
}

function uniqueAbsoluteUrls(urls: Array<string | null | undefined>): string[] {
  const seen = new Set<string>()
  const result: string[] = []

  for (const url of urls) {
    if (!url || !/^https?:\/\//i.test(url) || seen.has(url)) continue
    seen.add(url)
    result.push(url)
  }

  return result
}

function htmlToPlainText(html: string): string {
  return decode(html.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim()
}

function pushFaqItem(items: FaqItem[], current: { answers: string[]; name: string }) {
  const answer = current.answers.join(' ').trim()
  if (!answer) return
  items.push({
    answer,
    name: current.name,
  })
}
