import { inspect } from 'node:util'
import { withSentryConfig } from '@sentry/nextjs/config'
import { withBotId } from 'botid/next/config'

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: false,
  images: {
    qualities: [60, 75],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
        pathname: '/s/files/**',
      },
      {
        protocol: 'https',
        hostname: 'substackcdn.com',
      },
      {
        protocol: 'https',
        hostname: 'substack-post-media.s3.amazonaws.com',
      },
    ],
  },
  experimental: {
    turbopackFileSystemCacheForDev: true,
    turbopackFileSystemCacheForBuild: true,
  },
  async redirects() {
    return [
      {
        destination: '/product/:handle',
        permanent: true,
        source: '/collections/:collection/products/:handle',
      },
      {
        destination: '/shop',
        permanent: true,
        source: '/collections/all',
      },
      {
        destination: '/shop',
        permanent: true,
        source: '/collections',
      },
      {
        destination: '/shop/:handle',
        permanent: true,
        source: '/collections/:handle',
      },
      {
        destination: '/product/:handle',
        permanent: true,
        source: '/products/:handle',
      },
      {
        destination: '/:handle',
        permanent: true,
        source: '/pages/:handle',
      },
      {
        destination: '/blog',
        permanent: true,
        source: '/blogs/:blog/:post',
      },
      {
        destination: '/blog',
        permanent: true,
        source: '/blogs/:blog',
      },
    ]
  },
}

const sentryAuthToken = process.env.SENTRY_AUTH_TOKEN

export default withSentryConfig(withBotId(nextConfig), {
  authToken: sentryAuthToken,
  bundleSizeOptimizations: {
    excludeDebugStatements: true,
    excludeTracing: true,
  },
  errorHandler(error) {
    console.warn(
      '[sentry] build step failed; continuing without source maps:',
      inspect(error, { depth: Infinity, showHidden: true }),
    )
  },
  org: 'josephs-clients',
  project: 'ugly-cry-vintage',
  silent: !process.env.CI,
  sourcemaps: {
    disable: !sentryAuthToken,
  },
  tunnelRoute: '/monitoring',
})

