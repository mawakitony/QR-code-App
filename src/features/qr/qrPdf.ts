import { jsPDF } from 'jspdf'
import type { QrStyleState } from './types'
import { exportQrBlob } from './useQrCode'

export async function createQrPdf(data: string, style: QrStyleState): Promise<Blob> {
  const pngSize = style.exportSize > 1024 ? 1024 : style.exportSize
  const pngBlob = await exportQrBlob(data, style, 'png', pngSize)
  const dataUrl = await blobToDataUrl(pngBlob)

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const qrSize = 90
  const x = (pageWidth - qrSize) / 2
  const y = (pageHeight - qrSize) / 2

  if (style.pdfTitle.trim()) {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.text(style.pdfTitle.trim(), pageWidth / 2, y - 16, { align: 'center' })
  }

  doc.addImage(dataUrl, 'PNG', x, y, qrSize, qrSize)
  return doc.output('blob')
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}
