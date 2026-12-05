export function ensureHttps(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function isValidUrl(raw: string): boolean {
  try {
    const url = new URL(ensureHttps(raw))
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function facebookUrl(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  if (/facebook\.com|fb\.com|fb\.me/i.test(trimmed)) return ensureHttps(trimmed)
  const handle = trimmed.replace(/^@/, '')
  return `https://www.facebook.com/${encodeURIComponent(handle)}`
}

export function instagramUrl(input: string): string {
  const trimmed = input.trim()
  if (!trimmed) return ''
  if (/instagram\.com/i.test(trimmed)) return ensureHttps(trimmed)
  const handle = trimmed.replace(/^@/, '')
  return `https://www.instagram.com/${encodeURIComponent(handle)}`
}
