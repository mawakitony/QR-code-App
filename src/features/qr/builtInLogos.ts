import brandLogo from '../../assets/logo.png'
import type { BuiltInLogoId } from './types'

const cache = new Map<string, string>()

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

function iconSvg(path: string, color: string, viewBox = '0 0 24 24'): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="256" height="256"><rect width="256" height="256" rx="48" fill="#ffffff"/><g transform="translate(32 32) scale(8)"><path fill="${color}" d="${path}"/></g></svg>`
}

/** Lucide-like simplified paths for offline logos */
const PATHS: Record<
  Exclude<BuiltInLogoId, 'none' | 'custom' | 'mawaki'>,
  { path: string; color: string }
> = {
  whatsapp: {
    color: '#25D366',
    path: 'M17.5 14.4c-.3-.1-1.6-.8-1.9-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-1.6-.8-2.7-1.5-3.7-3.3-.3-.5.3-.4.8-1.4.1-.2 0-.4-.1-.5l-.8-1.9c-.2-.5-.4-.4-.7-.4h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3 1.8.8 2.5.8 3.4.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.1-1.3-.1-.1-.3-.2-.6-.3z M12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.4 1.3 4.9L2 22l5.2-1.3C8.6 21.5 10.2 22 12 22c5.5 0 10-4.5 10-10S17.5 2 12 2z',
  },
  instagram: {
    color: '#E4405F',
    path: 'M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zm5 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm6.5-.9a1.2 1.2 0 1 0 0 2.4 1.2 1.2 0 0 0 0-2.4zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  },
  facebook: {
    color: '#1877F2',
    path: 'M14 8h3V5h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4V9c0-.6.4-1 1-1z',
  },
  youtube: {
    color: '#FF0000',
    path: 'M22 8.2a2.8 2.8 0 0 0-2-2C18.2 6 12 6 12 6s-6.2 0-8 .2a2.8 2.8 0 0 0-2 2A29 29 0 0 0 1.8 12 29 29 0 0 0 2 15.8a2.8 2.8 0 0 0 2 2c1.8.2 8 .2 8 .2s6.2 0 8-.2a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22.2 12 29 29 0 0 0 22 8.2zM10 15.2V8.8l5.2 3.2L10 15.2z',
  },
  wifi: {
    color: '#5B5BF0',
    path: 'M5 12.5a10 10 0 0 1 14 0l-1.8 1.8a7.5 7.5 0 0 0-10.4 0L5 12.5zm3.5 3.5a5 5 0 0 1 7 0L12 19.5 8.5 16zM1.5 9a15 15 0 0 1 21 0L20.7 10.8a12.5 12.5 0 0 0-17.4 0L1.5 9z',
  },
  email: {
    color: '#5B5BF0',
    path: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm0 2v.2l8 5.3 8-5.3V6H4zm16 12V9.2l-7.4 4.9a1 1 0 0 1-1.2 0L4 9.2V18h16z',
  },
  phone: {
    color: '#16a34a',
    path: 'M6.6 10.8a15.5 15.5 0 0 0 6.6 6.6l2.2-2.2a1.5 1.5 0 0 1 1.5-.4 11.5 11.5 0 0 0 3.6.6 1.5 1.5 0 0 1 1.5 1.5V20a1.5 1.5 0 0 1-1.5 1.5A17.5 17.5 0 0 1 2.5 4 1.5 1.5 0 0 1 4 2.5h3.1A1.5 1.5 0 0 1 8.6 4a11.5 11.5 0 0 0 .6 3.6 1.5 1.5 0 0 1-.4 1.5l-2.2 2.2z',
  },
  pdf: {
    color: '#dc2626',
    path: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm0 2.5L18.5 9H14V4.5zM8 13h2.2c1.1 0 1.8.6 1.8 1.5S11.3 16 10.2 16H9.2V18H8v-5zm1.2 2h.9c.4 0 .7-.2.7-.5s-.3-.5-.7-.5h-.9V15zm4 3h-1.2v-5H15c1.2 0 2 .8 2 2.1 0 1.3-.8 2.1-2 2.1h-.8v.8zm0-2h.7c.5 0 .8-.3.8-.8s-.3-.8-.8-.8h-.7v1.6zm3.3-3H19v1h-1.3v1.2H19v1h-1.3V18H16.5v-5z',
  },
  music: {
    color: '#7c3aed',
    path: 'M9 18V6l12-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zm12-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  },
  location: {
    color: '#ef4444',
    path: 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6a2.5 2.5 0 0 1 0 5.5z',
  },
}

export function getBuiltInLogoDataUrl(id: BuiltInLogoId): string | null {
  if (id === 'none' || id === 'custom') return null
  if (id === 'mawaki') return brandLogo
  const cached = cache.get(id)
  if (cached) return cached
  const def = PATHS[id]
  const url = svgToDataUrl(iconSvg(def.path, def.color))
  cache.set(id, url)
  return url
}

export function resolveLogoDataUrl(style: {
  logoId: BuiltInLogoId
  logoDataUrl: string | null
}): string | undefined {
  if (style.logoId === 'custom') return style.logoDataUrl ?? undefined
  return getBuiltInLogoDataUrl(style.logoId) ?? undefined
}

export const BUILT_IN_LOGO_OPTIONS: Array<{
  id: BuiltInLogoId
  label: string
}> = [
  { id: 'none', label: 'Aucun' },
  { id: 'mawaki', label: 'Mawaki' },
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'wifi', label: 'Wi-Fi' },
  { id: 'email', label: 'E-mail' },
  { id: 'phone', label: 'Téléphone' },
  { id: 'pdf', label: 'PDF' },
  { id: 'music', label: 'Musique' },
  { id: 'location', label: 'Lieu' },
  { id: 'custom', label: 'Image' },
]
