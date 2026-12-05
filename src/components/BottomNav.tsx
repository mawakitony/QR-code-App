import { motion } from 'framer-motion'
import { Home, QrCode, ScanLine } from 'lucide-react'
import { haptic } from '../lib/haptics'

export type AppTab = 'home' | 'qr' | 'scan'

interface BottomNavProps {
  active: AppTab
  onChange: (tab: AppTab) => void
}

const tabs: Array<{ id: AppTab; label: string; icon: typeof QrCode }> = [
  { id: 'home', label: 'Accueil', icon: Home },
  { id: 'qr', label: 'Créer un QR', icon: QrCode },
  { id: 'scan', label: 'Scanner', icon: ScanLine },
]

export function BottomNav({ active, onChange }: BottomNavProps) {
  return (
    <nav
      className="safe-bottom glass-panel fixed inset-x-0 bottom-0 z-40 border-t border-[var(--color-border)]"
      aria-label="Navigation principale"
    >
      <div className="mx-auto grid max-w-2xl grid-cols-3">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => {
                haptic()
                onChange(id)
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex min-h-16 flex-col items-center justify-center gap-1 px-2 py-2 text-xs font-semibold transition ${
                isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-muted)]'
              }`}
            >
              {isActive ? (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-x-4 top-2 h-1 rounded-full bg-[var(--color-primary)]"
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              ) : null}
              <Icon className="h-6 w-6" aria-hidden />
              <span>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
