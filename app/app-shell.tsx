import { connection } from 'next/server'
import { Suspense } from 'react'

import Footer from '@/components/Footer'
import Header from '@/components/Header'
import { NewsletterModal } from '@/components/NewsletterModal'
import { CartDrawer } from '@/components/cart/CartModal'
import { cartHandlers } from '@/lib/cart-handlers'
import { getStorefrontClient } from '@/lib/storefront'

import { Providers } from './providers'

async function loadCartData() {
  await connection()
  const storefrontClient = await getStorefrontClient()
  const { data } = await cartHandlers.get({ storefrontClient })
  return data
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Providers cartData={loadCartData()}>
      <Suspense fallback={null}>
        <Header />
      </Suspense>
      <main className='min-h-svh'>{children}</main>
      <Footer />
      <NewsletterModal />
      <CartDrawer />
    </Providers>
  )
}
