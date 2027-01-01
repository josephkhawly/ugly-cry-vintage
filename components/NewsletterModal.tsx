'use client'

import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from '@headlessui/react'
import { Fragment, useSyncExternalStore } from 'react'
import { HiOutlineXMark } from 'react-icons/hi2'
import { NewsletterForm } from '@/components/newsletter/NewsletterForm'

const STORAGE_KEY = 'newsletter-modal-dismissed'

function subscribeNewsletterDismissed(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange)
  window.addEventListener(STORAGE_KEY, onStoreChange)
  return () => {
    window.removeEventListener('storage', onStoreChange)
    window.removeEventListener(STORAGE_KEY, onStoreChange)
  }
}

function getNewsletterDismissed() {
  return localStorage.getItem(STORAGE_KEY) !== null
}

export function NewsletterModal() {
  const dismissed = useSyncExternalStore(
    subscribeNewsletterDismissed,
    getNewsletterDismissed,
    () => true,
  )

  function closeModal() {
    localStorage.setItem(STORAGE_KEY, '1')
    window.dispatchEvent(new Event(STORAGE_KEY))
  }

  return (
    <Transition show={!dismissed}>
      <Dialog className='relative z-50' onClose={closeModal}>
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
                  onClick={closeModal}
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
