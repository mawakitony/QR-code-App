import { Camera, Download, ImagePlus, RefreshCw, Share2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { Select, TextInput } from '../../components/Input'
import { downloadBlob } from '../../lib/download'
import { revokeObjectUrl } from '../../lib/memory'
import { canShareFiles, shareFile } from '../../lib/share'
import { filesToScanPages } from './loadImages'
import { PageEditor } from './PageEditor'
import { PageThumbnails } from './PageThumbnails'
import { buildScanPdf, createThumbnail } from './pdfBuilder'
import {
  defaultPdfFilename,
  type PdfExportOptions,
  type PdfPageFormat,
  type PdfQuality,
  type ScanPage,
} from './types'

export function ScanModule() {
  const [pages, setPages] = useState<ScanPage[]>([])
  const [activeId, setActiveId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [exported, setExported] = useState(false)
  const cameraRef = useRef<HTMLInputElement>(null)
  const galleryRef = useRef<HTMLInputElement>(null)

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

  const clearAll = () => {
    pages.forEach((page) => {
      revokeObjectUrl(page.sourceUrl)
      if (page.thumbnailUrl !== page.sourceUrl) revokeObjectUrl(page.thumbnailUrl)
    })
    setPages([])
    setActiveId(null)
    setError(null)
    setExported(false)
    setOptions((prev) => ({ ...prev, filename: defaultPdfFilename() }))
  }

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const nextPages = await filesToScanPages(fileList)
      setPages((prev) => [...prev, ...nextPages])
      setActiveId(nextPages[0]?.id ?? activeId)
      setExported(false)

      // refresh thumbnails asynchronously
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
    setExported(false)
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

  const downloadPdf = async () => {
    if (pages.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const blob = await buildScanPdf(pages, options)
      const name = options.filename.endsWith('.pdf')
        ? options.filename
        : `${options.filename}.pdf`
      downloadBlob(blob, name)
      setExported(true)
    } catch {
      setError('Échec de la création du PDF.')
    } finally {
      setBusy(false)
    }
  }

  const sharePdf = async () => {
    if (pages.length === 0) return
    setBusy(true)
    setError(null)
    try {
      const blob = await buildScanPdf(pages, options)
      const name = options.filename.endsWith('.pdf')
        ? options.filename
        : `${options.filename}.pdf`
      const file = new File([blob], name, { type: 'application/pdf' })
      await shareFile(file, 'Scan PDF', 'Document scanné avec QR Mawaki')
      setExported(true)
    } catch (err) {
      if (!(err instanceof DOMException && err.name === 'AbortError')) {
        setError('Partage impossible sur cet appareil.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Scanner en PDF</h2>
        <p className="mt-1 text-sm text-[var(--color-muted)]">
          Photographiez ou importez des pages, recadrez, puis exportez un PDF.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Button fullWidth onClick={() => cameraRef.current?.click()} disabled={busy}>
          <Camera className="h-5 w-5" aria-hidden />
          Prendre une photo
        </Button>
        <Button
          fullWidth
          variant="secondary"
          onClick={() => galleryRef.current?.click()}
          disabled={busy}
        >
          <ImagePlus className="h-5 w-5" aria-hidden />
          Importer des images
        </Button>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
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
        onChange={(e) => {
          void addFiles(e.target.files)
          e.target.value = ''
        }}
      />

      <PageThumbnails
        pages={pages}
        activeId={activeId}
        onSelect={setActiveId}
        onReorder={reorder}
      />

      {activePage ? (
        <PageEditor
          page={activePage}
          onChange={(patch) => updatePage(activePage.id, patch)}
          onDelete={() => deletePage(activePage.id)}
        />
      ) : (
        <div className="card-surface px-4 py-10 text-center">
          <svg
            viewBox="0 0 160 120"
            className="mx-auto h-28 w-40 text-[var(--color-primary)]"
            aria-hidden
          >
            <rect
              x="20"
              y="18"
              width="120"
              height="84"
              rx="14"
              fill="currentColor"
              opacity="0.12"
            />
            <rect
              x="36"
              y="32"
              width="88"
              height="56"
              rx="8"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeDasharray="6 4"
            />
            <path
              d="M55 70l16-18 14 12 12-10 18 22H55z"
              fill="currentColor"
              opacity="0.35"
            />
            <circle cx="64" cy="48" r="6" fill="currentColor" opacity="0.5" />
            <line
              x1="36"
              y1="52"
              x2="124"
              y2="52"
              stroke="var(--color-accent)"
              strokeWidth="2"
              className="origin-center"
            >
              <animate attributeName="y1" values="36;84;36" dur="2.4s" repeatCount="indefinite" />
              <animate attributeName="y2" values="36;84;36" dur="2.4s" repeatCount="indefinite" />
            </line>
          </svg>
          <p className="mt-4 font-display text-base font-bold">Aucune page pour le moment</p>
          <p className="mt-1 text-sm text-[var(--color-muted)]">
            Prenez une photo ou importez des images pour commencer.
          </p>
        </div>
      )}

      {pages.length > 0 ? (
        <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-4">
          <h3 className="text-base font-semibold">Export PDF</h3>
          <Select
            id="pdf-format"
            label="Format"
            value={options.format}
            onChange={(e) =>
              setOptions((prev) => ({ ...prev, format: e.target.value as PdfPageFormat }))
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
              setOptions((prev) => ({ ...prev, quality: e.target.value as PdfQuality }))
            }
            options={[
              { value: 'compressed', label: 'Compressé' },
              { value: 'normal', label: 'Normal' },
              { value: 'high', label: 'Haute' },
            ]}
          />
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[var(--color-brand)]"
              checked={options.margins}
              onChange={(e) => setOptions((prev) => ({ ...prev, margins: e.target.checked }))}
            />
            Marges
          </label>
          <TextInput
            id="pdf-filename"
            label="Nom du fichier"
            value={options.filename}
            onChange={(e) => setOptions((prev) => ({ ...prev, filename: e.target.value }))}
          />
          <p className="text-xs text-[var(--color-muted)]">
            Orientation automatique selon chaque image. Images compressées (max. 2000 px).
          </p>

          <Button fullWidth onClick={() => void downloadPdf()} disabled={busy}>
            <Download className="h-4 w-4" aria-hidden />
            Télécharger le PDF
          </Button>
          {canShareFiles() ? (
            <Button
              fullWidth
              variant="secondary"
              onClick={() => void sharePdf()}
              disabled={busy}
            >
              <Share2 className="h-4 w-4" aria-hidden />
              Partager
            </Button>
          ) : null}
        </div>
      ) : null}

      {error ? (
        <p role="alert" className="text-sm text-[var(--color-danger)]">
          {error}
        </p>
      ) : null}

      {(pages.length > 0 || exported) && (
        <Button fullWidth variant="secondary" onClick={clearAll}>
          <RefreshCw className="h-4 w-4" aria-hidden />
          Nouveau scan
        </Button>
      )}
    </div>
  )
}
