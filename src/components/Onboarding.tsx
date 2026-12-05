import { AnimatePresence, motion } from 'framer-motion'
import { ScanLine, ShieldCheck, type LucideIcon } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { BrandLogo } from './BrandLogo'
import { Button } from './Button'

interface OnboardingProps {
  onFinish: () => void
}

const SLIDES: Array<{
  title: string
  text: string
  icon?: LucideIcon
  visual?: ReactNode
}> = [
  {
    title: 'Créez des QR élégants',
    text: 'Choisissez un type, personnalisez couleurs, logo et cadres, puis téléchargez.',
    visual: <BrandLogo className="h-24 w-24" />,
  },
  {
    icon: ScanLine,
    title: 'Scannez en PDF',
    text: 'Photographiez vos documents, recadrez, filtrez et exportez un PDF léger.',
  },
  {
    icon: ShieldCheck,
    title: 'Tout reste chez vous',
    text: 'Aucun compte, aucun serveur : rien n’est enregistré ni envoyé.',
  },
]

export function Onboarding({ onFinish }: OnboardingProps) {
  const [index, setIndex] = useState(0)
  const slide = SLIDES[index]
  const Icon = slide.icon

  return (
    <div className="fixed inset-0 z-[90] flex flex-col bg-[var(--color-surface)] px-6 pb-10 pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="flex justify-end">
        <button
          type="button"
          className="touch-target text-sm font-semibold text-[var(--color-muted)]"
          onClick={onFinish}
        >
          Passer
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={index}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            className="max-w-sm text-center"
          >
            <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-[var(--radius-xl)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
              {slide.visual ?? (Icon ? <Icon className="h-12 w-12" /> : null)}
            </div>
            <h2 className="font-display text-2xl font-extrabold">{slide.title}</h2>
            <p className="mt-3 text-[var(--color-muted)]">{slide.text}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mx-auto flex w-full max-w-sm flex-col gap-4">
        <div className="flex justify-center gap-2">
          {SLIDES.map((_, i) => (
            <span
              key={i}
              className={`h-2 rounded-full transition-all ${
                i === index ? 'w-6 bg-[var(--color-primary)]' : 'w-2 bg-[var(--color-border)]'
              }`}
            />
          ))}
        </div>
        <Button
          fullWidth
          onClick={() => {
            if (index < SLIDES.length - 1) setIndex((v) => v + 1)
            else onFinish()
          }}
        >
          {index < SLIDES.length - 1 ? 'Continuer' : 'Commencer'}
        </Button>
      </div>
    </div>
  )
}
