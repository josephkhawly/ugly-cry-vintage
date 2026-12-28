import { Product } from './shopify/types'

export const ensureStartsWith = (stringToCheck: string, startsWith: string) =>
  stringToCheck.startsWith(startsWith) ? stringToCheck : `${startsWith}${stringToCheck}`

export function isAvailableForSale(product: Pick<Product, 'availableForSale' | 'variants'>): boolean {
  if (!product.availableForSale) return false
  if (product.variants.length === 0) return false
  return product.variants.some((variant) => variant.availableForSale)
}

export function sortProductsByAvailability(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const aAvailable = isAvailableForSale(a)
    const bAvailable = isAvailableForSale(b)
    if (aAvailable && !bAvailable) return -1
    if (!aAvailable && bAvailable) return 1
    return 0
  })
}
