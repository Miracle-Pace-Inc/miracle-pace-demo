import { useSyncExternalStore } from 'react'
import { order } from './snapshot'

const key = 'miracle-pace:completed:' + order.id
const changed = 'miracle-pace:order-changed'

function isCompleted() {
  try {
    return sessionStorage.getItem(key) === '1'
  } catch {
    return false
  }
}

function subscribe(refresh: () => void) {
  window.addEventListener(changed, refresh)
  // A restored market or quote page may predate a purchase or a restart.
  window.addEventListener('pageshow', refresh)
  return () => {
    window.removeEventListener(changed, refresh)
    window.removeEventListener('pageshow', refresh)
  }
}

export function useOrderCompleted() {
  return useSyncExternalStore(subscribe, isCompleted)
}

export function setOrderCompleted(completed: boolean) {
  try {
    if (completed) sessionStorage.setItem(key, '1')
    else sessionStorage.removeItem(key)
  } catch {
    return false
  }
  window.dispatchEvent(new Event(changed))
  return true
}
