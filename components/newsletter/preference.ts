export const NEWSLETTER_MODAL_DISMISSED_KEY = 'newsletter-modal-dismissed'
export const NEWSLETTER_SUBSCRIBED_KEY = 'newsletter-subscribed'

let memorySuppressed = false

function readPreference(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function writePreference(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    memorySuppressed = true
  }
}

export function getNewsletterModalSuppressed() {
  return (
    memorySuppressed ||
    readPreference(NEWSLETTER_MODAL_DISMISSED_KEY) !== null ||
    readPreference(NEWSLETTER_SUBSCRIBED_KEY) !== null
  )
}

export function markNewsletterModalDismissed() {
  writePreference(NEWSLETTER_MODAL_DISMISSED_KEY, '1')
  window.dispatchEvent(new Event(NEWSLETTER_MODAL_DISMISSED_KEY))
}

export function markNewsletterSubscribed() {
  writePreference(NEWSLETTER_SUBSCRIBED_KEY, '1')
}

export function notifyNewsletterModalPreference() {
  window.dispatchEvent(new Event(NEWSLETTER_MODAL_DISMISSED_KEY))
}

export function subscribeNewsletterModalPreference(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange)
  window.addEventListener(NEWSLETTER_MODAL_DISMISSED_KEY, onStoreChange)
  return () => {
    window.removeEventListener('storage', onStoreChange)
    window.removeEventListener(NEWSLETTER_MODAL_DISMISSED_KEY, onStoreChange)
  }
}
