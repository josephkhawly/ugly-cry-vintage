import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import Prose from '@/components/Prose'
import { getPage, getPages } from '@/lib/shopify'

const RESERVED_PAGE_HANDLES = new Set([
  'account',
  'admin',
  'api',
  'checkout',
  'collections',
  'graphiql',
  'policies',
  'product',
  'products',
  'search',
  'shop',
])

export async function generateStaticParams() {
  const pages = await getPages()
  return pages.flatMap((page) =>
    RESERVED_PAGE_HANDLES.has(page.handle) ? [] : [{ page: page.handle }],
  )
}

export async function generateMetadata(props: {
  params: Promise<{ page: string }>
}): Promise<Metadata> {
  const params = await props.params
  if (RESERVED_PAGE_HANDLES.has(params.page)) notFound()

  const page = await getPage(params.page)

  if (!page) notFound()

  return {
    description: page.seo?.description || page.bodySummary,
    openGraph: {
      modifiedTime: page.updatedAt,
      publishedTime: page.createdAt,
      type: 'article',
    },
    title: page.seo?.title || page.title,
  }
}

export default async function Page(props: { params: Promise<{ page: string }> }) {
  const { page: handle } = await props.params
  if (RESERVED_PAGE_HANDLES.has(handle)) notFound()

  const page = await getPage(handle)

  if (!page) notFound()

  return (
    <section>
      <h1 className='mb-8 pt-16 text-center text-4xl sm:pt-24 sm:text-6xl'>{page.title}</h1>
      <div className='mx-8 max-w-2xl sm:mx-auto'>
        <Prose className='mb-8' html={page.body as string} />
      </div>
    </section>
  )
}
