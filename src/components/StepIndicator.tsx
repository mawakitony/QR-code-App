import { motion } from 'framer-motion'

const STEPS = ['Type', 'Contenu', 'Design', 'Télécharger'] as const

interface StepIndicatorProps {
  current: number
}

export function StepIndicator({ current }: StepIndicatorProps) {
  const progress = ((current + 1) / STEPS.length) * 100

  return (
    <div className="space-y-3">
      <div className="flex justify-between gap-1">
        {STEPS.map((label, index) => {
          const active = index <= current
          return (
            <div key={label} className="flex flex-1 flex-col items-center gap-1">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                  active
                    ? 'bg-[var(--color-primary)] text-white'
                    : 'bg-[var(--color-surface-muted)] text-[var(--color-muted)]'
                }`}
              >
                {index + 1}
              </div>
              <span
                className={`text-[10px] font-semibold ${
                  active ? 'text-[var(--color-ink)]' : 'text-[var(--color-muted)]'
                }`}
              >
                {label}
              </span>
            </div>
          )
        })}
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-surface-muted)]">
        <motion.div
          className="h-full rounded-full bg-[var(--color-primary)]"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  )
}
