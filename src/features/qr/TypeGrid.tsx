import { LayoutGrid } from 'lucide-react'
import { useState } from 'react'
import { haptic } from '../../lib/haptics'
import type { QrTypeId } from './types'
import { QR_TYPES } from './typeMeta'

const PRIMARY: QrTypeId[] = ['website', 'whatsapp', 'wifi', 'vcard', 'text', 'pdf']

interface TypeGridProps {
  selected: QrTypeId | null
  onSelect: (id: QrTypeId) => void
}

export function TypeGrid({ selected, onSelect }: TypeGridProps) {
  const [showMore, setShowMore] = useState(false)
  const primary = QR_TYPES.filter((t) => PRIMARY.includes(t.id))
  const others = QR_TYPES.filter((t) => !PRIMARY.includes(t.id))
  const list = showMore ? [...primary, ...others] : primary

  return (
    <div className="space-y-3">
      <div>
        <h2 className="font-display text-2xl font-extrabold tracking-tight">Choisir un type</h2>
        <p className="mt-1 text-base text-[var(--color-muted)]">
          Touchez une case pour commencer.
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {list.map(({ id, title, icon: Icon, color }) => {
          const active = selected === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                haptic()
                onSelect(id)
              }}
              aria-pressed={active}
              className={`flex min-h-[5.5rem] flex-col items-start gap-2 rounded-2xl border-2 p-3 text-left transition active:scale-[0.98] ${
                active
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)]'
              }`}
            >
              <span
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-white"
                style={{ background: color }}
                aria-hidden
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-base font-semibold leading-tight">{title}</span>
            </button>
          )
        })}
        {!showMore ? (
          <button
            type="button"
            onClick={() => {
              haptic()
              setShowMore(true)
            }}
            className="flex min-h-[5.5rem] flex-col items-start gap-2 rounded-2xl border-2 border-dashed border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-left"
            aria-label="Plus de types"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-surface-muted)] text-[var(--color-ink)]">
              <LayoutGrid className="h-5 w-5" aria-hidden />
            </span>
            <span className="text-base font-semibold leading-tight">Plus de types</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}
