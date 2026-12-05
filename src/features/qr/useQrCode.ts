import QRCodeStylingImport from 'qr-code-styling'
import { useEffect, useRef, type RefObject } from 'react'
import { canvasFromBlob, canvasToBlob, composeWithFrame } from './frames'
import { buildQrOptions } from './qrOptions'
import type { QrStyleState } from './types'

const QRCodeStyling =
  typeof QRCodeStylingImport === 'function'
    ? QRCodeStylingImport
    : ((QRCodeStylingImport as { default?: unknown }).default as typeof QRCodeStylingImport)

export function useQrCode(
  containerRef: RefObject<HTMLDivElement | null>,
  data: string,
  style: QrStyleState,
  previewSize = 240,
) {
  const instanceRef = useRef<InstanceType<typeof QRCodeStyling> | null>(null)
  const styleKey = JSON.stringify({
    templateId: style.templateId,
    foreground: style.foreground,
    background: style.background,
    transparentBg: style.transparentBg,
    colorMode: style.colorMode,
    gradient: style.gradient,
    eyeColor: style.eyeColor,
    eyeColorEnabled: style.eyeColorEnabled,
    dots: style.dots,
    cornersSquare: style.cornersSquare,
    cornersDot: style.cornersDot,
    logoId: style.logoId,
    logoDataUrl: style.logoDataUrl,
    logoSize: style.logoSize,
    logoMargin: style.logoMargin,
  })

  useEffect(() => {
    const container = containerRef.current
    if (!container || typeof QRCodeStyling !== 'function') return

    const options = buildQrOptions(data, style, previewSize, 'svg')

    if (!instanceRef.current) {
      instanceRef.current = new QRCodeStyling(options)
      container.replaceChildren()
      instanceRef.current.append(container)
    } else {
      instanceRef.current.update(options)
      if (!container.contains(container.firstChild as Node)) {
        container.replaceChildren()
        instanceRef.current.append(container)
      }
    }
  }, [containerRef, data, styleKey, previewSize, style])
}

export async function exportQrBlob(
  data: string,
  style: QrStyleState,
  extension: 'png' | 'svg',
  size = style.exportSize,
): Promise<Blob> {
  if (typeof QRCodeStyling !== 'function') {
    throw new Error('Bibliothèque QR indisponible')
  }

  const qr = new QRCodeStyling(
    buildQrOptions(data, style, size, extension === 'svg' && style.frame === 'none' ? 'svg' : 'canvas'),
  )

  if (style.frame === 'none' && extension === 'svg') {
    const blob = await qr.getRawData('svg')
    if (!blob) throw new Error('Export impossible')
    return blob
  }

  const raw = await qr.getRawData('png')
  if (!raw) throw new Error('Export impossible')

  if (style.frame === 'none') return raw

  const canvas = await canvasFromBlob(raw)
  const framed = await composeWithFrame(canvas, style)
  return canvasToBlob(framed, 'image/png')
}
