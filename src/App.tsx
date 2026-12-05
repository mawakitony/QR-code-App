import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useEffect, useState } from 'react'
import { BottomNav, type AppTab } from './components/BottomNav'
import { BrandLogo } from './components/BrandLogo'
import { Footer } from './components/Footer'
import {
  InstallBanner,
  InstallButton,
  InstallProvider,
} from './components/InstallButton'
import { Onboarding } from './components/Onboarding'
import { Splash } from './components/Splash'
import { ThemeToggle } from './components/ThemeToggle'
import { ToastProvider } from './components/Toast'
import { HomeScreen } from './features/home/HomeScreen'
import { QrModule } from './features/qr/QrModule'
import type { QrTypeId } from './features/qr/types'
import {
  applyTheme,
  getStoredTheme,
  hasSeenOnboarding,
  markOnboardingSeen,
  persistTheme,
  type Theme,
} from './lib/theme'
import { prefersReducedMotion } from './lib/motion'

const ScanModule = lazy(() =>
  import('./features/scan/ScanModule').then((m) => ({ default: m.ScanModule })),
)

export default function App() {
  const [tab, setTab] = useState<AppTab>('home')
  const [qrSeed, setQrSeed] = useState<QrTypeId | null>(null)
  const [showSplash, setShowSplash] = useState(true)
  const [showOnboarding, setShowOnboarding] = useState(() => !hasSeenOnboarding())
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light'
    return getStoredTheme()
  })
  const reduced = prefersReducedMotion()

  useEffect(() => {
    applyTheme(theme)
    persistTheme(theme)
  }, [theme])

  const openQr = (type?: QrTypeId) => {
    setQrSeed(type ?? null)
    setTab('qr')
  }

  return (
    <ToastProvider>
      <InstallProvider>
        {showSplash ? <Splash onDone={() => setShowSplash(false)} /> : null}
        {!showSplash && showOnboarding ? (
          <Onboarding
            onFinish={() => {
              markOnboardingSeen()
              setShowOnboarding(false)
            }}
          />
        ) : null}

        <div className="app-shell-bg min-h-dvh">
          <header className="glass-panel sticky top-0 z-30 border-b border-[var(--color-border)]">
            <div className="safe-top mx-auto flex max-w-2xl items-center justify-between gap-3 px-4 pb-3">
              <div className="flex min-w-0 items-center gap-3">
                <BrandLogo className="h-11 w-11 shrink-0" decorative />
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold tracking-tight text-[var(--color-primary)]">
                    QR Mawaki
                  </p>
                  <p className="text-xs text-[var(--color-muted)]">100 % local · hors ligne</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <InstallButton variant="icon" />
                <ThemeToggle
                  theme={theme}
                  onToggle={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                />
              </div>
            </div>
          </header>

          <main className="mx-auto max-w-2xl px-4 pb-28 pt-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                {tab === 'home' ? (
                  <HomeScreen onCreateQr={openQr} onScan={() => setTab('scan')} />
                ) : null}
                {tab === 'qr' ? <QrModule initialType={qrSeed} /> : null}
                {tab === 'scan' ? (
                  <Suspense
                    fallback={
                      <p className="py-10 text-center text-sm text-[var(--color-muted)]">
                        Chargement du scanner…
                      </p>
                    }
                  >
                    <ScanModule />
                  </Suspense>
                ) : null}
              </motion.div>
            </AnimatePresence>
            <div className="mt-8">
              <Footer />
            </div>
          </main>

          <InstallBanner />

          <BottomNav
            active={tab}
            onChange={(next) => {
              if (next !== 'qr') setQrSeed(null)
              setTab(next)
            }}
          />
        </div>
      </InstallProvider>
    </ToastProvider>
  )
}
