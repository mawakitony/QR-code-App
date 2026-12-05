import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { prefersReducedMotion } from '../lib/motion'
import { BrandLogo } from './BrandLogo'

interface SplashProps {
  onDone: () => void
}

export function Splash({ onDone }: SplashProps) {
  const reduced = prefersReducedMotion()

  useEffect(() => {
    const t = window.setTimeout(onDone, reduced ? 200 : 900)
    return () => window.clearTimeout(t)
  }, [onDone, reduced])

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--color-surface)]">
      <motion.div
        initial={reduced ? false : { scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="flex flex-col items-center gap-4"
      >
        <BrandLogo className="h-24 w-24 shadow-[var(--shadow-lg)]" />
        <div className="text-center">
          <p className="font-display text-2xl font-extrabold tracking-tight text-[var(--color-ink)]">
            QR Mawaki
          </p>
          <p className="mt-1 text-sm text-[var(--color-muted)]">100 % sur votre appareil</p>
        </div>
      </motion.div>
    </div>
  )
}
