import { Dices, ImagePlus } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../components/Button'
import { TextInput } from '../../components/Input'
import { BUILT_IN_LOGO_OPTIONS } from './builtInLogos'
import { readabilityWarning } from './qrOptions'
import { applyTemplate, QR_TEMPLATES, randomHarmoniousStyle } from './templates'
import {
  FRAME_SUGGESTIONS,
  type CornerDotStyle,
  type CornerSquareStyle,
  type DotStyle,
  type FrameId,
  type QrStyleState,
} from './types'

type DesignTab = 'modeles' | 'couleurs' | 'formes' | 'logo' | 'cadre'

interface DesignStudioProps {
  style: QrStyleState
  onChange: (patch: Partial<QrStyleState> | ((prev: QrStyleState) => QrStyleState)) => void
  previewSlot: ReactNode | null
  data: string
}

const DOTS: Array<{ id: DotStyle; label: string }> = [
  { id: 'square', label: 'Carré' },
  { id: 'rounded', label: 'Arrondi' },
  { id: 'dots', label: 'Points' },
  { id: 'classy', label: 'Classy' },
  { id: 'classy-rounded', label: 'Classy+' },
  { id: 'extra-rounded', label: 'Extra' },
]

const CORNER_SQ: Array<{ id: CornerSquareStyle; label: string }> = [
  { id: 'square', label: 'Carré' },
  { id: 'extra-rounded', label: 'Arrondi' },
  { id: 'dot', label: 'Point' },
  { id: 'rounded', label: 'Doux' },
]

const CORNER_DOT: Array<{ id: CornerDotStyle; label: string }> = [
  { id: 'square', label: 'Carré' },
  { id: 'dot', label: 'Point' },
  { id: 'rounded', label: 'Rond' },
]

const FRAMES: Array<{ id: FrameId; label: string }> = [
  { id: 'none', label: 'Aucun' },
  { id: 'banner', label: 'Bandeau' },
  { id: 'bubble', label: 'Bulle' },
  { id: 'ticket', label: 'Ticket' },
  { id: 'phone', label: 'Téléphone' },
  { id: 'arrow', label: 'Flèche' },
]

function ShapeThumb({
  active,
  label,
  onClick,
  children,
}: {
  active: boolean
  label: string
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-16 flex-col items-center justify-center gap-1 rounded-[var(--radius-md)] border p-2 text-[10px] font-semibold ${
        active
          ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)] text-[var(--color-primary)]'
          : 'border-[var(--color-border)] bg-[var(--color-surface-elevated)]'
      }`}
    >
      <span className="text-[var(--color-ink)]">{children}</span>
      {label}
    </button>
  )
}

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
      const qr = new QRCodeStyling(buildQrOptions(data || 'QR', style, 72, 'svg'))
      ref.current.replaceChildren()
      qr.append(ref.current)
    })()
    return () => {
      cancelled = true
    }
  }, [style, data])
  return <div ref={ref} className="pointer-events-none scale-90" />
}

export function DesignStudio({ style, onChange, previewSlot, data }: DesignStudioProps) {
  const [tab, setTab] = useState<DesignTab>('modeles')
  const fileRef = useRef<HTMLInputElement>(null)
  const warning = readabilityWarning(style)

  const tabs: Array<{ id: DesignTab; label: string }> = [
    { id: 'modeles', label: 'Modèles' },
    { id: 'couleurs', label: 'Couleurs' },
    { id: 'formes', label: 'Formes' },
    { id: 'logo', label: 'Logo' },
    { id: 'cadre', label: 'Cadre' },
  ]

  return (
    <div className="space-y-4">
      {previewSlot ? (
        <div className="card-surface overflow-hidden p-4">
          <p className="mb-3 text-center text-sm font-medium text-[var(--color-muted)]">Aperçu</p>
          <div className="mx-auto flex justify-center">{previewSlot}</div>
          {warning ? (
            <p className="mt-3 rounded-[var(--radius-md)] border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
              {warning}
            </p>
          ) : null}
          <Button
            variant="secondary"
            fullWidth
            className="mt-3"
            onClick={() => onChange((prev) => randomHarmoniousStyle(prev))}
          >
            <Dices className="h-4 w-4" />
            Aléatoire
          </Button>
        </div>
      ) : (
        <div className="space-y-2">
          {warning ? (
            <p className="rounded-[var(--radius-md)] border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
              {warning}
            </p>
          ) : null}
          <Button
            variant="secondary"
            fullWidth
            onClick={() => onChange((prev) => randomHarmoniousStyle(prev))}
          >
            <Dices className="h-4 w-4" />
            Aléatoire
          </Button>
        </div>
      )}

      <div className="flex gap-1 overflow-x-auto rounded-[var(--radius-md)] bg-[var(--color-surface-muted)] p-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`touch-target shrink-0 rounded-[10px] px-3 py-2 text-xs font-semibold ${
              tab === item.id
                ? 'bg-[var(--color-surface-elevated)] text-[var(--color-primary)] shadow-[var(--shadow-sm)]'
                : 'text-[var(--color-muted)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'modeles' ? (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {QR_TEMPLATES.map((tpl) => {
            const active = style.templateId === tpl.id
            const previewStyle = { ...style, ...tpl.patch, templateId: tpl.id }
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onChange((prev) => applyTemplate(tpl.id, prev))}
                className={`w-28 shrink-0 rounded-[var(--radius-lg)] border p-2 text-left ${
                  active
                    ? 'border-[var(--color-primary)] ring-2 ring-[color-mix(in_oklab,var(--color-primary)_30%,transparent)]'
                    : 'border-[var(--color-border)]'
                }`}
              >
                <div className="flex h-24 items-center justify-center overflow-hidden rounded-xl bg-white">
                  <MiniQr style={previewStyle} data={data} />
                </div>
                <p className="mt-2 text-xs font-bold leading-tight">{tpl.name}</p>
                <p className="text-[10px] text-[var(--color-muted)]">{tpl.description}</p>
              </button>
            )
          })}
        </div>
      ) : null}

      {tab === 'couleurs' ? (
        <div className="card-surface space-y-3 p-4">
          <div className="flex gap-2">
            {(['solid', 'gradient'] as const).map((mode) => (
              <Button
                key={mode}
                variant={style.colorMode === mode ? 'primary' : 'secondary'}
                onClick={() => onChange({ colorMode: mode })}
              >
                {mode === 'solid' ? 'Unie' : 'Dégradé'}
              </Button>
            ))}
          </div>
          {style.colorMode === 'solid' ? (
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-medium">
                Points
                <input
                  type="color"
                  value={style.foreground}
                  onChange={(e) => onChange({ foreground: e.target.value })}
                  className="mt-1 h-12 w-full cursor-pointer rounded-xl border border-[var(--color-border)]"
                />
              </label>
              <label className="text-sm font-medium">
                Fond
                <input
                  type="color"
                  value={style.background === 'transparent' ? '#ffffff' : style.background}
                  onChange={(e) => onChange({ background: e.target.value, transparentBg: false })}
                  className="mt-1 h-12 w-full cursor-pointer rounded-xl border border-[var(--color-border)]"
                  disabled={style.transparentBg}
                />
              </label>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-medium">
                  Début
                  <input
                    type="color"
                    value={style.gradient.colorStops[0]?.color ?? '#5B5BF0'}
                    onChange={(e) =>
                      onChange({
                        gradient: {
                          ...style.gradient,
                          colorStops: [
                            { offset: 0, color: e.target.value },
                            style.gradient.colorStops[1] ?? { offset: 1, color: '#FF6B6B' },
                          ],
                        },
                      })
                    }
                    className="mt-1 h-12 w-full cursor-pointer rounded-xl border border-[var(--color-border)]"
                  />
                </label>
                <label className="text-sm font-medium">
                  Fin
                  <input
                    type="color"
                    value={style.gradient.colorStops[1]?.color ?? '#FF6B6B'}
                    onChange={(e) =>
                      onChange({
                        gradient: {
                          ...style.gradient,
                          colorStops: [
                            style.gradient.colorStops[0] ?? { offset: 0, color: '#5B5BF0' },
                            { offset: 1, color: e.target.value },
                          ],
                        },
                      })
                    }
                    className="mt-1 h-12 w-full cursor-pointer rounded-xl border border-[var(--color-border)]"
                  />
                </label>
              </div>
              <div className="flex gap-2">
                {(['linear', 'radial'] as const).map((type) => (
                  <Button
                    key={type}
                    variant={style.gradient.type === type ? 'primary' : 'secondary'}
                    onClick={() => onChange({ gradient: { ...style.gradient, type } })}
                  >
                    {type === 'linear' ? 'Linéaire' : 'Radial'}
                  </Button>
                ))}
              </div>
              {style.gradient.type === 'linear' ? (
                <label className="block text-sm font-medium">
                  Angle ({Math.round((style.gradient.rotation * 180) / Math.PI)}°)
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={Math.round((style.gradient.rotation * 180) / Math.PI)}
                    onChange={(e) =>
                      onChange({
                        gradient: {
                          ...style.gradient,
                          rotation: (Number(e.target.value) * Math.PI) / 180,
                        },
                      })
                    }
                    className="mt-2 w-full accent-[var(--color-primary)]"
                  />
                </label>
              ) : null}
            </div>
          )}
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[var(--color-primary)]"
              checked={style.transparentBg}
              onChange={(e) => onChange({ transparentBg: e.target.checked })}
            />
            Fond transparent
          </label>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[var(--color-primary)]"
              checked={style.eyeColorEnabled}
              onChange={(e) => onChange({ eyeColorEnabled: e.target.checked })}
            />
            Couleur des yeux séparée
          </label>
          {style.eyeColorEnabled ? (
            <label className="text-sm font-medium">
              Yeux
              <input
                type="color"
                value={style.eyeColor}
                onChange={(e) => onChange({ eyeColor: e.target.value })}
                className="mt-1 h-12 w-full cursor-pointer rounded-xl border border-[var(--color-border)]"
              />
            </label>
          ) : null}
        </div>
      ) : null}

      {tab === 'formes' ? (
        <div className="card-surface space-y-4 p-4">
          <div>
            <p className="mb-2 text-sm font-semibold">Points</p>
            <div className="grid grid-cols-3 gap-2">
              {DOTS.map((item) => (
                <ShapeThumb
                  key={item.id}
                  active={style.dots === item.id}
                  label={item.label}
                  onClick={() => onChange({ dots: item.id })}
                >
                  <span className="grid grid-cols-3 gap-0.5">
                    {Array.from({ length: 9 }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-2 w-2 bg-[var(--color-ink)] ${
                          item.id.includes('round') || item.id === 'dots' ? 'rounded-full' : 'rounded-[2px]'
                        }`}
                      />
                    ))}
                  </span>
                </ShapeThumb>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Contour des yeux</p>
            <div className="grid grid-cols-4 gap-2">
              {CORNER_SQ.map((item) => (
                <ShapeThumb
                  key={item.id}
                  active={style.cornersSquare === item.id}
                  label={item.label}
                  onClick={() => onChange({ cornersSquare: item.id })}
                >
                  <span
                    className={`h-6 w-6 border-2 border-[var(--color-ink)] ${
                      item.id === 'dot' || item.id.includes('round') ? 'rounded-full' : 'rounded-sm'
                    }`}
                  />
                </ShapeThumb>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Centre des yeux</p>
            <div className="grid grid-cols-3 gap-2">
              {CORNER_DOT.map((item) => (
                <ShapeThumb
                  key={item.id}
                  active={style.cornersDot === item.id}
                  label={item.label}
                  onClick={() => onChange({ cornersDot: item.id })}
                >
                  <span
                    className={`h-3 w-3 bg-[var(--color-ink)] ${
                      item.id === 'dot' || item.id === 'rounded' ? 'rounded-full' : 'rounded-[2px]'
                    }`}
                  />
                </ShapeThumb>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {tab === 'logo' ? (
        <div className="card-surface space-y-3 p-4">
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {BUILT_IN_LOGO_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  if (opt.id === 'custom') fileRef.current?.click()
                  else onChange({ logoId: opt.id })
                }}
                className={`rounded-[var(--radius-md)] border px-2 py-3 text-xs font-semibold ${
                  style.logoId === opt.id
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                    : 'border-[var(--color-border)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const reader = new FileReader()
              reader.onload = () => {
                if (typeof reader.result === 'string') {
                  onChange({ logoId: 'custom', logoDataUrl: reader.result })
                }
              }
              reader.readAsDataURL(file)
              e.target.value = ''
            }}
          />
          <Button variant="secondary" fullWidth onClick={() => fileRef.current?.click()}>
            <ImagePlus className="h-4 w-4" />
            Importer une image
          </Button>
          <label className="block text-sm font-medium">
            Taille du logo ({Math.round(style.logoSize * 100)}%)
            <input
              type="range"
              min={15}
              max={42}
              value={Math.round(style.logoSize * 100)}
              onChange={(e) => onChange({ logoSize: Number(e.target.value) / 100 })}
              className="mt-2 w-full accent-[var(--color-primary)]"
            />
          </label>
          <label className="block text-sm font-medium">
            Marge blanche ({style.logoMargin}px)
            <input
              type="range"
              min={0}
              max={16}
              value={style.logoMargin}
              onChange={(e) => onChange({ logoMargin: Number(e.target.value) })}
              className="mt-2 w-full accent-[var(--color-primary)]"
            />
          </label>
        </div>
      ) : null}

      {tab === 'cadre' ? (
        <div className="card-surface space-y-3 p-4">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {FRAMES.map((frame) => (
              <button
                key={frame.id}
                type="button"
                onClick={() => onChange({ frame: frame.id })}
                className={`rounded-[var(--radius-md)] border px-3 py-3 text-sm font-semibold ${
                  style.frame === frame.id
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary-soft)]'
                    : 'border-[var(--color-border)]'
                }`}
              >
                {frame.label}
              </button>
            ))}
          </div>
          {style.frame !== 'none' ? (
            <>
              <TextInput
                id="frame-text"
                label="Texte du bandeau"
                value={style.frameText}
                onChange={(e) => onChange({ frameText: e.target.value })}
              />
              <div className="flex flex-wrap gap-2">
                {FRAME_SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    className="rounded-full border border-[var(--color-border)] px-3 py-1.5 text-xs font-medium"
                    onClick={() => onChange({ frameText: suggestion })}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-sm font-medium">
                  Couleur cadre
                  <input
                    type="color"
                    value={style.frameColor}
                    onChange={(e) => onChange({ frameColor: e.target.value })}
                    className="mt-1 h-12 w-full cursor-pointer rounded-xl border border-[var(--color-border)]"
                  />
                </label>
                <label className="text-sm font-medium">
                  Couleur texte
                  <input
                    type="color"
                    value={style.frameTextColor}
                    onChange={(e) => onChange({ frameTextColor: e.target.value })}
                    className="mt-1 h-12 w-full cursor-pointer rounded-xl border border-[var(--color-border)]"
                  />
                </label>
              </div>
              <div className="flex gap-2">
                <Button
                  variant={style.frameFont === 'display' ? 'primary' : 'secondary'}
                  onClick={() => onChange({ frameFont: 'display' })}
                >
                  Plus Jakarta
                </Button>
                <Button
                  variant={style.frameFont === 'sans' ? 'primary' : 'secondary'}
                  onClick={() => onChange({ frameFont: 'sans' })}
                >
                  Inter
                </Button>
              </div>
            </>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
