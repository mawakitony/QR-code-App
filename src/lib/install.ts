export const INSTALL_LATER_KEY = 'qr-mawaki-install-later'

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export function isStandalone(): boolean {
  if (typeof window === 'undefined') return false
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // @ts-expect-error iOS Safari private API
    Boolean(navigator.standalone)
  )
}

export function isIos(): boolean {
  if (typeof navigator === 'undefined') return false
  const ua = navigator.userAgent
  const iPadOs13 =
    navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1
  return /iphone|ipad|ipod/i.test(ua) || iPadOs13
}

export function isIosChrome(): boolean {
  if (!isIos()) return false
  const ua = navigator.userAgent
  // CriOS = Chrome on iOS; also catch EdgiOS / FxiOS as non-Safari
  return /CriOS/i.test(ua) || (/Chrome/i.test(ua) && !/Safari/i.test(ua))
}

export function isIosSafari(): boolean {
  if (!isIos()) return false
  const ua = navigator.userAgent
  // Safari on iOS includes Version/… Safari/ and excludes CriOS/FxiOS/EdgiOS
  return /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|Chrome/i.test(ua)
}

export function shouldShowInstallBanner(): boolean {
  if (isStandalone()) return false
  try {
    const raw = localStorage.getItem(INSTALL_LATER_KEY)
    if (!raw) return true
    const ts = Number(raw)
    if (!Number.isFinite(ts)) return true
    return Date.now() - ts >= SEVEN_DAYS_MS
  } catch {
    return true
  }
}

export function dismissInstallBannerForWeek(): void {
  try {
    localStorage.setItem(INSTALL_LATER_KEY, String(Date.now()))
  } catch {
    // ignore
  }
}
