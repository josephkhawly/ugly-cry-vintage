export const NEWSLETTER_MODAL_DISMISSED_KEY = 'newsletter-modal-dismissed'
export const NEWSLETTER_SUBSCRIBED_KEY = 'newsletter-subscribed'

export function getNewsletterModalSuppressed() {
  return (
    localStorage.getItem(NEWSLETTER_MODAL_DISMISSED_KEY) !== null ||
    localStorage.getItem(NEWSLETTER_SUBSCRIBED_KEY) !== null
  )
}

export function markNewsletterModalDismissed() {
  localStorage.setItem(NEWSLETTER_MODAL_DISMISSED_KEY, '1')
  window.dispatchEvent(new Event(NEWSLETTER_MODAL_DISMISSED_KEY))
}

export function markNewsletterSubscribed() {
  localStorage.setItem(NEWSLETTER_SUBSCRIBED_KEY, '1')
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
