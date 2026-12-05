/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

declare module '*.svg' {
  const src: string
  export default src
}

declare module '*.png' {
  const src: string
  export default src
}

declare module 'qr-code-styling' {
  export type DotType =
    | 'square'
    | 'dots'
    | 'rounded'
    | 'classy'
    | 'classy-rounded'
    | 'extra-rounded'
  export type CornerSquareType = 'square' | 'dot' | 'extra-rounded'
  export type CornerDotType = 'square' | 'dot'
  export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H'
  export type FileExtension = 'png' | 'jpeg' | 'webp' | 'svg'

  export interface Gradient {
    type: 'linear' | 'radial'
    rotation?: number
    colorStops: Array<{ offset: number; color: string }>
  }

  export interface Options {
    width?: number
    height?: number
    type?: 'canvas' | 'svg'
    data?: string
    image?: string
    margin?: number
    qrOptions?: {
      typeNumber?: number
      mode?: 'Numeric' | 'Alphanumeric' | 'Byte' | 'Kanji'
      errorCorrectionLevel?: ErrorCorrectionLevel
    }
    imageOptions?: {
      hideBackgroundDots?: boolean
      imageSize?: number
      crossOrigin?: string
      margin?: number
    }
    dotsOptions?: {
      type?: DotType
      color?: string
      gradient?: Gradient
    }
    backgroundOptions?: {
      color?: string
      gradient?: Gradient
    }
    cornersSquareOptions?: {
      type?: CornerSquareType
      color?: string
      gradient?: Gradient
    }
    cornersDotOptions?: {
      type?: CornerDotType
      color?: string
      gradient?: Gradient
    }
  }

  export default class QRCodeStyling {
    constructor(options?: Partial<Options>)
    update(options: Partial<Options>): void
    append(container: HTMLElement): void
    getRawData(extension?: FileExtension): Promise<Blob | null>
    download(downloadOptions?: { name?: string; extension?: FileExtension }): Promise<void>
  }
}

declare module 'heic2any' {
  export default function heic2any(options: {
    blob: Blob
    toType?: string
    quality?: number
  }): Promise<Blob | Blob[]>
}

declare module 'simple-icons' {
  export interface SimpleIcon {
    title: string
    slug: string
    hex: string
    path: string
  }
  export const siWhatsapp: SimpleIcon
  export const siInstagram: SimpleIcon
  export const siFacebook: SimpleIcon
  export const siYoutube: SimpleIcon
}
