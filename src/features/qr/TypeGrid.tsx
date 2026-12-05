import { motion } from 'framer-motion'
import { Check } from 'lucide-react'
import { QR_TYPES } from './typeMeta'
import type { QrTypeId } from './types'

interface TypeGridProps {
  selected: QrTypeId | null
  onSelect: (type: QrTypeId) => void
}

export function TypeGrid({ selected, onSelect }: TypeGridProps) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Choisir un type</h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Sélectionnez le contenu à encoder dans votre QR.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {QR_TYPES.map(({ id, title, subtitle, icon: Icon, color }) => {
          const isSelected = selected === id
          return (
            <motion.button
              key={id}
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => onSelect(id)}
              className={`relative flex min-h-[7.5rem] flex-col items-start gap-2 rounded-[var(--radius-xl)] border bg-[var(--color-surface-elevated)] p-3.5 text-left shadow-[var(--shadow-sm)] transition ${
                isSelected
                  ? 'border-[var(--color-primary)] ring-2 ring-[color-mix(in_oklab,var(--color-primary)_35%,transparent)]'
                  : 'border-[var(--color-border)] hover:border-[var(--color-primary)]'
              }`}
            >
              {isSelected ? (
                <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-[var(--color-primary)] text-white">
                  <Check className="h-3.5 w-3.5" />
                </span>
              ) : null}
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-white"
                style={{ background: color }}
              >
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="text-sm font-semibold leading-tight">{title}</span>
              <span className="text-xs leading-snug text-[var(--color-muted)]">{subtitle}</span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
