import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { JsonLd } from '@/components/JsonLd'
import { ProductListing, resolveSort } from '@/components/ProductListing'
import { getSiteUrl } from '@/lib/env'
import { buildBreadcrumbJsonLd } from '@/lib/json-ld'
import { parsePlpFilters } from '@/lib/plp-filters'
import { getCollection, getCollections, getPlpListing } from '@/lib/shopify'

export async function generateStaticParams() {
  const collections = await getCollections()
  return collections.map((collection) => ({ collection: collection.handle }))
}

export async function generateMetadata(props: {
  params: Promise<{ collection: string }>
}): Promise<Metadata> {
  const params = await props.params
  const collection = await getCollection(params.collection)

  if (!collection) notFound()

  return {
    alternates: {
      canonical: `/shop/${params.collection}`,
    },
    description:
      collection.seo?.description || collection.description || `${collection.title} products`,
    title: `${collection.seo?.title || collection.title} | Ugly Cry Vintage`,
  }
}

interface CategoryContentProps {
  collectionHandle: string
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}

async function CategoryContent({ collectionHandle, searchParams }: CategoryContentProps) {
  const resolvedSearchParams = (await searchParams) ?? {}
  const sortParam =
    typeof resolvedSearchParams.sort === 'string' ? resolvedSearchParams.sort : undefined
  const { reverse, sortKey } = resolveSort(sortParam)
  const filters = parsePlpFilters(resolvedSearchParams)
  const { collection, facets, products } = await getPlpListing({
    collectionHandle,
    filters,
    reverse,
    sortKey,
  })

  if (!collection) notFound()

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd(
          [
            { name: 'Home', path: '/' },
            { name: 'Shop', path: '/shop' },
            { name: collection.title, path: `/shop/${collection.handle}` },
          ],
          getSiteUrl(),
        )}
      />
      <ProductListing
        actionPath={`/shop/${collectionHandle}`}
        facets={facets}
        filters={filters}
        products={products}
        sort={sortParam ?? null}
        title={collection.title}
      />
    </>
  )
}

export default async function CategoryPage(props: {
  params: Promise<{ collection: string }>
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { collection: collectionHandle } = await props.params
  const collection = await getCollection(collectionHandle)

  if (!collection) notFound()

  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryContent collectionHandle={collectionHandle} searchParams={props.searchParams} />
    </Suspense>
  )
}

function CategorySkeleton() {
  return (
    <section>
      <h1 className='mb-8 pt-16 text-center text-4xl sm:pt-24 sm:text-6xl'>Loading…</h1>
      <p className='px-2 py-3 text-lg'>Loading products…</p>
    </section>
  )
}
