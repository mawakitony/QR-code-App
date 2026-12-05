import type { Options } from 'qr-code-styling'
import { resolveLogoDataUrl } from './builtInLogos'
import type { QrStyleState } from './types'

export function buildQrOptions(
  data: string,
  style: QrStyleState,
  size: number,
  type: 'canvas' | 'svg' = 'svg',
): Partial<Options> {
  const logo = resolveLogoDataUrl(style)
  const eyeColor = style.eyeColorEnabled ? style.eyeColor : style.foreground
  const bgColor = style.transparentBg ? 'transparent' : style.background

  const dotsOptions: Options['dotsOptions'] =
    style.colorMode === 'gradient'
      ? {
          type: style.dots,
          gradient: {
            type: style.gradient.type,
            rotation: style.gradient.rotation,
            colorStops: style.gradient.colorStops,
          },
        }
      : {
          type: style.dots,
          color: style.foreground,
        }

  const options: Partial<Options> = {
    width: size,
    height: size,
    type,
    data: data.trim() ? data : 'QR Mawaki',
    margin: 10,
    qrOptions: {
      errorCorrectionLevel: logo ? 'H' : 'M',
    },
    // Explicitly clear any previous center image / reserved hole
    image: logo ?? '',
    imageOptions: logo
      ? {
          crossOrigin: 'anonymous',
          margin: style.logoMargin,
          imageSize: style.logoSize,
          hideBackgroundDots: true,
        }
      : {
          crossOrigin: 'anonymous',
          margin: 0,
          imageSize: 0,
          hideBackgroundDots: false,
        },
    dotsOptions,
    backgroundOptions: {
      color: bgColor,
    },
    cornersSquareOptions: {
      type: style.cornersSquare === 'rounded' ? 'extra-rounded' : style.cornersSquare,
      color: eyeColor,
    },
    cornersDotOptions: {
      type: style.cornersDot === 'rounded' ? 'dot' : style.cornersDot,
      color: eyeColor,
    },
  }

  return options
}

/** Relative luminance contrast ratio (simplified WCAG) */
export function contrastRatio(fg: string, bg: string): number {
  const L = (hex: string) => {
    const c = hex.replace('#', '')
    const full =
      c.length === 3
        ? c
            .split('')
            .map((ch) => ch + ch)
            .join('')
        : c
    const r = parseInt(full.slice(0, 2), 16) / 255
    const g = parseInt(full.slice(2, 4), 16) / 255
    const b = parseInt(full.slice(4, 6), 16) / 255
    const lin = (v: number) =>
      v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  }
  try {
    const a = L(fg)
    const b = L(bg === 'transparent' ? '#ffffff' : bg)
    const lighter = Math.max(a, b)
    const darker = Math.min(a, b)
    return (lighter + 0.05) / (darker + 0.05)
  } catch {
    return 21
  }
}

export function readabilityWarning(style: QrStyleState): string | null {
  if (style.transparentBg) return null
  const fg =
    style.colorMode === 'gradient'
      ? style.gradient.colorStops[0]?.color ?? style.foreground
      : style.foreground
  const ratio = contrastRatio(fg, style.background)
  if (ratio < 2.2) {
    return 'Ce QR risque d’être difficile à scanner (contraste trop faible).'
  }
  if (style.logoSize > 0.38 && resolveLogoDataUrl(style)) {
    return 'Ce QR risque d’être difficile à scanner (logo trop grand).'
  }
  return null
}
