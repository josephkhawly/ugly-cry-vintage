import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import type { Metadata } from 'next'
import { Roboto } from 'next/font/google'
import localFont from 'next/font/local'
import Script from 'next/script'
import { Suspense } from 'react'

import { JsonLd } from '@/components/JsonLd'
import { getSiteUrl } from '@/lib/env'
import { buildSiteJsonLd } from '@/lib/json-ld'

import { AppShell } from './app-shell'
import './globals.css'

const roboto = Roboto({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-roboto',
})

const frogmore = localFont({
  src: '../public/ED-Frogmore-Regular.otf',
  display: 'swap',
  variable: '--font-frogmore',
})

export const metadata: Metadata = {
  description: '',
  metadataBase: new URL('https://www.uglycryvintage.com'),
  title: 'Ugly Cry Vintage',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const siteJsonLd = buildSiteJsonLd(getSiteUrl())

  return (
    <html className='scrollbar-gutter-stable overflow-x-clip' lang='en'>
      <body
        className={`${roboto.variable} ${frogmore.variable} bg-white font-body text-espresso overflow-x-clip`}
      >
        <JsonLd data={siteJsonLd} />
        <Script
          src='https://cdn.shopify.com/storefront/standard-actions.js'
          strategy='beforeInteractive'
          type='module'
        />
        <Suspense fallback={null}>
          <AppShell>{children}</AppShell>
        </Suspense>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  )
}
