import { inspect } from 'node:util'
import { withSentryConfig } from '@sentry/nextjs/config'
import { withBotId } from 'botid/next/config'

/** @type {import('next').NextConfig} */
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: false,
  images: {
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    minimumCacheTTL: 2678400, // 31 days
    qualities: [75],
    remotePatterns: [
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

