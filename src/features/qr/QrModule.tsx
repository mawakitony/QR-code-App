import {
  ArrowLeft,
  Check,
  ChevronDown,
  Download,
  RefreshCw,
  Share2,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ActionBar, PrimaryAction } from '../../components/ActionBar'
import { BottomSheet } from '../../components/BottomSheet'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { TipBubble } from '../../components/TipBubble'
import { useToast } from '../../components/Toast'
import { downloadBlob } from '../../lib/download'
import { haptic } from '../../lib/haptics'
import { canShareFiles, shareFile } from '../../lib/share'
import { DesignStudio } from './DesignStudio'
import { encodeQrPayload, validateQrForm } from './encoders'
import { QrTypeForm } from './forms/QrForms'
import { createQrPdf } from './qrPdf'
import { styleFromType } from './templates'
import { TemplateStrip } from './TemplateStrip'
import { typeTitle } from './typeMeta'
import { TypeGrid } from './TypeGrid'
import {
  defaultFormState,
  defaultStyleState,
  type QrFormState,
  type QrStyleState,
  type QrTypeId,
} from './types'
import { exportQrBlob, useQrCode } from './useQrCode'

type WizardStep = 'type' | 'edit'

interface QrModuleProps {
  /** Monotonic request from App; survives Strict Mode remounts */
  request?: { id: number; type: QrTypeId | null } | null
  onBusyChange?: (busy: boolean) => void
}

export function QrModule({ request = null, onBusyChange }: QrModuleProps) {
  const { toast } = useToast()
  const [step, setStep] = useState<WizardStep>('type')
  const [type, setType] = useState<QrTypeId | null>(null)
  const [form, setForm] = useState<QrFormState>(defaultFormState)
  const [style, setStyle] = useState<QrStyleState>(() => defaultStyleState())
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [formatMenu, setFormatMenu] = useState(false)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [confirmLeave, setConfirmLeave] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)
  const lastRequestId = useRef(0)

  useLayoutEffect(() => {
    if (!request || request.id === lastRequestId.current) return
    lastRequestId.current = request.id
    if (request.type === null) {
      setStep('type')
      setType(null)
      setForm(defaultFormState())
      setStyle(defaultStyleState())
      setFieldError(null)
      setDownloaded(false)
      setCustomizeOpen(false)
      setFormatMenu(false)
    } else {
      setType(request.type)
      setForm(defaultFormState())
      setStyle(styleFromType(request.type))
      setStep('edit')
      setFieldError(null)
      setDownloaded(false)
      setCustomizeOpen(false)
      setFormatMenu(false)
    }
  }, [request])

  useEffect(() => {
    onBusyChange?.(step === 'edit' && Boolean(type))
  }, [step, type, onBusyChange])

  const payload = useMemo(
    () => (type ? encodeQrPayload(type, form) : ''),
    [type, form],
  )
  const validation = type ? validateQrForm(type, form) : 'Remplissez le champ ci-dessous.'
  const canDownload = !validation
  const previewReady = Boolean(payload.trim()) && !validation

  useQrCode(previewRef, previewReady ? payload : 'QR Mawaki', style, 140)

  useEffect(() => {
    if (!type || step !== 'edit') {
      setFieldError(null)
      return
    }
    const empty =
      !payload.trim() ||
      validation === 'Remplissez le champ ci-dessous.' ||
      validation?.startsWith('Indiquez') ||
      validation?.startsWith('Ajoutez')
    if (empty) {
      setFieldError(null)
      return
    }
    setFieldError(validation)
  }, [form, type, step, payload, validation])

  const patchStyle = (
    patch: Partial<QrStyleState> | ((prev: QrStyleState) => QrStyleState),
  ) => {
    setStyle((prev) => (typeof patch === 'function' ? patch(prev) : { ...prev, ...patch }))
  }

  const resetAll = () => {
    setStep('type')
    setType(null)
    setForm(defaultFormState())
    setStyle(defaultStyleState())
    setFieldError(null)
    setDownloaded(false)
    setCustomizeOpen(false)
    setFormatMenu(false)
  }

  const askLeaveEdit = () => {
    if (step === 'edit' && payload.trim()) {
      setConfirmLeave(true)
      return
    }
    if (step === 'edit') {
      setStep('type')
      setType(null)
      return
    }
  }

  const onSelectType = (next: QrTypeId) => {
    haptic()
    setType(next)
    setForm(defaultFormState())
    setStyle(styleFromType(next))
    setFieldError(null)
    setDownloaded(false)
    setStep('edit')
  }

  const withBusy = async (fn: () => Promise<void>, message: string) => {
    setBusy(true)
    try {
      await fn()
      setDownloaded(true)
      toast(message)
      haptic()
    } catch {
      toast('Une erreur est survenue. Réessayez.')
    } finally {
      setBusy(false)
    }
  }

  const downloadPng = () =>
    withBusy(async () => {
      downloadBlob(await exportQrBlob(payload, style, 'png'), 'qr-mawaki.png')
    }, 'QR téléchargé ✓')

  const downloadSvg = () =>
    withBusy(async () => {
      downloadBlob(await exportQrBlob(payload, style, 'svg'), 'qr-mawaki.svg')
    }, 'SVG téléchargé ✓')

  const downloadPdf = () =>
    withBusy(async () => {
      downloadBlob(await createQrPdf(payload, style), 'qr-mawaki.pdf')
    }, 'PDF téléchargé ✓')

  const sharePng = () =>
    withBusy(async () => {
      const blob = await exportQrBlob(payload, style, 'png')
      const file = new File([blob], 'qr-mawaki.png', { type: 'image/png' })
      await shareFile(file, 'Mon code QR', 'QR généré avec QR Mawaki')
    }, 'Partage lancé ✓')

  return (
    <div className={step === 'edit' ? 'screen-scroll' : 'screen-scroll-nav-only'}>
      <div className="space-y-4">
        {step === 'type' ? (
          <>
            <TipBubble id="qr-type">
              Choisissez ce que votre QR doit ouvrir — un site, le Wi-Fi, WhatsApp…
            </TipBubble>
            <TypeGrid selected={type} onSelect={onSelectType} />
          </>
        ) : null}

        {step === 'edit' && type ? (
          <>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={askLeaveEdit}
                className="touch-target inline-flex items-center gap-1.5 rounded-xl px-1 text-base font-medium text-[var(--color-muted)]"
                aria-label="Retour"
              >
                <ArrowLeft className="h-5 w-5" />
                Retour
              </button>
              <h2 className="font-display flex-1 text-xl font-extrabold">{typeTitle(type)}</h2>
              <button
                type="button"
                onClick={resetAll}
                className="touch-target inline-flex items-center gap-1 rounded-xl px-2 text-sm font-semibold text-[var(--color-primary)]"
                aria-label="Recommencer"
              >
                <RefreshCw className="h-4 w-4" />
                Nouveau
              </button>
            </div>

            <TipBubble id="qr-edit">
              L’aperçu se met à jour tout seul. Quand c’est bon, touchez Télécharger.
            </TipBubble>

            <div
              className={`relative mx-auto flex h-36 w-36 items-center justify-center rounded-2xl border border-[var(--color-border)] bg-white p-1.5 shadow-[var(--shadow-sm)] ${
                previewReady ? '' : 'opacity-45'
              }`}
            >
              <div ref={previewRef} className="flex h-full w-full items-center justify-center" />
              {!previewReady ? (
                <p className="pointer-events-none absolute inset-x-2 bottom-2 rounded-lg bg-black/55 px-1.5 py-1 text-center text-[10px] font-medium leading-tight text-white">
                  Remplissez le champ ci-dessous
                </p>
              ) : null}
            </div>

            <QrTypeForm
              type={type}
              form={form}
              onChange={(patch) => {
                setForm((prev) => ({ ...prev, ...patch }))
                setDownloaded(false)
              }}
              autoFocus
              fieldError={fieldError}
            />

            <TemplateStrip style={style} data={payload || 'QR Mawaki'} onChange={patchStyle} />

            <button
              type="button"
              className="flex min-h-12 w-full items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 text-base font-semibold"
              onClick={() => setCustomizeOpen(true)}
              aria-haspopup="dialog"
            >
              Personnaliser ▾
              <ChevronDown className="h-4 w-4 text-[var(--color-muted)]" aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      {step === 'edit' && type ? (
        <ActionBar>
          <div className="relative flex min-w-0 flex-[1.4] gap-1">
            <PrimaryAction
              disabled={!canDownload || busy}
              done={downloaded}
              onClick={() => {
                setFormatMenu(false)
                void downloadPng()
              }}
              aria-label="Télécharger le QR"
            >
              {downloaded ? <Check className="h-5 w-5" /> : <Download className="h-5 w-5" />}
              {downloaded ? 'Téléchargé' : 'Télécharger'}
            </PrimaryAction>
            <button
              type="button"
              disabled={!canDownload || busy}
              className="inline-flex h-14 w-12 shrink-0 items-center justify-center rounded-[var(--radius-md)] text-white disabled:opacity-45"
              style={{ backgroundColor: '#4A4AD4' }}
              aria-label="Autres formats"
              aria-expanded={formatMenu}
              onClick={() => setFormatMenu((v) => !v)}
            >
              <ChevronDown className="h-5 w-5" />
            </button>
            {formatMenu ? (
              <div className="absolute bottom-[calc(100%+0.4rem)] right-0 z-10 min-w-40 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] shadow-[var(--shadow-lg)]">
                <button
                  type="button"
                  className="block w-full px-3 py-3 text-left text-base font-medium hover:bg-[var(--color-surface-muted)]"
                  onClick={() => {
                    setFormatMenu(false)
                    void downloadPng()
                  }}
                >
                  PNG (image)
                </button>
                <button
                  type="button"
                  className="block w-full px-3 py-3 text-left text-base font-medium hover:bg-[var(--color-surface-muted)]"
                  onClick={() => {
                    setFormatMenu(false)
                    void downloadSvg()
                  }}
                >
                  SVG
                </button>
                <button
                  type="button"
                  className="block w-full px-3 py-3 text-left text-base font-medium hover:bg-[var(--color-surface-muted)]"
                  onClick={() => {
                    setFormatMenu(false)
                    void downloadPdf()
                  }}
                >
                  PDF
                </button>
              </div>
            ) : null}
          </div>
          {canShareFiles() ? (
            <button
              type="button"
              disabled={!canDownload || busy}
              onClick={() => void sharePng()}
              className="inline-flex h-14 min-w-[6.5rem] items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-base font-semibold disabled:opacity-45"
              aria-label="Partager le QR"
            >
              <Share2 className="h-4 w-4" />
              Partager
            </button>
          ) : null}
        </ActionBar>
      ) : null}

      <BottomSheet
        open={customizeOpen}
        title="Personnaliser"
        onClose={() => setCustomizeOpen(false)}
      >
        <DesignStudio
          style={style}
          onChange={patchStyle}
          data={payload || 'QR Mawaki'}
          previewSlot={null}
        />
      </BottomSheet>

      <ConfirmDialog
        open={confirmLeave}
        title="Abandonner ce QR ?"
        message="Vos saisies de cette étape seront perdues si vous revenez en arrière."
        confirmLabel="Abandonner"
        cancelLabel="Rester ici"
        onCancel={() => setConfirmLeave(false)}
        onConfirm={() => {
          setConfirmLeave(false)
          setStep('type')
          setType(null)
          setForm(defaultFormState())
          setFieldError(null)
        }}
      />
    </div>
  )
}

/** Exposed for App Android-back integration */
export type QrModuleHandle = {
  isEditing: boolean
  requestBack: () => boolean
}
