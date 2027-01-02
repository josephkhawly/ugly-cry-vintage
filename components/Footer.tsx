import { cacheLife } from 'next/cache'
import { BsSubstack } from 'react-icons/bs'
import { FaInstagram } from 'react-icons/fa'
import { NewsletterForm } from '@/components/newsletter/NewsletterForm'
import { getMenu } from '@/lib/shopify'

async function getCopyrightYear() {
  'use cache'
  cacheLife('days')
  return new Date().getFullYear()
}

export default async function Footer() {
  const [year, menu, shopItems] = await Promise.all([
    getCopyrightYear(),
    getMenu('footer'),
    getMenu('shop-dropdown'),
  ])
  const seen = new Set(menu.map((item) => item.path))
  const browseLinks = [
    { path: '/shop', title: 'Shop' },
    ...shopItems,
    { path: '/blog', title: 'Blog' },
  ].filter((item) => {
    if (seen.has(item.path)) return false
    seen.add(item.path)
    return true
  })

  return (
    <footer className='container mx-auto flex flex-col gap-6 p-6 lg:flex-row lg:items-stretch lg:justify-between lg:p-12'>
      <div className='contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:justify-between lg:gap-6'>
        <div className='order-1 flex flex-col items-start gap-3 lg:order-none'>
          <div className='flex flex-col items-start gap-3 lg:flex-row lg:flex-wrap lg:items-center lg:gap-5'>
            {menu.map((item) => (
              <a
                key={item.title}
                href={item.path}
                className='font-subheading text-lg hover:underline'
              >
                {item.title}
              </a>
            ))}
            <div className='flex items-center gap-5'>
              <a
                aria-label='Instagram'
                href='https://www.instagram.com/uglycryvintage'
                rel='noopener noreferrer'
                target='_blank'
              >
                <FaInstagram className='text-espresso text-3xl' />
              </a>
              <a
                aria-label='Substack'
                href='https://uglycryvintage.substack.com/'
                rel='noopener noreferrer'
                target='_blank'
              >
                <BsSubstack className='text-espresso size-6 text-3xl' />
              </a>
            </div>
          </div>
          <nav aria-label='Shop' className='flex flex-wrap gap-x-5 gap-y-1'>
            {browseLinks.map((item) => (
              <a
                key={item.path}
                href={item.path}
                className='font-subheading text-lg hover:underline'
              >
                {item.title}
              </a>
            ))}
          </nav>
        </div>
        <p className='font-body text-espresso/60 order-3 text-xs lg:order-none'>
          © {year} Ugly Cry Vintage
        </p>
      </div>
      <div className='order-2 flex flex-col gap-2 lg:order-none lg:shrink-0'>
        <h2 className='font-frogmore text-espresso text-5xl tracking-wide'>Join the list</h2>
        <p className='font-body text-espresso/80 max-w-xs text-sm'>
          New drops, shop updates, and stories from the rack.
        </p>
        <NewsletterForm variant='footer' />
      </div>
    </footer>
  )
}
