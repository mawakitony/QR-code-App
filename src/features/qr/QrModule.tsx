import confetti from 'canvas-confetti'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Check,
  Download,
  FileImage,
  FileType2,
  RefreshCw,
  Share2,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { Select } from '../../components/Input'
import { StepIndicator } from '../../components/StepIndicator'
import { useToast } from '../../components/Toast'
import { downloadBlob } from '../../lib/download'
import { haptic } from '../../lib/haptics'
import { fadeSlide, prefersReducedMotion } from '../../lib/motion'
import { canShareFiles, shareFile } from '../../lib/share'
import { DesignStudio } from './DesignStudio'
import { encodeQrPayload, isPayloadTooLong, validateQrForm } from './encoders'
import { QrTypeForm } from './forms/QrForms'
import { createQrPdf } from './qrPdf'
import { styleFromType } from './templates'
import { typeTitle } from './typeMeta'
import { TypeGrid } from './TypeGrid'
import {
  defaultFormState,
  defaultStyleState,
  type ExportSize,
  type QrFormState,
  type QrStyleState,
  type QrTypeId,
} from './types'
import { exportQrBlob, useQrCode } from './useQrCode'

type WizardStep = 'type' | 'content' | 'design' | 'download'

interface QrModuleProps {
  initialType?: QrTypeId | null
}

export function QrModule({ initialType = null }: QrModuleProps) {
  const { toast } = useToast()
  const reduced = prefersReducedMotion()
  const [step, setStep] = useState<WizardStep>(initialType ? 'content' : 'type')
  const [type, setType] = useState<QrTypeId | null>(initialType)
  const [form, setForm] = useState<QrFormState>(defaultFormState)
  const [style, setStyle] = useState<QrStyleState>(() =>
    initialType ? styleFromType(initialType) : defaultStyleState(),
  )
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [downloaded, setDownloaded] = useState<Record<string, boolean>>({})
  const [buildAnim, setBuildAnim] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!initialType) return
    setType(initialType)
    setStyle(styleFromType(initialType))
    setStep('content')
  }, [initialType])

  const payload = useMemo(
    () => (type ? encodeQrPayload(type, form) : ''),
    [type, form],
  )
  const tooLong = isPayloadTooLong(payload)
  const stepIndex = ['type', 'content', 'design', 'download'].indexOf(step)

  useQrCode(previewRef, payload || 'QR Mawaki', style, 240)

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
    setError(null)
    setDownloaded({})
    setBuildAnim(false)
  }

  const goBack = () => {
    if (step === 'content') setStep('type')
    else if (step === 'design') setStep('content')
    else if (step === 'download') setStep('design')
  }

  const onSelectType = (next: QrTypeId) => {
    haptic()
    setType(next)
    setForm(defaultFormState())
    setStyle(styleFromType(next))
  }

  const continueFromType = () => {
    if (!type) {
      setError('Choisissez un type de QR.')
      return
    }
    setError(null)
    setStep('content')
  }

  const continueFromContent = () => {
    if (!type) return
    const validation = validateQrForm(type, form)
    if (validation) {
      setError(validation)
      return
    }
    setError(null)
    setStep('design')
  }

  const generate = async () => {
    haptic(15)
    setError(null)
    setBuildAnim(true)
    if (!reduced) {
      await new Promise((r) => setTimeout(r, 700))
      void confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#5B5BF0', '#FF6B6B', '#22d3ee', '#fbbf24'],
      })
    }
    setStep('download')
    setBuildAnim(false)
  }

  const withBusy = async (fn: () => Promise<void>, key: string, message: string) => {
    setBusy(true)
    setError(null)
    try {
      await fn()
      setDownloaded((prev) => ({ ...prev, [key]: true }))
      toast(message)
      haptic()
    } catch {
      setError('Une erreur est survenue. Réessayez.')
    } finally {
      setBusy(false)
    }
  }

  const preview = (
    <div
      className={`mx-auto flex min-h-[240px] items-center justify-center transition ${
        buildAnim ? 'animate-pulse' : ''
      }`}
      ref={previewRef}
    />
  )

  return (
    <div className="space-y-5">
      <StepIndicator current={stepIndex} />

      {step !== 'type' ? (
        <button
          type="button"
          onClick={goBack}
          className="touch-target inline-flex items-center gap-2 text-sm font-medium text-[var(--color-muted)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </button>
      ) : null}

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={reduced ? false : fadeSlide.initial}
          animate={fadeSlide.animate}
          exit={reduced ? undefined : fadeSlide.exit}
          transition={fadeSlide.transition}
          className="space-y-5"
        >
          {step === 'type' ? (
            <>
              <TypeGrid selected={type} onSelect={onSelectType} />
              {error ? <p className="text-sm text-[var(--color-danger)]">{error}</p> : null}
              <Button fullWidth onClick={continueFromType}>
                Continuer
              </Button>
            </>
          ) : null}

          {step === 'content' && type ? (
            <>
              <div>
                <h2 className="font-display text-2xl font-extrabold">{typeTitle(type)}</h2>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  Remplissez les informations à encoder.
                </p>
              </div>
              <QrTypeForm
                type={type}
                form={form}
                onChange={(patch) => setForm((prev) => ({ ...prev, ...patch }))}
              />
              {(type === 'links' || type === 'social') && tooLong ? (
                <p className="rounded-[var(--radius-md)] border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-amber-800 dark:text-amber-200">
                  Attention : le contenu devient long. Le QR peut être difficile à scanner.
                </p>
              ) : null}
              <div className="card-surface p-4 lg:hidden">
                <p className="mb-2 text-center text-sm text-[var(--color-muted)]">Aperçu</p>
                {preview}
              </div>
              {error ? <p className="text-sm text-[var(--color-danger)]">{error}</p> : null}
              <Button fullWidth onClick={continueFromContent}>
                Continuer vers le design
              </Button>
            </>
          ) : null}

          {step === 'design' && type ? (
            <>
              <div>
                <h2 className="font-display text-2xl font-extrabold">Personnaliser</h2>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  Modèles, couleurs, formes, logo et cadres.
                </p>
              </div>
              <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start">
                <div className="card-surface order-1 p-4 lg:sticky lg:top-4 lg:order-2">
                  <p className="mb-3 text-center text-sm font-medium text-[var(--color-muted)]">
                    Aperçu
                  </p>
                  {preview}
                </div>
                <div className="order-2 lg:order-1">
                  <DesignStudio
                    style={style}
                    onChange={patchStyle}
                    data={payload || 'QR Mawaki'}
                    previewSlot={null}
                  />
                </div>
              </div>
              <Select
                id="export-size"
                label="Taille d’export"
                value={String(style.exportSize)}
                onChange={(e) =>
                  patchStyle({ exportSize: Number(e.target.value) as ExportSize })
                }
                options={[
                  { value: '512', label: '512 px' },
                  { value: '1024', label: '1024 px' },
                  { value: '2048', label: '2048 px' },
                ]}
              />
              <Button fullWidth onClick={() => void generate()} disabled={buildAnim}>
                Générer le code QR
              </Button>
            </>
          ) : null}

          {step === 'download' && type ? (
            <>
              <div>
                <h2 className="font-display text-2xl font-extrabold">Votre code QR</h2>
                <p className="mt-1 text-sm text-[var(--color-muted)]">
                  Téléchargez ou partagez. Rien n’est sauvegardé sur un serveur.
                </p>
              </div>
              <div className="card-surface p-4">{preview}</div>
              {error ? <p className="text-sm text-[var(--color-danger)]">{error}</p> : null}
              <motion.div
                className="grid grid-cols-1 gap-2 sm:grid-cols-3"
                initial={reduced ? false : 'hidden'}
                animate="show"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.08 } },
                }}
              >
                {[
                  {
                    key: 'png',
                    label: 'PNG',
                    icon: FileImage,
                    run: () =>
                      withBusy(
                        async () => downloadBlob(await exportQrBlob(payload, style, 'png'), 'qr-code.png'),
                        'png',
                        'PNG téléchargé',
                      ),
                  },
                  {
                    key: 'svg',
                    label: 'SVG',
                    icon: Download,
                    run: () =>
                      withBusy(
                        async () => downloadBlob(await exportQrBlob(payload, style, 'svg'), 'qr-code.svg'),
                        'svg',
                        'SVG téléchargé',
                      ),
                  },
                  {
                    key: 'pdf',
                    label: 'PDF',
                    icon: FileType2,
                    run: () =>
                      withBusy(
                        async () => downloadBlob(await createQrPdf(payload, style), 'qr-code.pdf'),
                        'pdf',
                        'PDF téléchargé',
                      ),
                  },
                ].map((item) => (
                  <motion.div
                    key={item.key}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      show: { opacity: 1, y: 0 },
                    }}
                  >
                    <Button
                      variant="secondary"
                      fullWidth
                      disabled={busy}
                      onClick={() => void item.run()}
                    >
                      {downloaded[item.key] ? (
                        <Check className="h-4 w-4 text-[var(--color-success)]" />
                      ) : (
                        <item.icon className="h-4 w-4" />
                      )}
                      {item.label}
                    </Button>
                  </motion.div>
                ))}
              </motion.div>
              {canShareFiles() ? (
                <Button
                  fullWidth
                  variant="secondary"
                  disabled={busy}
                  onClick={() =>
                    void withBusy(
                      async () => {
                        const blob = await exportQrBlob(payload, style, 'png')
                        const file = new File([blob], 'qr-code.png', { type: 'image/png' })
                        await shareFile(file, 'Mon code QR', 'QR généré avec QR Mawaki')
                      },
                      'share',
                      'Partage lancé',
                    )
                  }
                >
                  <Share2 className="h-4 w-4" />
                  Partager
                </Button>
              ) : null}
              <Button fullWidth onClick={resetAll}>
                <RefreshCw className="h-4 w-4" />
                Nouveau QR
              </Button>
            </>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
