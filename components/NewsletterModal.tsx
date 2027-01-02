'use client'

import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import { Fragment, useEffect, useState, useSyncExternalStore } from 'react'
import { HiOutlineXMark } from 'react-icons/hi2'
import { NewsletterForm } from '@/components/newsletter/NewsletterForm'
import {
  getNewsletterModalSuppressed,
  markNewsletterModalDismissed,
  subscribeNewsletterModalPreference,
} from '@/components/newsletter/preference'

const OPEN_DELAY_MS = 10_000

export function NewsletterModal() {
  const suppressed = useSyncExternalStore(
    subscribeNewsletterModalPreference,
    getNewsletterModalSuppressed,
    () => true,
  )
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (suppressed) return

    const timeoutId = window.setTimeout(() => setReady(true), OPEN_DELAY_MS)
    return () => window.clearTimeout(timeoutId)
  }, [suppressed])

  if (!ready) return null

  return (
    <Transition appear show={!suppressed}>
      <Dialog className='relative z-50' onClose={markNewsletterModalDismissed}>
        <TransitionChild
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div aria-hidden='true' className='fixed inset-0 bg-black/40' />
        </TransitionChild>

        <div className='fixed inset-0 flex items-center justify-center p-4 md:p-6'>
          <TransitionChild
            as={Fragment}
            enter='ease-out duration-300'
            enterFrom='opacity-0 scale-95'
            enterTo='opacity-100 scale-100'
            leave='ease-in duration-200'
            leaveFrom='opacity-100 scale-100'
            leaveTo='opacity-0 scale-95'
          >
            <DialogPanel className="text-espresso relative flex min-h-48 w-full max-w-2xl items-center justify-center overflow-hidden rounded-3xl bg-[url('/background-texture.jpg')] bg-cover bg-no-repeat shadow-lg md:min-h-114">
              <div className='relative flex w-full flex-col items-center justify-center px-8 py-14 text-center md:px-10 md:py-16'>
                <button
                  aria-label='Close newsletter signup'
                  className='text-espresso absolute top-3 right-3 cursor-pointer hover:opacity-70'
                  onClick={markNewsletterModalDismissed}
                  type='button'
                >
                  <HiOutlineXMark className='size-6' />
                </button>

                <DialogTitle className='font-frogmore text-5xl tracking-wide md:text-6xl'>
                  Join the list
                </DialogTitle>
                <p className='font-body text-espresso/80 mt-4 max-w-sm text-lg md:text-xl'>
                  Get first dibs on upcoming vintage drops and event news plus an exclusive welcome
                  discount.
                </p>

                <NewsletterForm variant='modal' />
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  )
}
