import { RotateCw, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Button } from '../../components/Button'
import type { Point, Quad, ScanFilter, ScanPage } from './types'

type HandleKey = keyof Quad

interface PageEditorProps {
  page: ScanPage
  onChange: (patch: Partial<ScanPage>) => void
  onDelete: () => void
}

const FILTERS: Array<{ id: ScanFilter; label: string }> = [
  { id: 'original', label: 'Original' },
  { id: 'grayscale', label: 'Gris' },
  { id: 'document', label: 'Document' },
  { id: 'enhanced', label: 'Amélioré' },
]

export function PageEditor({ page, onChange, onDelete }: PageEditorProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [drag, setDrag] = useState<HandleKey | null>(null)
  const [view, setView] = useState({ scale: 1, offsetX: 0, offsetY: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.onload = () => {
      const maxW = Math.min(window.innerWidth - 32, 640)
      const maxH = Math.min(280, Math.round(window.innerHeight * 0.36))
      const scale = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight, 1)
      const width = Math.round(img.naturalWidth * scale)
      const height = Math.round(img.naturalHeight * scale)
      canvas.width = width
      canvas.height = height
      setView({ scale, offsetX: 0, offsetY: 0 })

      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)

      // dim outside quad
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)'
      ctx.fillRect(0, 0, width, height)
      ctx.save()
      ctx.beginPath()
      const q = page.quad
      ctx.moveTo(q.tl.x * scale, q.tl.y * scale)
      ctx.lineTo(q.tr.x * scale, q.tr.y * scale)
      ctx.lineTo(q.br.x * scale, q.br.y * scale)
      ctx.lineTo(q.bl.x * scale, q.bl.y * scale)
      ctx.closePath()
      ctx.clip()
      ctx.drawImage(img, 0, 0, width, height)
      ctx.restore()

      ctx.strokeStyle = '#2dd4bf'
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(q.tl.x * scale, q.tl.y * scale)
      ctx.lineTo(q.tr.x * scale, q.tr.y * scale)
      ctx.lineTo(q.br.x * scale, q.br.y * scale)
      ctx.lineTo(q.bl.x * scale, q.bl.y * scale)
      ctx.closePath()
      ctx.stroke()

      const handles: Point[] = [q.tl, q.tr, q.br, q.bl]
      for (const point of handles) {
        ctx.beginPath()
        ctx.fillStyle = '#ffffff'
        ctx.strokeStyle = '#0d9488'
        ctx.lineWidth = 2
        ctx.arc(point.x * scale, point.y * scale, 10, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }
    }
    img.src = page.sourceUrl
  }, [page.sourceUrl, page.quad])

  const hitTest = (x: number, y: number): HandleKey | null => {
    const entries = Object.entries(page.quad) as Array<[HandleKey, Point]>
    for (const [key, point] of entries) {
      const dx = point.x * view.scale - x
      const dy = point.y * view.scale - y
      if (Math.hypot(dx, dy) <= 18) return key
    }
    return null
  }

  const toLocal = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    return { x: event.clientX - rect.left, y: event.clientY - rect.top }
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const local = toLocal(event)
    const handle = hitTest(local.x, local.y)
    if (!handle) return
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag(handle)
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drag) return
    const local = toLocal(event)
    const x = Math.max(0, Math.min(page.width, local.x / view.scale))
    const y = Math.max(0, Math.min(page.height, local.y / view.scale))
    onChange({
      quad: {
        ...page.quad,
        [drag]: { x, y },
      },
    })
  }

  const onPointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!drag) return
    event.currentTarget.releasePointerCapture(event.pointerId)
    setDrag(null)
  }

  const rotate = () => {
    const next = ((page.rotation + 90) % 360) as ScanPage['rotation']
    onChange({ rotation: next })
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-[var(--color-muted)]">Ajustez les coins si besoin</p>
        <div className="flex gap-1">
          <button
            type="button"
            className="touch-target inline-flex items-center justify-center rounded-xl p-2"
            aria-label="Tourner la page"
            onClick={rotate}
          >
            <RotateCw className="h-5 w-5" />
          </button>
          <button
            type="button"
            className="touch-target inline-flex items-center justify-center rounded-xl p-2 text-[var(--color-danger)]"
            aria-label="Supprimer la page"
            onClick={onDelete}
          >
            <Trash2 className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-slate-950/5 dark:bg-black/30">
        <canvas
          ref={canvasRef}
          className="mx-auto block max-w-full touch-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        />
      </div>

      <details className="rounded-xl border border-[var(--color-border)]">
        <summary className="min-h-12 cursor-pointer list-none px-3 py-3 text-base font-semibold">
          Plus d’options ▾
        </summary>
        <div className="grid grid-cols-2 gap-2 border-t border-[var(--color-border)] p-3">
          {FILTERS.map((filter) => (
            <Button
              key={filter.id}
              variant={page.filter === filter.id ? 'primary' : 'secondary'}
              onClick={() => onChange({ filter: filter.id })}
            >
              {filter.label}
            </Button>
          ))}
        </div>
      </details>
    </div>
  )
}
