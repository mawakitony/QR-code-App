import { useEffect, useRef } from 'react'
import { haptic } from '../../lib/haptics'
import { applyTemplate, QR_TEMPLATES } from './templates'
import type { QrStyleState } from './types'

const STRIP_IDS = ['classique', 'minimal', 'pro-bleu', 'sunset', 'ocean', 'corporate']

function MiniQr({ style, data }: { style: QrStyleState; data: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let cancelled = false
    void (async () => {
      const { default: QRCodeStylingImport } = await import('qr-code-styling')
      const QRCodeStyling =
        typeof QRCodeStylingImport === 'function'
          ? QRCodeStylingImport
          : (QRCodeStylingImport as { default: typeof QRCodeStylingImport }).default
      if (cancelled || !ref.current || typeof QRCodeStyling !== 'function') return
      const { buildQrOptions } = await import('./qrOptions')
      const qr = new QRCodeStyling(buildQrOptions(data || 'QR', style, 64, 'svg'))
      ref.current.replaceChildren()
      qr.append(ref.current)
    })()
    return () => {
      cancelled = true
    }
  }, [style, data])
  return <div ref={ref} className="pointer-events-none scale-90" />
}

interface TemplateStripProps {
  style: QrStyleState
  data: string
  onChange: (patch: Partial<QrStyleState> | ((prev: QrStyleState) => QrStyleState)) => void
}

export function TemplateStrip({ style, data, onChange }: TemplateStripProps) {
  const templates = QR_TEMPLATES.filter((t) => STRIP_IDS.includes(t.id)).slice(0, 6)

  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold text-[var(--color-muted)]">Modèle</p>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {templates.map((tpl) => {
          const active = style.templateId === tpl.id
          const previewStyle = { ...style, ...tpl.patch, templateId: tpl.id }
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => {
                haptic()
                onChange((prev) => applyTemplate(tpl.id, prev))
              }}
              aria-pressed={active}
              aria-label={`Modèle ${tpl.name}`}
              className={`w-[4.75rem] shrink-0 rounded-xl border p-1.5 text-center ${
                active
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                  : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)]'
              }`}
            >
              <div className="flex h-14 items-center justify-center overflow-hidden rounded-lg bg-white">
                <MiniQr style={previewStyle} data={data || 'QR'} />
              </div>
              <span className="mt-1 block truncate text-[11px] font-semibold">{tpl.name}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
