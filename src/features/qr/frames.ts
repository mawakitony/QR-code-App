import type { FrameFont, FrameId, QrStyleState } from './types'

function fontFamily(font: FrameFont): string {
  return font === 'display' ? 'Plus Jakarta Sans, sans-serif' : 'Inter, sans-serif'
}

export async function composeWithFrame(
  qrCanvas: HTMLCanvasElement,
  style: QrStyleState,
): Promise<HTMLCanvasElement> {
  if (style.frame === 'none') return qrCanvas

  const qrSize = qrCanvas.width
  const pad = Math.round(qrSize * 0.08)
  const bannerH = Math.round(qrSize * 0.18)
  let width = qrSize + pad * 2
  let height = qrSize + pad * 2

  if (style.frame === 'banner' || style.frame === 'ticket' || style.frame === 'arrow') {
    height += bannerH
  } else if (style.frame === 'bubble') {
    height += Math.round(bannerH * 0.85)
  } else if (style.frame === 'phone') {
    width = qrSize + pad * 4
    height = qrSize + pad * 5 + bannerH * 0.4
  }

  const out = document.createElement('canvas')
  out.width = width
  out.height = height
  const ctx = out.getContext('2d')
  if (!ctx) return qrCanvas

  ctx.fillStyle = style.transparentBg ? 'rgba(0,0,0,0)' : '#ffffff'
  if (!style.transparentBg) ctx.fillRect(0, 0, width, height)

  const drawRounded = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath()
    ctx.moveTo(x + r, y)
    ctx.arcTo(x + w, y, x + w, y + h, r)
    ctx.arcTo(x + w, y + h, x, y + h, r)
    ctx.arcTo(x, y + h, x, y, r)
    ctx.arcTo(x, y, x + w, y, r)
    ctx.closePath()
  }

  const text = style.frameText.trim() || 'Scannez-moi'
  const drawLabel = (x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = style.frameColor
    drawRounded(x, y, w, h, Math.min(18, h / 2))
    ctx.fill()
    ctx.fillStyle = style.frameTextColor
    ctx.font = `700 ${Math.max(18, Math.round(h * 0.38))}px ${fontFamily(style.frameFont)}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, x + w / 2, y + h / 2, w - 24)
  }

  switch (style.frame as FrameId) {
    case 'banner': {
      drawRounded(pad * 0.4, pad * 0.4, width - pad * 0.8, height - pad * 0.8, 28)
      ctx.fillStyle = style.frameColor
      ctx.globalAlpha = 0.12
      ctx.fill()
      ctx.globalAlpha = 1
      ctx.drawImage(qrCanvas, pad, pad, qrSize, qrSize)
      drawLabel(pad, pad + qrSize + 8, qrSize, bannerH - 12)
      break
    }
    case 'bubble': {
      ctx.drawImage(qrCanvas, pad, pad, qrSize, qrSize)
      const by = pad + qrSize + 10
      ctx.fillStyle = style.frameColor
      drawRounded(pad + 20, by, qrSize - 40, bannerH - 16, 22)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(width / 2 - 12, by)
      ctx.lineTo(width / 2, by - 14)
      ctx.lineTo(width / 2 + 12, by)
      ctx.fill()
      ctx.fillStyle = style.frameTextColor
      ctx.font = `700 ${Math.max(16, Math.round(bannerH * 0.32))}px ${fontFamily(style.frameFont)}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, width / 2, by + (bannerH - 16) / 2, qrSize - 60)
      break
    }
    case 'ticket': {
      ctx.fillStyle = style.frameColor
      drawRounded(8, 8, width - 16, height - 16, 18)
      ctx.fill()
      // notch circles
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(0, height / 2, 16, 0, Math.PI * 2)
      ctx.arc(width, height / 2, 16, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalCompositeOperation = 'source-over'
      ctx.fillStyle = '#ffffff'
      drawRounded(pad, pad, qrSize, qrSize, 12)
      ctx.fill()
      ctx.drawImage(qrCanvas, pad, pad, qrSize, qrSize)
      ctx.fillStyle = style.frameTextColor
      ctx.font = `700 ${Math.max(18, Math.round(bannerH * 0.36))}px ${fontFamily(style.frameFont)}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(text, width / 2, pad + qrSize + bannerH / 2, qrSize - 20)
      break
    }
    case 'phone': {
      const phoneX = pad
      const phoneY = pad * 0.5
      const phoneW = width - pad * 2
      const phoneH = height - pad
      ctx.fillStyle = '#111827'
      drawRounded(phoneX, phoneY, phoneW, phoneH, 36)
      ctx.fill()
      ctx.fillStyle = '#1f2937'
      drawRounded(phoneX + 10, phoneY + 10, phoneW - 20, phoneH - 20, 28)
      ctx.fill()
      // notch
      ctx.fillStyle = '#111827'
      drawRounded(width / 2 - 36, phoneY + 18, 72, 14, 8)
      ctx.fill()
      const qx = (width - qrSize * 0.82) / 2
      const qy = phoneY + 48
      ctx.fillStyle = '#ffffff'
      drawRounded(qx - 8, qy - 8, qrSize * 0.82 + 16, qrSize * 0.82 + 16, 16)
      ctx.fill()
      ctx.drawImage(qrCanvas, qx, qy, qrSize * 0.82, qrSize * 0.82)
      ctx.fillStyle = '#f9fafb'
      ctx.font = `600 ${Math.max(14, Math.round(bannerH * 0.28))}px ${fontFamily(style.frameFont)}`
      ctx.textAlign = 'center'
      ctx.fillText(text, width / 2, phoneY + phoneH - 36, phoneW - 40)
      break
    }
    case 'arrow': {
      ctx.drawImage(qrCanvas, pad, pad + 36, qrSize, qrSize)
      // arrow
      ctx.fillStyle = style.frameColor
      ctx.beginPath()
      ctx.moveTo(width / 2, 8)
      ctx.lineTo(width / 2 + 22, 36)
      ctx.lineTo(width / 2 + 8, 36)
      ctx.lineTo(width / 2 + 8, 58)
      ctx.lineTo(width / 2 - 8, 58)
      ctx.lineTo(width / 2 - 8, 36)
      ctx.lineTo(width / 2 - 22, 36)
      ctx.closePath()
      ctx.fill()
      drawLabel(pad, pad + qrSize + 44, qrSize, bannerH - 16)
      break
    }
    default:
      ctx.drawImage(qrCanvas, 0, 0)
  }

  return out
}

export async function canvasFromBlob(blob: Blob): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(blob)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image()
      el.onload = () => resolve(el)
      el.onerror = () => reject(new Error('Image QR invalide'))
      el.src = url
    })
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas indisponible')
    ctx.drawImage(img, 0, 0)
    return canvas
  } finally {
    URL.revokeObjectURL(url)
  }
}

export function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/png'): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) reject(new Error('Export cadre impossible'))
      else resolve(blob)
    }, type)
  })
}
