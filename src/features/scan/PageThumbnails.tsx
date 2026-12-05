import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { ScanPage } from './types'

interface PageThumbnailsProps {
  pages: ScanPage[]
  activeId: string | null
  onSelect: (id: string) => void
  onReorder: (from: number, to: number) => void
}

export function PageThumbnails({ pages, activeId, onSelect, onReorder }: PageThumbnailsProps) {
  if (pages.length === 0) return null

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold">Pages</h3>
        <p className="text-xs text-[var(--color-muted)]">
          {pages.length} page{pages.length > 1 ? 's' : ''}
        </p>
      </div>
      <p className="text-xs text-[var(--color-muted)]">
        Touchez une miniature pour l’éditer. Utilisez les flèches pour réorganiser.
      </p>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {pages.map((page, index) => {
          const active = page.id === activeId
          return (
            <div key={page.id} className="flex shrink-0 flex-col items-center gap-1">
              <button
                type="button"
                onClick={() => onSelect(page.id)}
                className={`relative overflow-hidden rounded-xl border-2 ${
                  active ? 'border-[var(--color-brand)]' : 'border-[var(--color-border)]'
                }`}
                aria-label={`Page ${index + 1}`}
                aria-current={active ? 'true' : undefined}
              >
                <img
                  src={page.thumbnailUrl}
                  alt=""
                  className="h-20 w-16 object-cover"
                  draggable={false}
                />
                <span className="absolute bottom-1 left-1 rounded bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {index + 1}
                </span>
              </button>
              <div className="flex gap-1">
                <button
                  type="button"
                  className="touch-target inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] disabled:opacity-30"
                  aria-label={`Déplacer la page ${index + 1} vers la gauche`}
                  disabled={index === 0}
                  onClick={() => onReorder(index, index - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  className="touch-target inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] disabled:opacity-30"
                  aria-label={`Déplacer la page ${index + 1} vers la droite`}
                  disabled={index === pages.length - 1}
                  onClick={() => onReorder(index, index + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
