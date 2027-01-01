'use client'

import Image, { type ImageLoaderProps } from 'next/image'
import type * as React from 'react'

const SHOPIFY_CDN_HOSTS = ['cdn.shopify.com', 'mock.shop']

interface ShopifyImageProps extends Omit<React.ComponentProps<typeof Image>, 'loader' | 'src'> {
  src: string
}

function isShopifyCdnUrl(src: string): boolean {
  let parsed: URL
  try {
    parsed = new URL(src)
  } catch {
    return false
  }

  return (
    parsed.protocol === 'https:' &&
    SHOPIFY_CDN_HOSTS.some(
      (host) => parsed.hostname === host || parsed.hostname.endsWith(`.${host}`),
    )
  )
}

function shopifyLoader({ src, width }: ImageLoaderProps): string {
  const url = new URL(src)
  url.searchParams.set('width', String(width))
  return url.toString()
}

export function ShopifyImage({ alt, src, ...props }: ShopifyImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      loader={isShopifyCdnUrl(src) ? shopifyLoader : undefined}
      src={src}
    />
  )
}
