export type ScanFilter = 'original' | 'grayscale' | 'document' | 'enhanced'

export interface Point {
  x: number
  y: number
}

export interface Quad {
  tl: Point
  tr: Point
  br: Point
  bl: Point
}

export interface ScanPage {
  id: string
  sourceUrl: string
  width: number
  height: number
  rotation: 0 | 90 | 180 | 270
  filter: ScanFilter
  quad: Quad
  thumbnailUrl: string
}

export type PdfPageFormat = 'a4' | 'letter'
export type PdfQuality = 'compressed' | 'normal' | 'high'

export interface PdfExportOptions {
  format: PdfPageFormat
  quality: PdfQuality
  margins: boolean
  filename: string
}

export function defaultQuad(width: number, height: number): Quad {
  const insetX = width * 0.06
  const insetY = height * 0.06
  return {
    tl: { x: insetX, y: insetY },
    tr: { x: width - insetX, y: insetY },
    br: { x: width - insetX, y: height - insetY },
    bl: { x: insetX, y: height - insetY },
  }
}

export function defaultPdfFilename(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const stamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}${pad(date.getMinutes())}`
  return `Scan_${stamp}.pdf`
}
