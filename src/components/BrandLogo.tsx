import logoPng from '../assets/logo.png'
import logoSvg from '../assets/logo.svg'

interface BrandLogoProps {
  className?: string
  alt?: string
  decorative?: boolean
  /** Préférer le SVG net pour l’UI ; PNG pour les QR / exports */
  variant?: 'svg' | 'png'
}

export function BrandLogo({
  className = 'h-10 w-10',
  alt = 'QR Mawaki',
  decorative = false,
  variant = 'svg',
}: BrandLogoProps) {
  return (
    <img
      src={variant === 'png' ? logoPng : logoSvg}
      alt={decorative ? '' : alt}
      aria-hidden={decorative || undefined}
      className={`rounded-[22%] object-contain ${className}`}
      draggable={false}
    />
  )
}

export { logoPng as brandLogoSrc, logoSvg as brandLogoSvgSrc }
