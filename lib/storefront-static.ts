import 'server-only'

import { createShopifyRequestContext, createStorefrontClient } from '@shopify/hydrogen'

import { DEFAULT_I18N, storefrontClientConfig } from './storefront-config'

const requestContext = createShopifyRequestContext({
  i18n: DEFAULT_I18N,
  request: { headers: new Headers() },
})

function createStaticStorefrontClient() {
  const { privateStorefrontToken, publicStorefrontToken, storeDomain, storefrontId } =
    storefrontClientConfig()

  if (privateStorefrontToken) {
    return createStorefrontClient({
      type: 'private_no_buyer_context',
      requestContext,
      config: {
        privateStorefrontToken,
        storeDomain,
        storefrontId,
      },
    })
  }

  return createStorefrontClient({
    type: 'public',
    requestContext,
    config: {
      publicStorefrontToken,
      storeDomain,
      storefrontId,
    },
  })
}

export const staticStorefrontClient = createStaticStorefrontClient()
