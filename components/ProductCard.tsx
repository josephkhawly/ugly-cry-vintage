import Link from 'next/link'

import { resolveProductImage } from '@/lib/product-image'
import { Product } from '@/lib/shopify/types'
import { isAvailableForSale } from '@/lib/utils'

import Price from './Price'
import { ProductCardQuickAdd } from './ProductCard-client'
import { ShopifyImage } from './ShopifyImage'

export default function ProductCard({ product }: { product: Product }) {
  const { featuredImage, handle, images, priceRange, title, variants } = product
  const availableForSale = isAvailableForSale(product)
  const image = resolveProductImage(featuredImage, images, title)
  const hoverImage = images.find((candidate) => candidate?.url && candidate.url !== image.url)
  const variantId = variants[0]?.id

  return (
    <li>
      <div className='flex flex-col items-start'>
        <div className='group relative mb-2 aspect-3/4 w-full overflow-hidden'>
          <Link className='absolute inset-0 z-0' href={`/product/${handle}`}>
            <ShopifyImage
              alt={title}
              className='object-cover'
              fill
              sizes='(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw'
              src={image.url}
            />
            {hoverImage ? (
              <ShopifyImage
                alt={hoverImage.altText || title}
                className='object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100'
                fill
                sizes='(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 25vw'
                src={hoverImage.url}
              />
            ) : null}
          </Link>
          {!availableForSale ? (
            <div className='pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-white/50 p-1 text-lg'>
              <span className='bg-espresso rounded-full p-3 text-white uppercase'>Sold Out</span>
            </div>
          ) : variantId ? (
            <ProductCardQuickAdd product={product} />
          ) : null}
        </div>
        <Link className='flex flex-col items-start' href={`/product/${handle}`}>
          <p className='text-sm md:text-md text-left'>{title}</p>
          {availableForSale ? (
            <Price
              amount={priceRange?.minVariantPrice.amount}
              currencyCode={priceRange?.minVariantPrice.currencyCode}
              className='text-xs font-normal'
            />
          ) : null}
        </Link>
      </div>
    </li>
  )
}
