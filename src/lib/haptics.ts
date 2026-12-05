export function haptic(ms = 10): void {
  if (typeof navigator === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  try {
    navigator.vibrate?.(ms)
  } catch {
    // ignore
  }
}
