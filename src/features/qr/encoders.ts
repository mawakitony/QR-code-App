import { ensureHttps, facebookUrl, instagramUrl, isValidUrl } from '../../lib/url'
import type { LinkItem, QrFormState, QrTypeId } from './types'
import { QR_PAYLOAD_WARN_LENGTH } from './types'

function escapeWifi(value: string): string {
  return value.replace(/([\\;,:"])/g, '\\$1')
}

function escapeVCard(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
}

function buildVCard(fields: {
  firstName?: string
  lastName?: string
  org?: string
  title?: string
  phones?: string[]
  email?: string
  website?: string
  address?: string
  note?: string
}): string {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0']
  const first = fields.firstName?.trim() ?? ''
  const last = fields.lastName?.trim() ?? ''
  if (first || last) {
    lines.push(`N:${escapeVCard(last)};${escapeVCard(first)};;;`)
    lines.push(`FN:${escapeVCard(`${first} ${last}`.trim())}`)
  } else if (fields.org) {
    lines.push(`FN:${escapeVCard(fields.org)}`)
  }
  if (fields.org) lines.push(`ORG:${escapeVCard(fields.org)}`)
  if (fields.title) lines.push(`TITLE:${escapeVCard(fields.title)}`)
  for (const phone of fields.phones ?? []) {
    const cleaned = phone.trim()
    if (cleaned) lines.push(`TEL;TYPE=CELL:${escapeVCard(cleaned)}`)
  }
  if (fields.email?.trim()) lines.push(`EMAIL;TYPE=INTERNET:${escapeVCard(fields.email.trim())}`)
  if (fields.website?.trim()) {
    lines.push(`URL:${escapeVCard(ensureHttps(fields.website.trim()))}`)
  }
  if (fields.address?.trim()) {
    lines.push(`ADR;TYPE=WORK:;;${escapeVCard(fields.address.trim())};;;;`)
  }
  if (fields.note?.trim()) lines.push(`NOTE:${escapeVCard(fields.note.trim())}`)
  lines.push('END:VCARD')
  return lines.join('\n')
}

function encodeLinks(items: LinkItem[], title: string): string {
  const rows = items
    .map((item) => {
      const label = item.label.trim()
      const url = item.url.trim() ? ensureHttps(item.url.trim()) : ''
      if (!label && !url) return null
      if (label && url) return `${label} : ${url}`
      return label || url
    })
    .filter(Boolean)

  if (rows.length === 0) return ''
  return `${title}\n${rows.join('\n')}`
}

export function encodeQrPayload(type: QrTypeId, form: QrFormState): string {
  switch (type) {
    case 'website':
      return form.website.trim() ? ensureHttps(form.website) : ''
    case 'pdf':
      return form.pdf.trim() ? ensureHttps(form.pdf) : ''
    case 'video':
      return form.video.trim() ? ensureHttps(form.video) : ''
    case 'images':
      return form.images.trim() ? ensureHttps(form.images) : ''
    case 'mp3':
      return form.mp3.trim() ? ensureHttps(form.mp3) : ''
    case 'facebook':
      return form.facebook.trim() ? facebookUrl(form.facebook) : ''
    case 'instagram':
      return form.instagram.trim() ? instagramUrl(form.instagram) : ''
    case 'text':
      return form.text
    case 'wifi': {
      if (!form.wifiSsid.trim()) return ''
      const t = form.wifiEncryption === 'nopass' ? 'nopass' : form.wifiEncryption
      const password =
        form.wifiEncryption === 'nopass' ? '' : `P:${escapeWifi(form.wifiPassword)};`
      return `WIFI:T:${t};S:${escapeWifi(form.wifiSsid)};${password}H:${form.wifiHidden};;`
    }
    case 'whatsapp': {
      const digits = `${form.whatsappCountry}${form.whatsappNumber}`.replace(/\D/g, '')
      if (!digits) return ''
      const base = `https://wa.me/${digits}`
      if (!form.whatsappMessage.trim()) return base
      return `${base}?text=${encodeURIComponent(form.whatsappMessage.trim())}`
    }
    case 'vcard':
      return buildVCard({
        firstName: form.vcardFirstName,
        lastName: form.vcardLastName,
        org: form.vcardOrg,
        title: form.vcardTitle,
        phones: [form.vcardPhone, form.vcardPhone2],
        email: form.vcardEmail,
        website: form.vcardWebsite,
        address: form.vcardAddress,
      })
    case 'business':
      return buildVCard({
        firstName: form.businessName,
        org: form.businessName,
        title: form.businessActivity,
        phones: [form.businessPhone],
        email: form.businessEmail,
        website: form.businessWebsite,
        address: form.businessAddress,
        note: form.businessHours ? `Horaires : ${form.businessHours}` : undefined,
      })
    case 'links':
      return encodeLinks(form.links, 'Liste de liens')
    case 'social':
      return encodeLinks(form.socialLinks, 'Réseaux sociaux')
    default:
      return ''
  }
}

export function validateQrForm(type: QrTypeId, form: QrFormState): string | null {
  const payload = encodeQrPayload(type, form)
  if (!payload.trim()) return 'Veuillez remplir les champs obligatoires.'

  const urlTypes: QrTypeId[] = ['website', 'pdf', 'video', 'images', 'mp3']
  if (urlTypes.includes(type)) {
    const fieldMap: Record<string, string> = {
      website: form.website,
      pdf: form.pdf,
      video: form.video,
      images: form.images,
      mp3: form.mp3,
    }
    if (!isValidUrl(fieldMap[type])) return 'URL invalide.'
  }

  if (type === 'facebook' && !form.facebook.trim()) return 'Indiquez une page Facebook.'
  if (type === 'instagram' && !form.instagram.trim()) return 'Indiquez un profil Instagram.'
  if (type === 'wifi' && !form.wifiSsid.trim()) return 'Le nom du réseau (SSID) est requis.'
  if (type === 'whatsapp' && !form.whatsappNumber.trim()) return 'Le numéro WhatsApp est requis.'
  if (type === 'vcard' && !form.vcardFirstName.trim() && !form.vcardLastName.trim()) {
    return 'Indiquez au moins un prénom ou un nom.'
  }
  if (type === 'business' && !form.businessName.trim()) return 'Le nom de l’entreprise est requis.'
  if (type === 'links' || type === 'social') {
    const items = type === 'links' ? form.links : form.socialLinks
    const valid = items.some((item) => item.url.trim())
    if (!valid) return 'Ajoutez au moins une URL.'
  }

  return null
}

export function isPayloadTooLong(payload: string): boolean {
  return payload.length > QR_PAYLOAD_WARN_LENGTH
}
