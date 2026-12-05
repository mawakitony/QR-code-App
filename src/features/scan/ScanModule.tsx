import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowLeft,
  Camera,
  Check,
  ChevronDown,
  Download,
  Plus,
  RefreshCw,
  Share2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { ActionBar, PrimaryAction } from '../../components/ActionBar'
import { TipBubble } from '../../components/TipBubble'
import { Select, TextInput } from '../../components/Input'
import { useToast } from '../../components/Toast'
import { downloadBlob } from '../../lib/download'
import { haptic } from '../../lib/haptics'
import { revokeObjectUrl } from '../../lib/memory'
import { fadeSlide, prefersReducedMotion } from '../../lib/motion'
import { canShareFiles, shareFile } from '../../lib/share'
import { filesToScanPages } from './loadImages'
import { PageEditor } from './PageEditor'
import { buildScanPdf, createThumbnail } from './pdfBuilder'
import {
  defaultPdfFilename,
  type PdfExportOptions,
  type PdfPageFormat,
  type PdfQuality,
  type ScanPage,
} from './types'

type ScanStage = 'capture' | 'edit' | 'review' | 'success'

interface ScanModuleProps {
  autoOpenCamera?: boolean
  onBusyChange?: (busy: boolean) => void
}

export function ScanModule({ autoOpenCamera = false, onBusyChange }: ScanModuleProps) {
  const { toast } = useToast()
  const reduced = prefersReducedMotion()
  const [stage, setStage] = useState<ScanStage>('capture')
  const [pages, setPages] = useState<ScanPage[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const [optionsOpen, setOptionsOpen] = useState(false)
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)
  const autoOpenedRef = useRef(false)

  const [options, setOptions] = useState<PdfExportOptions>(() => ({
    format: 'a4',
    quality: 'normal',
    margins: true,
    filename: defaultPdfFilename(),
  }))

  const activePage = useMemo(
    () => pages.find((page) => page.id === activeId) ?? null,
    [pages, activeId],
  )

  useEffect(() => {
    return () => {
      pages.forEach((page) => {
        revokeObjectUrl(page.sourceUrl)
        if (page.thumbnailUrl !== page.sourceUrl) revokeObjectUrl(page.thumbnailUrl)
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    onBusyChange?.(stage !== 'capture' && stage !== 'success')
  }, [stage, onBusyChange])

  useEffect(() => {
    if (!autoOpenCamera || autoOpenedRef.current || pages.length > 0) return
    autoOpenedRef.current = true
    const t = window.setTimeout(() => cameraRef.current?.click(), 280)
    return () => window.clearTimeout(t)
  }, [autoOpenCamera, pages.length])

  const clearAll = () => {
    pages.forEach((page) => {
      revokeObjectUrl(page.sourceUrl)
      if (page.thumbnailUrl !== page.sourceUrl) revokeObjectUrl(page.thumbnailUrl)
    })
    setPages([])
    setActiveId(null)
    setError(null)
    setDownloaded(false)
    setPdfBlob(null)
    setStage('capture')
    setOptions((prev) => ({ ...prev, filename: defaultPdfFilename() }))
    autoOpenedRef.current = false
  }

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const nextPages = await filesToScanPages(fileList)
      setPages((prev) => [...prev, ...nextPages])
      const first = nextPages[0]
      if (first) {
        setActiveId(first.id)
        setStage('edit')
        haptic()
      }
      for (const page of nextPages) {
        void createThumbnail(page)
          .then((thumbnailUrl) => {
            setPages((prev) =>
              prev.map((entry) =>
                entry.id === page.id ? { ...entry, thumbnailUrl } : entry,
              ),
            )
          })
          .catch(() => undefined)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import impossible.')
    } finally {
      setBusy(false)
    }
  }

  const updatePage = (id: string, patch: Partial<ScanPage>) => {
    setPages((prev) => prev.map((page) => (page.id === id ? { ...page, ...patch } : page)))
  }

  const deletePage = (id: string) => {
    setPages((prev) => {
      const target = prev.find((page) => page.id === id)
      if (target) {
        revokeObjectUrl(target.sourceUrl)
        if (target.thumbnailUrl !== target.sourceUrl) revokeObjectUrl(target.thumbnailUrl)
      }
      const next = prev.filter((page) => page.id !== id)
      if (activeId === id) setActiveId(next[0]?.id ?? null)
      if (next.length === 0) setStage('capture')
      return next
    })
  }

  const reorder = (from: number, to: number) => {
    if (from === to) return
    setPages((prev) => {
      const next = [...prev]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item)
      return next
    })
  }

  const createPdf = async () => {
    if (pages.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const blob = await buildScanPdf(pages, options)
      setPdfBlob(blob)
      setStage('success')
      setDownloaded(false)
      toast('PDF créé ✓')
      haptic(15)
    } catch {
      setError('Échec de la création du PDF.')
    } finally {
      setBusy(false)
    }
  }

  const downloadPdf = async () => {
    const blob = pdfBlob ?? (pages.length ? await buildScanPdf(pages, options) : null)
    if (!blob) return
    const name = options.filename.endsWith('.pdf')
      ? options.filename
      : `${options.filename}.pdf`
    downloadBlob(blob, name)
    setDownloaded(true)
    toast('PDF téléchargé ✓')
    haptic()
  }

  const sharePdf = async () => {
    try {
      const blob = pdfBlob ?? (pages.length ? await buildScanPdf(pages, options) : null)
      if (!blob) return
      const name = options.filename.endsWith('.pdf')
        ? options.filename
        : `${options.filename}.pdf`
      const file = new File([blob], name, { type: 'application/pdf' })
      await shareFile(file, 'Scan PDF', 'Document scanné avec QR Mawaki')
      toast('Partage lancé ✓')
      haptic()
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError('Partage impossible sur cet appareil.')
      }
    }
  }

  const fileInputs = (
    <>
      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        aria-hidden
        tabIndex={-1}
        onChange={(e) => {
          void addFiles(e.target.files)
          e.target.value = ''
        }}
      />
      <input
        ref={galleryRef}
        type="file"
        accept="image/*,.heic,.heif"
        multiple
        className="sr-only"
        aria-hidden
        tabIndex={-1}
        onChange={(e) => {
          void addFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </>
  )

  return (
    <div
      className={
        stage === 'edit' || stage === 'review' || stage === 'success'
          ? 'screen-scroll'
          : 'screen-scroll-nav-only'
      }
    >
      {fileInputs}

      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          initial={reduced ? false : fadeSlide.initial}
          animate={fadeSlide.animate}
          exit={reduced ? undefined : fadeSlide.exit}
          transition={fadeSlide.transition}
          className="space-y-4"
        >
          {stage === 'capture' ? (
            <>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-2xl font-extrabold">Scanner</h2>
              </div>
              <TipBubble id="scan-capture">
                La caméra s’ouvre pour photographier votre document. Vous pourrez recadrer ensuite.
              </TipBubble>
              <button
                type="button"
                disabled={busy}
                onClick={() => cameraRef.current?.click()}
                className="flex min-h-[14rem] w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-[var(--color-primary)]/40 bg-[var(--color-primary-soft)] px-4 text-center"
                aria-label="Ouvrir l’appareil photo"
              >
                <span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-primary)] text-white shadow-[var(--shadow-md)]">
                  <Camera className="h-8 w-8" aria-hidden />
                </span>
                <span className="font-display text-xl font-extrabold text-[var(--color-primary)]">
                  Prendre une photo
                </span>
                <span className="text-sm text-[var(--color-muted)]">
                  Placez le document bien à plat
                </span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => galleryRef.current?.click()}
                className="mx-auto block text-base font-semibold text-[var(--color-primary)] underline-offset-2 hover:underline"
              >
                ou importer depuis la galerie
              </button>
              {busy ? (
                <p className="text-center text-sm text-[var(--color-muted)]">Chargement…</p>
              ) : null}
            </>
          ) : null}

          {stage === 'edit' && activePage ? (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="touch-target inline-flex items-center gap-1.5 text-base font-medium text-[var(--color-muted)]"
                  aria-label="Retour"
                  onClick={() => {
                    if (pages.length <= 1) clearAll()
                    else setStage('review')
                  }}
                >
                  <ArrowLeft className="h-5 w-5" />
                  Retour
                </button>
                <h2 className="font-display flex-1 text-xl font-extrabold">Recadrer</h2>
              </div>
              <TipBubble id="scan-edit">
                Le filtre Document est déjà appliqué. Ajustez les coins si besoin, puis Terminer.
              </TipBubble>
              <PageEditor
                page={activePage}
                onChange={(patch) => updatePage(activePage.id, patch)}
                onDelete={() => deletePage(activePage.id)}
              />
            </>
          ) : null}

          {stage === 'review' ? (
            <>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="touch-target inline-flex items-center gap-1.5 text-base font-medium text-[var(--color-muted)]"
                  aria-label="Retour"
                  onClick={() => {
                    if (activePage) setStage('edit')
                    else setStage('capture')
                  }}
                >
                  <ArrowLeft className="h-5 w-5" />
                  Retour
                </button>
                <h2 className="font-display flex-1 text-xl font-extrabold">Vos pages</h2>
              </div>
              <TipBubble id="scan-review">
                Glissez les flèches pour réordonner. Touchez une page pour la modifier.
              </TipBubble>
              <div className="flex gap-3 overflow-x-auto pb-1">
                {pages.map((page, index) => (
                  <div key={page.id} className="relative shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveId(page.id)
                        setStage('edit')
                      }}
                      className="overflow-hidden rounded-xl border-2 border-[var(--color-border)]"
                      aria-label={`Modifier la page ${index + 1}`}
                    >
                      <img
                        src={page.thumbnailUrl}
                        alt=""
                        className="h-28 w-20 object-cover"
                        draggable={false}
                      />
                      <span className="absolute bottom-1 left-1 rounded bg-slate-950/70 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {index + 1}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="absolute -right-1 -top-1 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-danger)] text-white shadow"
                      aria-label={`Supprimer la page ${index + 1}`}
                      onClick={() => deletePage(page.id)}
                    >
                      <X className="h-4 w-4" />
                    </button>
                    <div className="mt-1 flex justify-center gap-1">
                      <button
                        type="button"
                        className="rounded-lg border border-[var(--color-border)] px-2 py-1 text-xs font-semibold disabled:opacity-30"
                        disabled={index === 0}
                        aria-label={`Déplacer la page ${index + 1} à gauche`}
                        onClick={() => reorder(index, index - 1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-[var(--color-border)] px-2 py-1 text-xs font-semibold disabled:opacity-30"
                        disabled={index === pages.length - 1}
                        aria-label={`Déplacer la page ${index + 1} à droite`}
                        onClick={() => reorder(index, index + 1)}
                      >
                        →
                      </button>
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => cameraRef.current?.click()}
                  className="flex h-28 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-[var(--color-border)] text-[var(--color-primary)]"
                  aria-label="Ajouter une page"
                >
                  <Plus className="h-6 w-6" />
                  <span className="text-[10px] font-semibold">Page</span>
                </button>
              </div>

              <button
                type="button"
                className="flex min-h-12 w-full items-center justify-between rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 text-base font-semibold"
                onClick={() => setOptionsOpen((v) => !v)}
                aria-expanded={optionsOpen}
              >
                Options ▾
                <ChevronDown
                  className={`h-4 w-4 transition ${optionsOpen ? 'rotate-180' : ''}`}
                  aria-hidden
                />
              </button>
              {optionsOpen ? (
                <div className="space-y-3 rounded-xl border border-[var(--color-border)] p-3">
                  <Select
                    id="pdf-format"
                    label="Format"
                    value={options.format}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        format: e.target.value as PdfPageFormat,
                      }))
                    }
                    options={[
                      { value: 'a4', label: 'A4' },
                      { value: 'letter', label: 'Lettre' },
                    ]}
                  />
                  <Select
                    id="pdf-quality"
                    label="Qualité"
                    value={options.quality}
                    onChange={(e) =>
                      setOptions((prev) => ({
                        ...prev,
                        quality: e.target.value as PdfQuality,
                      }))
                    }
                    options={[
                      { value: 'compressed', label: 'Compressé' },
                      { value: 'normal', label: 'Normal' },
                      { value: 'high', label: 'Haute' },
                    ]}
                  />
                  <TextInput
                    id="pdf-filename"
                    label="Nom du fichier"
                    value={options.filename}
                    onChange={(e) =>
                      setOptions((prev) => ({ ...prev, filename: e.target.value }))
                    }
                  />
                </div>
              ) : null}
            </>
          ) : null}

          {stage === 'success' ? (
            <div className="flex flex-col items-center gap-5 py-6 text-center">
              <motion.div
                initial={reduced ? false : { scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 18 }}
                className="inline-flex h-24 w-24 items-center justify-center rounded-full bg-[var(--color-success)]/15 text-[var(--color-success)]"
                aria-hidden
              >
                <Check className="h-14 w-14" strokeWidth={3} />
              </motion.div>
              <div>
                <h2 className="font-display text-2xl font-extrabold">PDF prêt !</h2>
                <p className="mt-1 text-base text-[var(--color-muted)]">
                  {pages.length} page{pages.length > 1 ? 's' : ''} · rien n’a quitté votre téléphone
                </p>
              </div>
              <div className="flex w-full max-w-sm flex-col gap-2">
                <PrimaryAction done={downloaded} onClick={() => void downloadPdf()}>
                  {downloaded ? <Check className="h-5 w-5" /> : <Download className="h-5 w-5" />}
                  {downloaded ? 'Téléchargé' : 'Télécharger le PDF'}
                </PrimaryAction>
                {canShareFiles() ? (
                  <button
                    type="button"
                    onClick={() => void sharePdf()}
                    className="inline-flex h-14 items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] text-base font-semibold"
                  >
                    <Share2 className="h-5 w-5" />
                    Partager
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex h-12 items-center justify-center gap-2 text-base font-semibold text-[var(--color-primary)]"
                >
                  <RefreshCw className="h-4 w-4" />
                  Nouveau scan
                </button>
              </div>
            </div>
          ) : null}
        </motion.div>
      </AnimatePresence>

      {error ? (
        <p role="alert" className="mt-3 text-sm text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}

      {stage === 'edit' && activePage ? (
        <ActionBar>
          <button
            type="button"
            disabled={busy}
            onClick={() => cameraRef.current?.click()}
            className="inline-flex h-14 min-w-[7.5rem] items-center justify-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-base font-semibold"
            aria-label="Ajouter une page"
          >
            <Plus className="h-5 w-5" />
            Ajouter
          </button>
          <PrimaryAction
            onClick={() => {
              haptic()
              setStage('review')
            }}
          >
            Terminer
          </PrimaryAction>
        </ActionBar>
      ) : null}

      {stage === 'review' ? (
        <ActionBar>
          <PrimaryAction disabled={busy || pages.length === 0} onClick={() => void createPdf()}>
            {busy ? 'Création…' : 'Créer le PDF'}
          </PrimaryAction>
        </ActionBar>
      ) : null}

    </div>
  )
}
