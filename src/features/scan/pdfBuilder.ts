import { jsPDF } from 'jspdf'
import { applyFilter } from './imageFilters'
import { imageDataToCanvas, rotateImageData, warpPerspective } from './perspective'
import type { PdfExportOptions, ScanPage } from './types'

const QUALITY_MAP = {
  compressed: 0.55,
  normal: 0.75,
  high: 0.92,
} as const

async function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Impossible de charger une image'))
    img.src = url
  })
}

function getSourceImageData(img: HTMLImageElement): ImageData {
  const canvas = document.createElement('canvas')
  canvas.width = img.naturalWidth
  canvas.height = img.naturalHeight
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) throw new Error('Canvas indisponible')
  ctx.drawImage(img, 0, 0)
  return ctx.getImageData(0, 0, canvas.width, canvas.height)
}

export async function renderPageToJpeg(
  page: ScanPage,
  quality: PdfExportOptions['quality'],
): Promise<{ dataUrl: string; width: number; height: number }> {
  const img = await loadImage(page.sourceUrl)
  const source = getSourceImageData(img)
  let warped = warpPerspective(source, page.quad, 2000)
  warped = rotateImageData(warped, page.rotation)
  warped = applyFilter(warped, page.filter)

  const canvas = imageDataToCanvas(warped)
  const dataUrl = canvas.toDataURL('image/jpeg', QUALITY_MAP[quality])
  return { dataUrl, width: canvas.width, height: canvas.height }
}

export async function buildScanPdf(
  pages: ScanPage[],
  options: PdfExportOptions,
): Promise<Blob> {
  if (pages.length === 0) throw new Error('Aucune page à exporter')

  let doc: jsPDF | null = null

  for (const page of pages) {
    const rendered = await renderPageToJpeg(page, options.quality)
    const landscape = rendered.width > rendered.height
    const format = options.format
    const orientation = landscape ? 'landscape' : 'portrait'

    if (!doc) {
      doc = new jsPDF({ orientation, unit: 'mm', format })
    } else {
      doc.addPage(format, orientation)
    }

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = options.margins ? 8 : 0
    const maxW = pageWidth - margin * 2
    const maxH = pageHeight - margin * 2
    const ratio = Math.min(maxW / rendered.width, maxH / rendered.height)
    const drawW = rendered.width * ratio
    const drawH = rendered.height * ratio
    const x = (pageWidth - drawW) / 2
    const y = (pageHeight - drawH) / 2

    doc.addImage(rendered.dataUrl, 'JPEG', x, y, drawW, drawH)
  }

  if (!doc) throw new Error('PDF vide')
  return doc.output('blob')
}

export async function createThumbnail(page: ScanPage): Promise<string> {
  const { dataUrl } = await renderPageToJpeg(page, 'compressed')
  return dataUrl
}
