import { motion } from 'framer-motion'
import {
  Briefcase,
  Globe,
  MessageCircle,
  QrCode,
  ScanLine,
  Wifi,
} from 'lucide-react'
import { Button } from '../../components/Button'
import { InstallButton } from '../../components/InstallButton'
import { haptic } from '../../lib/haptics'
import type { QrTypeId } from '../qr/types'

interface HomeScreenProps {
  onCreateQr: (type?: QrTypeId) => void
  onScan: () => void
}

const QUICK: Array<{ id: QrTypeId; label: string; icon: typeof Wifi; color: string }> = [
  { id: 'wifi', label: 'Wi-Fi', icon: Wifi, color: '#0284c7' },
  { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle, color: '#16a34a' },
  { id: 'vcard', label: 'vCard', icon: Briefcase, color: '#5B5BF0' },
  { id: 'website', label: 'Site web', icon: Globe, color: '#f97316' },
]

export function HomeScreen({ onCreateQr, onScan }: HomeScreenProps) {
  const hour = new Date().getHours()
  const hello =
    hour < 12 ? 'Bonjour' : hour < 18 ? 'Bon après-midi' : 'Bonsoir'

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-medium text-[var(--color-primary)]">{hello} 👋</p>
        <h1 className="font-display mt-1 text-3xl font-extrabold tracking-tight">
          Que voulez-vous faire ?
        </h1>
        <p className="mt-2 text-sm text-[var(--color-muted)]">
          Générez un QR ou scannez un document — tout reste sur cet appareil.
        </p>
        <div className="mt-4">
          <InstallButton variant="primary" />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          whileHover={{ scale: 1.01 }}
          onClick={() => {
            haptic()
            onCreateQr()
          }}
          className="card-surface flex min-h-[140px] flex-col items-start gap-3 p-5 text-left"
        >
          <span className="rounded-2xl bg-[var(--color-primary-soft)] p-3 text-[var(--color-primary)]">
            <QrCode className="h-7 w-7" />
          </span>
          <span>
            <span className="block font-display text-lg font-bold">Créer un QR code</span>
            <span className="mt-1 block text-sm text-[var(--color-muted)]">
              14 types, modèles et cadres
            </span>
          </span>
        </motion.button>

        <motion.button
          type="button"
          whileTap={{ scale: 0.98 }}
          whileHover={{ scale: 1.01 }}
          onClick={() => {
            haptic()
            onScan()
          }}
          className="card-surface flex min-h-[140px] flex-col items-start gap-3 p-5 text-left"
        >
          <span className="rounded-2xl bg-[var(--color-accent-soft)] p-3 text-[var(--color-accent)]">
            <ScanLine className="h-7 w-7" />
          </span>
          <span>
            <span className="block font-display text-lg font-bold">Scanner un document</span>
            <span className="mt-1 block text-sm text-[var(--color-muted)]">
              Photos → PDF en quelques gestes
            </span>
          </span>
        </motion.button>
      </div>

      <div>
        <h2 className="font-display text-base font-bold">Accès rapide</h2>
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {QUICK.map(({ id, label, icon: Icon, color }) => (
            <Button
              key={id}
              variant="secondary"
              className="shrink-0"
              onClick={() => {
                haptic()
                onCreateQr(id)
              }}
            >
              <span
                className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-white"
                style={{ background: color }}
              >
                <Icon className="h-4 w-4" />
              </span>
              {label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
