import 'server-only'

import {
  getPrivateStorefrontApiToken,
  getPublicStoreDomain,
  getPublicStorefrontApiToken,
  getPublicStorefrontId,
} from './env'

export const DEFAULT_I18N = { country: 'US', language: 'EN' } as const

export function storefrontClientConfig() {
  return {
    privateStorefrontToken: getPrivateStorefrontApiToken(),
    publicStorefrontToken: getPublicStorefrontApiToken(),
    storeDomain: getPublicStoreDomain(),
    storefrontId: getPublicStorefrontId(),
  }
}
