import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { BottomNav, type AppTab } from './components/BottomNav'
import { ConfirmDialog } from './components/ConfirmDialog'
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

const ScanModule = lazy(() =>
  import('./features/scan/ScanModule').then((m) => ({ default: m.ScanModule })),
)

export default function App() {
  const [tab, setTab] = useState<AppTab>('home')
  const [qrRequest, setQrRequest] = useState<{
    id: number
    type: QrTypeId | null
  } | null>(null)
  const [scanAutoCamera, setScanAutoCamera] = useState(false)
  const [showSplash, setShowSplash] = useState(true)
  const [showOnboarding, setShowOnboarding] = useState(() => !hasSeenOnboarding())
  const [theme, setTheme] = useState<Theme>(() => {
    if (typeof window === 'undefined') return 'light'
    return getStoredTheme()
  })
  const [qrBusy, setQrBusy] = useState(false)
  const [scanBusy, setScanBusy] = useState(false)
  const [confirmNav, setConfirmNav] = useState<AppTab | null>(null)
  const [scanReady, setScanReady] = useState(false)
  const historyReady = useRef(false)

  useEffect(() => {
    applyTheme(theme)
    persistTheme(theme)
  }, [theme])

  const openQr = (type?: QrTypeId) => {
    setQrRequest((prev) => ({ id: (prev?.id ?? 0) + 1, type: type ?? null }))
    setTab('qr')
    window.history.pushState({ tab: 'qr' }, '')
  }

  const openScan = () => {
    setScanAutoCamera(true)
    setScanReady(true)
    setTab('scan')
    window.history.pushState({ tab: 'scan' }, '')
  }

  const applyTab = useCallback((next: AppTab) => {
    if (next === 'scan') {
      setScanReady(true)
      setScanAutoCamera(true)
    }
    setTab(next)
    window.history.pushState({ tab: next }, '')
  }, [])

  const tryChangeTab = useCallback(
    (next: AppTab) => {
      if (next === tab) return
      const leavingQr = tab === 'qr' && qrBusy
      const leavingScan = tab === 'scan' && scanBusy
      if (leavingQr || leavingScan) {
        setConfirmNav(next)
        return
      }
      applyTab(next)
    },
    [tab, qrBusy, scanBusy, applyTab],
  )

  useEffect(() => {
    if (!historyReady.current) {
      window.history.replaceState({ tab: 'home' }, '')
      historyReady.current = true
    }
    const onPopState = () => {
      if (tab === 'qr' && qrBusy) {
        setConfirmNav('home')
        window.history.pushState({ tab: 'qr' }, '')
        return
      }
      if (tab === 'scan' && scanBusy) {
        setConfirmNav('home')
        window.history.pushState({ tab: 'scan' }, '')
        return
      }
      if (tab !== 'home') {
        setTab('home')
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [tab, qrBusy, scanBusy])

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
          {tab !== 'home' ? (
            <header className="glass-panel sticky top-0 z-30 border-b border-[var(--color-border)]">
              <div className="safe-top mx-auto flex max-w-2xl items-center justify-end gap-2 px-4 pb-3">
                <InstallButton variant="icon" />
                <ThemeToggle
                  theme={theme}
                  onToggle={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                />
              </div>
            </header>
          ) : (
            <div className="safe-top" />
          )}

          <main className="mx-auto max-w-2xl px-4 pt-2">
            <div hidden={tab !== 'home'}>
              <HomeScreen
                onCreateQr={openQr}
                onScan={openScan}
                theme={theme}
                onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              />
              <div className="sr-only">
                <Footer />
              </div>
            </div>
            <div hidden={tab !== 'qr'}>
              <QrModule request={qrRequest} onBusyChange={setQrBusy} />
            </div>
            <div hidden={tab !== 'scan'}>
              {scanReady ? (
                <Suspense
                  fallback={
                    <p className="py-10 text-center text-base text-[var(--color-muted)]">
                      Ouverture du scanner…
                    </p>
                  }
                >
                  <ScanModule
                    autoOpenCamera={scanAutoCamera && tab === 'scan'}
                    onBusyChange={setScanBusy}
                  />
                </Suspense>
              ) : null}
            </div>
          </main>

          {tab === 'home' ? <InstallBanner /> : null}

          <BottomNav active={tab} onChange={tryChangeTab} />
        </div>

        <ConfirmDialog
          open={confirmNav !== null}
          title={tab === 'qr' ? 'Abandonner ce QR ?' : 'Abandonner ce scan ?'}
          message="Vous pourrez recommencer à tout moment. Les saisies de cet écran seront perdues."
          confirmLabel="Abandonner"
          cancelLabel="Rester"
          onCancel={() => setConfirmNav(null)}
          onConfirm={() => {
            const next = confirmNav ?? 'home'
            setConfirmNav(null)
            applyTab(next)
          }}
        />
      </InstallProvider>
    </ToastProvider>
  )
}
