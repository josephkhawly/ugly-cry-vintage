import type { Metadata } from 'next'
import Image from 'next/image'

import { PageContainer } from '@/components/PageContainer'
import story1 from '@/public/spotted-on/contrachloe/2.jpg'
import story2 from '@/public/spotted-on/contrachloe/1.jpg'
import story3 from '@/public/spotted-on/contrachloe/3.jpg'

const STORIES = [
  {
    alt: '@contrachloe wearing a black pleated vintage hat with caption "NEW HAT"',
    src: story1,
  },
  {
    alt: '@contrachloe wearing a black pleated vintage hat with caption "from the incredible and lovely @uglycryvintage"',
    src: story2,
  },
  {
    alt: '@contrachloe wearing a black pleated vintage hat with caption "you used to be able to buy this shit at the mall..!"',
    src: story3,
  },
] as const

export const metadata: Metadata = {
  alternates: {
    canonical: '/spotted-on/contrachloe',
  },
  description: '@contrachloe wearing vintage from Ugly Cry Vintage.',
  robots: {
    follow: false,
    googleBot: {
      follow: false,
      index: false,
    },
    index: false,
  },
  title: '@contrachloe | Spotted On | Ugly Cry Vintage',
}

export default function ContrachloePage() {
  return (
    <section className='pb-12 md:pb-16'>
      <PageContainer>
        <h1 className='font-body mb-8 pt-16 text-center text-4xl sm:pt-24 sm:text-6xl'>
          <a
            className='cursor-pointer underline'
            href='https://www.instagram.com/contrachloe'
            rel='noopener noreferrer'
            target='_blank'
          >
            @contrachloe
          </a>
        </h1>

        <div className='mx-auto grid max-w-sm grid-cols-1 gap-6 md:max-w-5xl md:grid-cols-3'>
          {STORIES.map((story) => (
            <div className='relative aspect-9/16 overflow-hidden' key={story.src.src}>
              <Image
                alt={story.alt}
                className='object-cover'
                fill
                loading='eager'
                placeholder='blur'
                sizes='(max-width: 767px) 384px, 33vw'
                src={story.src}
              />
            </div>
          ))}
        </div>
      </PageContainer>
    </section>
  )
}
