import heic2any from 'heic2any'
import { revokeObjectUrl } from '../../lib/memory'
import { defaultQuad, type ScanPage } from './types'

async function ensureBitmapBlob(file: File): Promise<Blob> {
  const type = file.type.toLowerCase()
  const name = file.name.toLowerCase()
  const isHeic =
    type.includes('heic') ||
    type.includes('heif') ||
    name.endsWith('.heic') ||
    name.endsWith('.heif')

  if (!isHeic) return file

  try {
    const converted = await heic2any({ blob: file, toType: 'image/jpeg', quality: 0.9 })
    return Array.isArray(converted) ? converted[0] : converted
  } catch {
    throw new Error(`Impossible de convertir ${file.name}. Essayez JPG ou PNG.`)
  }
}

function readDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => reject(new Error('Image invalide'))
    img.src = url
  })
}

export async function filesToScanPages(files: FileList | File[]): Promise<ScanPage[]> {
  const list = Array.from(files)
  const pages: ScanPage[] = []

  for (const file of list) {
    const blob = await ensureBitmapBlob(file)
    const sourceUrl = URL.createObjectURL(blob)
    try {
      const { width, height } = await readDimensions(sourceUrl)
      const page: ScanPage = {
        id: crypto.randomUUID(),
        sourceUrl,
        width,
        height,
        rotation: 0,
        filter: 'original',
        quad: defaultQuad(width, height),
        thumbnailUrl: sourceUrl,
      }
      pages.push(page)
    } catch (error) {
      revokeObjectUrl(sourceUrl)
      throw error
    }
  }

  return pages
}
