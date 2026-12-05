const PREFIX = 'qr-mawaki-tip-'

export function hasSeenTip(id: string): boolean {
  try {
    return localStorage.getItem(PREFIX + id) === '1'
  } catch {
    return true
  }
}

export function markTipSeen(id: string): void {
  try {
    localStorage.setItem(PREFIX + id, '1')
  } catch {
    // ignore
  }
}
