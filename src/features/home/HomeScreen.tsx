import { motion } from 'framer-motion'
import {
  Briefcase,
  Globe,
  MessageCircle,
  QrCode,
  ScanLine,
  Wifi,
} from 'lucide-react'
import { InstallButton } from '../../components/InstallButton'
import { TipBubble } from '../../components/TipBubble'
import { BrandLogo } from '../../components/BrandLogo'
import { ThemeToggle } from '../../components/ThemeToggle'
import { haptic } from '../../lib/haptics'
import { prefersReducedMotion } from '../../lib/motion'
import type { Theme } from '../../lib/theme'
import type { QrTypeId } from '../qr/types'

interface HomeScreenProps {
  onCreateQr: (type?: QrTypeId) => void
  onScan: () => void
  theme: Theme
  onToggleTheme: () => void
}

const QUICK: Array<{ id: QrTypeId; label: string; icon: typeof Wifi; color: string }> = [
  { id: 'website', label: 'Site web', icon: Globe, color: '#f97316' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: '#16a34a' },
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi, color: '#0284c7' },
  { id: 'vcard', label: 'Carte', icon: Briefcase, color: '#5B5BF0' },
]

export function HomeScreen({ onCreateQr, onScan, theme, onToggleTheme }: HomeScreenProps) {
  const reduced = prefersReducedMotion()

  return (
    <div className="flex flex-col gap-3 pb-36">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <BrandLogo className="h-11 w-11 shrink-0" decorative />
          <div className="min-w-0">
            <p className="font-display text-lg font-extrabold tracking-tight text-[var(--color-primary)]">
              QR Mawaki
            </p>
            <p className="text-xs text-[var(--color-muted)]">Simple · local · hors ligne</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <InstallButton variant="primary" className="!min-h-11 !gap-1 !px-2.5 !py-2 !text-xs" />
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </div>
      </div>

      <TipBubble id="home">
        Touchez une grande carte pour commencer. Tout reste sur votre téléphone.
      </TipBubble>

      <div className="grid grid-cols-2 gap-2.5">
        <motion.button
          type="button"
          whileTap={reduced ? undefined : { scale: 0.98 }}
          onClick={() => {
            haptic()
            onCreateQr()
          }}
          className="flex min-h-[9.5rem] flex-col items-start justify-between gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3.5 text-left shadow-[var(--shadow-md)]"
          aria-label="Créer un QR code"
        >
          <span className="rounded-xl bg-[var(--color-primary-soft)] p-2.5 text-[var(--color-primary)]">
            <QrCode className="h-7 w-7" aria-hidden />
          </span>
          <span>
            <span className="font-display block text-base font-extrabold leading-tight">
              Créer un QR code
            </span>
            <span className="mt-1 block text-xs text-[var(--color-muted)]">
              Lien, Wi-Fi…
            </span>
          </span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={reduced ? undefined : { scale: 0.98 }}
          onClick={() => {
            haptic()
            onScan()
          }}
          className="flex min-h-[9.5rem] flex-col items-start justify-between gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3.5 text-left shadow-[var(--shadow-md)]"
          aria-label="Scanner un document"
        >
          <span className="rounded-xl bg-[var(--color-accent-soft)] p-2.5 text-[var(--color-accent)]">
            <ScanLine className="h-7 w-7" aria-hidden />
          </span>
          <span>
            <span className="font-display block text-base font-extrabold leading-tight">
              Scanner un document
            </span>
            <span className="mt-1 block text-xs text-[var(--color-muted)]">
              Photo → PDF
            </span>
          </span>
        </motion.button>
      </div>

      <div>
        <h2 className="font-display text-sm font-bold">Accès rapide</h2>
        <div className="mt-2 grid grid-cols-4 gap-1">
          {QUICK.map(({ id, label, icon: Icon, color }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                haptic()
                onCreateQr(id)
              }}
              className="flex flex-col items-center gap-1.5 rounded-2xl p-1.5 text-center"
              aria-label={label}
            >
              <span
                className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white shadow-[var(--shadow-sm)]"
                style={{ background: color }}
                aria-hidden
              >
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-[11px] font-semibold leading-tight text-[var(--color-ink)]">
                {label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
