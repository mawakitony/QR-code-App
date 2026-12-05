export type QrTypeId =
  | 'website'
  | 'pdf'
  | 'links'
  | 'vcard'
  | 'business'
  | 'video'
  | 'images'
  | 'facebook'
  | 'instagram'
  | 'social'
  | 'whatsapp'
  | 'mp3'
  | 'text'
  | 'wifi'

export type DotStyle =
  | 'square'
  | 'rounded'
  | 'dots'
  | 'classy'
  | 'classy-rounded'
  | 'extra-rounded'

export type CornerSquareStyle = 'square' | 'extra-rounded' | 'dot' | 'rounded'
export type CornerDotStyle = 'square' | 'dot' | 'rounded'
export type ExportSize = 512 | 1024 | 2048
export type ColorMode = 'solid' | 'gradient'
export type GradientType = 'linear' | 'radial'
export type FrameId = 'none' | 'banner' | 'bubble' | 'ticket' | 'phone' | 'arrow'
export type FrameFont = 'sans' | 'display'
export type BuiltInLogoId =
  | 'none'
  | 'mawaki'
  | 'whatsapp'
  | 'instagram'
  | 'facebook'
  | 'youtube'
  | 'wifi'
  | 'email'
  | 'phone'
  | 'pdf'
  | 'music'
  | 'location'
  | 'custom'

export interface LinkItem {
  id: string
  label: string
  url: string
}

export interface GradientConfig {
  type: GradientType
  rotation: number
  colorStops: Array<{ offset: number; color: string }>
}

export interface QrFormState {
  website: string
  pdf: string
  video: string
  images: string
  mp3: string
  facebook: string
  instagram: string
  text: string
  wifiSsid: string
  wifiPassword: string
  wifiEncryption: 'WPA' | 'WEP' | 'nopass'
  wifiHidden: boolean
  whatsappCountry: string
  whatsappNumber: string
  whatsappMessage: string
  vcardFirstName: string
  vcardLastName: string
  vcardOrg: string
  vcardTitle: string
  vcardPhone: string
  vcardPhone2: string
  vcardEmail: string
  vcardWebsite: string
  vcardAddress: string
  businessName: string
  businessActivity: string
  businessPhone: string
  businessEmail: string
  businessWebsite: string
  businessAddress: string
  businessHours: string
  links: LinkItem[]
  socialLinks: LinkItem[]
}

export interface QrStyleState {
  templateId: string
  foreground: string
  background: string
  transparentBg: boolean
  colorMode: ColorMode
  gradient: GradientConfig
  eyeColor: string
  eyeColorEnabled: boolean
  dots: DotStyle
  cornersSquare: CornerSquareStyle
  cornersDot: CornerDotStyle
  logoId: BuiltInLogoId
  logoDataUrl: string | null
  logoSize: number
  logoMargin: number
  exportSize: ExportSize
  pdfTitle: string
  frame: FrameId
  frameText: string
  frameColor: string
  frameTextColor: string
  frameFont: FrameFont
}

export const defaultFormState = (): QrFormState => ({
  website: '',
  pdf: '',
  video: '',
  images: '',
  mp3: '',
  facebook: '',
  instagram: '',
  text: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  whatsappCountry: '+228',
  whatsappNumber: '',
  whatsappMessage: '',
  vcardFirstName: '',
  vcardLastName: '',
  vcardOrg: '',
  vcardTitle: '',
  vcardPhone: '',
  vcardPhone2: '',
  vcardEmail: '',
  vcardWebsite: '',
  vcardAddress: '',
  businessName: '',
  businessActivity: '',
  businessPhone: '',
  businessEmail: '',
  businessWebsite: '',
  businessAddress: '',
  businessHours: '',
  links: [{ id: crypto.randomUUID(), label: '', url: '' }],
  socialLinks: [{ id: crypto.randomUUID(), label: '', url: '' }],
})

export const defaultStyleState = (): QrStyleState => ({
  templateId: 'classique',
  foreground: '#0f172a',
  background: '#ffffff',
  transparentBg: false,
  colorMode: 'solid',
  gradient: {
    type: 'linear',
    rotation: 0,
    colorStops: [
      { offset: 0, color: '#5B5BF0' },
      { offset: 1, color: '#FF6B6B' },
    ],
  },
  eyeColor: '#0f172a',
  eyeColorEnabled: false,
  dots: 'square',
  cornersSquare: 'square',
  cornersDot: 'square',
  logoId: 'none',
  logoDataUrl: null,
  logoSize: 0.28,
  logoMargin: 6,
  exportSize: 1024,
  pdfTitle: '',
  frame: 'none',
  frameText: 'Scannez-moi',
  frameColor: '#5B5BF0',
  frameTextColor: '#ffffff',
  frameFont: 'display',
})

export const QR_PAYLOAD_WARN_LENGTH = 800

export const FRAME_SUGGESTIONS = [
  'Scannez-moi',
  'Rejoignez-nous sur WhatsApp',
  'Connexion Wi-Fi',
  'Ma carte de visite',
  'Voir le menu',
] as const
