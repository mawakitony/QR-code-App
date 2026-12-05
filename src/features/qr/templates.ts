import type { QrStyleState, QrTypeId } from './types'
import { defaultStyleState } from './types'

export interface QrTemplate {
  id: string
  name: string
  description: string
  patch: Partial<QrStyleState>
}

function solid(
  fg: string,
  bg: string,
  dots: QrStyleState['dots'],
  cornersSquare: QrStyleState['cornersSquare'] = 'square',
  cornersDot: QrStyleState['cornersDot'] = 'square',
): Partial<QrStyleState> {
  return {
    colorMode: 'solid',
    foreground: fg,
    background: bg,
    transparentBg: false,
    eyeColor: fg,
    eyeColorEnabled: false,
    dots,
    cornersSquare,
    cornersDot,
  }
}

function gradient(
  stops: Array<{ offset: number; color: string }>,
  bg: string,
  dots: QrStyleState['dots'],
  type: 'linear' | 'radial' = 'linear',
  rotation = 0,
  cornersSquare: QrStyleState['cornersSquare'] = 'extra-rounded',
): Partial<QrStyleState> {
  return {
    colorMode: 'gradient',
    foreground: stops[0]?.color ?? '#000',
    background: bg,
    transparentBg: false,
    gradient: { type, rotation, colorStops: stops },
    eyeColor: stops[0]?.color ?? '#000',
    eyeColorEnabled: true,
    dots,
    cornersSquare,
    cornersDot: 'dot',
  }
}

export const QR_TEMPLATES: QrTemplate[] = [
  {
    id: 'classique',
    name: 'Classique',
    description: 'Noir sur blanc, carré',
    patch: solid('#0f172a', '#ffffff', 'square', 'square', 'square'),
  },
  {
    id: 'minimal',
    name: 'Minimal arrondi',
    description: 'Points ronds, anthracite',
    patch: solid('#334155', '#f8fafc', 'dots', 'extra-rounded', 'dot'),
  },
  {
    id: 'pro-bleu',
    name: 'Pro Bleu',
    description: 'Bleu marine, coins goutte',
    patch: solid('#1e3a8a', '#eff6ff', 'rounded', 'extra-rounded', 'dot'),
  },
  {
    id: 'sunset',
    name: 'Coucher de soleil',
    description: 'Orange → rose',
    patch: gradient(
      [
        { offset: 0, color: '#f97316' },
        { offset: 1, color: '#ec4899' },
      ],
      '#fff7ed',
      'rounded',
      'linear',
      Math.PI / 4,
    ),
  },
  {
    id: 'ocean',
    name: 'Océan',
    description: 'Bleu → turquoise',
    patch: gradient(
      [
        { offset: 0, color: '#0284c7' },
        { offset: 1, color: '#14b8a6' },
      ],
      '#ecfeff',
      'dots',
      'radial',
      0,
    ),
  },
  {
    id: 'neon',
    name: 'Néon',
    description: 'Cyan / magenta sur noir',
    patch: {
      ...gradient(
        [
          { offset: 0, color: '#22d3ee' },
          { offset: 1, color: '#e879f9' },
        ],
        '#020617',
        'classy',
        'linear',
        Math.PI / 2,
      ),
      eyeColor: '#22d3ee',
      eyeColorEnabled: true,
    },
  },
  {
    id: 'foret',
    name: 'Forêt',
    description: 'Vert profond classy',
    patch: solid('#14532d', '#f0fdf4', 'classy', 'square', 'square'),
  },
  {
    id: 'or-noir',
    name: 'Or & Noir',
    description: 'Luxe doré',
    patch: solid('#d4af37', '#0a0a0a', 'classy-rounded', 'extra-rounded', 'dot'),
  },
  {
    id: 'pastel',
    name: 'Pastel',
    description: 'Lavande sur crème',
    patch: solid('#8b5cf6', '#faf5ff', 'rounded', 'extra-rounded', 'dot'),
  },
  {
    id: 'corporate',
    name: 'Corporate',
    description: 'Couleur principale + logo Mawaki',
    patch: {
      ...solid('#5B5BF0', '#ffffff', 'square', 'square', 'square'),
      logoId: 'mawaki',
    },
  },
  {
    id: 'bonbon',
    name: 'Bonbon',
    description: 'Violet → rose',
    patch: gradient(
      [
        { offset: 0, color: '#7c3aed' },
        { offset: 1, color: '#f472b6' },
      ],
      '#fdf2f8',
      'dots',
      'linear',
      Math.PI / 6,
    ),
  },
  {
    id: 'afrique',
    name: 'Terre d’Afrique',
    description: 'Ocre, terracotta, vert',
    patch: gradient(
      [
        { offset: 0, color: '#c2410c' },
        { offset: 0.5, color: '#ca8a04' },
        { offset: 1, color: '#166534' },
      ],
      '#fffbeb',
      'classy',
      'linear',
      Math.PI / 5,
      'extra-rounded',
    ),
  },
]

export function applyTemplate(
  templateId: string,
  current: QrStyleState,
): QrStyleState {
  const template = QR_TEMPLATES.find((t) => t.id === templateId)
  if (!template) return current
  return {
    ...current,
    ...template.patch,
    templateId,
    // keep user frame/logo customizations unless template overrides logoId
    frame: current.frame,
    frameText: current.frameText,
    frameColor: current.frameColor,
    frameTextColor: current.frameTextColor,
    frameFont: current.frameFont,
    logoDataUrl: current.logoDataUrl,
    logoSize: current.logoSize,
    logoMargin: current.logoMargin,
    exportSize: current.exportSize,
    pdfTitle: current.pdfTitle,
    logoId: template.patch.logoId ?? current.logoId,
  }
}

export function defaultTemplateForType(type: QrTypeId): string {
  const map: Partial<Record<QrTypeId, string>> = {
    whatsapp: 'foret',
    instagram: 'bonbon',
    facebook: 'pro-bleu',
    wifi: 'ocean',
    vcard: 'corporate',
    business: 'corporate',
    pdf: 'classique',
    mp3: 'neon',
    video: 'sunset',
    images: 'pastel',
    website: 'minimal',
    links: 'minimal',
    social: 'bonbon',
    text: 'classique',
  }
  return map[type] ?? 'classique'
}

export function styleFromType(type: QrTypeId): QrStyleState {
  const base = defaultStyleState()
  const id = defaultTemplateForType(type)
  const styled = applyTemplate(id, base)

  const logoByType: Partial<Record<QrTypeId, QrStyleState['logoId']>> = {
    whatsapp: 'whatsapp',
    instagram: 'instagram',
    facebook: 'facebook',
    wifi: 'wifi',
    vcard: 'phone',
    business: 'location',
    pdf: 'pdf',
    mp3: 'music',
    video: 'youtube',
    website: 'none',
  }

  const frameTextByType: Partial<Record<QrTypeId, string>> = {
    whatsapp: 'Rejoignez-nous sur WhatsApp',
    wifi: 'Connexion Wi-Fi',
    vcard: 'Ma carte de visite',
    business: 'Ma carte de visite',
    website: 'Scannez-moi',
  }

  return {
    ...styled,
    logoId: logoByType[type] ?? styled.logoId,
    frameText: frameTextByType[type] ?? styled.frameText,
    frame: type === 'whatsapp' || type === 'wifi' || type === 'vcard' ? 'banner' : 'none',
  }
}

export function randomHarmoniousStyle(current: QrStyleState): QrStyleState {
  const pick = QR_TEMPLATES[Math.floor(Math.random() * QR_TEMPLATES.length)]
  return applyTemplate(pick.id, current)
}
