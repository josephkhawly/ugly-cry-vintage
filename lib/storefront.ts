import 'server-only'

import { createShopifyRequestContext, createStorefrontClient } from '@shopify/hydrogen'
import { headers } from 'next/headers'
import { cache } from 'react'

import { DEFAULT_I18N, storefrontClientConfig } from './storefront-config'

function getBuyerIp(headersList: Headers): string {
  for (const header of ['x-forwarded-for', 'oxygen-buyer-ip', 'cf-connecting-ip'] as const) {
    const raw = headersList.get(header)
    const ip = raw?.split(',')[0]?.trim()
    if (ip) return ip
  }

  if (process.env.NODE_ENV !== 'production') {
    return '127.0.0.1'
  }

  throw new Error(
    'No buyer IP header on the request (x-forwarded-for, oxygen-buyer-ip, or cf-connecting-ip)',
  )
}

function createStorefrontClientFromParts(
  request: Request | { headers: Headers },
  buyerIp: string | undefined,
) {
  const { privateStorefrontToken, publicStorefrontToken, storeDomain, storefrontId } =
    storefrontClientConfig()

  if (privateStorefrontToken) {
    if (!buyerIp) {
      throw new Error('buyerIp is required for private Storefront API clients')
    }

    const requestContext = createShopifyRequestContext({
      request,
      i18n: DEFAULT_I18N,
      buyerIp,
    })

    return createStorefrontClient({
      type: 'private',
      requestContext,
      config: {
        storeDomain,
        privateStorefrontToken,
        storefrontId,
      },
    })
  }

  const requestContext = createShopifyRequestContext({
    request,
    i18n: DEFAULT_I18N,
  })

  return createStorefrontClient({
    type: 'public',
    requestContext,
    config: {
      storeDomain,
      publicStorefrontToken,
      storefrontId,
    },
  })
}

export const getStorefrontClient = cache(async () => {
  const requestHeaders = await headers()
  const { privateStorefrontToken } = storefrontClientConfig()
  const buyerIp = privateStorefrontToken ? getBuyerIp(requestHeaders) : undefined

  return createStorefrontClientFromParts({ headers: requestHeaders }, buyerIp)
})

export function createStorefrontClientForRequest(request: Request) {
  const { privateStorefrontToken } = storefrontClientConfig()
  const buyerIp = privateStorefrontToken ? getBuyerIp(request.headers) : undefined

  return createStorefrontClientFromParts(request, buyerIp)
}
