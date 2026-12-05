import { Lightbulb, X } from 'lucide-react'
import { useState } from 'react'
import { hasSeenTip, markTipSeen } from '../lib/tips'

interface TipBubbleProps {
  id: string
  children: string
}

export function TipBubble({ id, children }: TipBubbleProps) {
  const [visible, setVisible] = useState(() => !hasSeenTip(id))

  if (!visible) return null

  return (
    <div
      className="flex items-start gap-2 rounded-xl border border-[var(--color-primary)]/25 bg-[var(--color-primary-soft)] px-3 py-2.5 text-sm text-[var(--color-ink)]"
      role="note"
    >
      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden />
      <p className="min-w-0 flex-1 leading-snug">{children}</p>
      <button
        type="button"
        className="touch-target -mr-1 -mt-1 rounded-lg p-1 text-[var(--color-muted)]"
        aria-label="Fermer l’astuce"
        onClick={() => {
          markTipSeen(id)
          setVisible(false)
        }}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
