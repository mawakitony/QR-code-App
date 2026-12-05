import { AnimatePresence, motion } from 'framer-motion'
import {
  Check,
  Copy,
  Download,
  Home,
  Menu,
  Plus,
  Share,
  X,
} from 'lucide-react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  dismissInstallBannerForWeek,
  isIos,
  isIosChrome,
  isIosSafari,
  isStandalone,
  shouldShowInstallBanner,
  type BeforeInstallPromptEvent,
} from '../lib/install'
import { prefersReducedMotion } from '../lib/motion'
import { Button } from './Button'

type GuideKind = 'ios-safari' | 'ios-chrome' | 'fallback' | null

interface InstallContextValue {
  canInstall: boolean
  installed: boolean
  triggerInstall: () => Promise<void>
}

const InstallContext = createContext<InstallContextValue | null>(null)

function useInstall(): InstallContextValue {
  const ctx = useContext(InstallContext)
  if (!ctx) {
    throw new Error('useInstall must be used within InstallProvider')
  }
  return ctx
}

function InstallGuide({
  kind,
  onClose,
}: {
  kind: GuideKind
  onClose: () => void
}) {
  const reduced = prefersReducedMotion()
  const [copied, setCopied] = useState(false)

  if (!kind) return null

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // ignore
    }
  }

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex items-end justify-center bg-black/45 p-4 sm:items-center"
      initial={reduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={reduced ? undefined : { opacity: 0 }}
      onClick={onClose}
      role="presentation"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="install-guide-title"
        className="card-surface w-full max-w-md overflow-hidden p-5 shadow-[var(--shadow-lg)]"
        initial={reduced ? false : { y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={reduced ? undefined : { y: 24, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
      >
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2
                id="install-guide-title"
                className="font-display text-lg font-bold"
              >
                Installer QR Mawaki
              </h2>
              <p className="mt-1 text-sm text-[var(--color-muted)]">
                {kind === 'ios-chrome'
                  ? 'Safari est requis pour ajouter l’app sur iPhone.'
                  : kind === 'ios-safari'
                    ? 'Ajoutez l’app à votre écran d’accueil en 3 étapes.'
                    : 'Installez depuis le menu de votre navigateur.'}
              </p>
            </div>
            <button
              type="button"
              className="touch-target rounded-lg p-1 text-[var(--color-muted)]"
              aria-label="Fermer"
              onClick={onClose}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {kind === 'ios-chrome' ? (
            <div className="mt-5 space-y-4">
              <p className="rounded-xl bg-[var(--color-primary-soft)] px-3 py-3 text-sm text-[var(--color-primary)]">
                Ouvrez ce lien dans Safari pour installer l’app
              </p>
              <Button fullWidth onClick={copyLink}>
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Lien copié' : 'Copier le lien'}
              </Button>
            </div>
          ) : null}

          {kind === 'ios-safari' ? (
            <ol className="mt-5 space-y-3">
              {[
                {
                  icon: Share,
                  title: 'Appuyez sur le bouton Partager',
                  detail: 'En bas de Safari (ou en haut sur iPad).',
                },
                {
                  icon: Plus,
                  title: 'Choisissez « Sur l’écran d’accueil »',
                  detail: 'Faites défiler le menu de partage si besoin.',
                },
                {
                  icon: Home,
                  title: 'Appuyez sur « Ajouter »',
                  detail: 'QR Mawaki apparaîtra comme une app.',
                },
              ].map((step, i) => (
                <motion.li
                  key={step.title}
                  className="flex gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3"
                  initial={reduced ? false : { opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.08 * i }}
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                    <step.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">
                      {i + 1}. {step.title}
                    </span>
                    <span className="mt-0.5 block text-xs text-[var(--color-muted)]">
                      {step.detail}
                    </span>
                  </span>
                </motion.li>
              ))}
            </ol>
          ) : null}

          {kind === 'fallback' ? (
            <div className="mt-5 flex gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <Menu className="h-5 w-5" aria-hidden />
              </span>
              <p className="text-sm leading-relaxed text-[var(--color-ink)]">
                Menu du navigateur → Installer l’application / Ajouter à l’écran
                d’accueil
              </p>
            </div>
          ) : null}

          <Button variant="secondary" fullWidth className="mt-5" onClick={onClose}>
            Fermer
          </Button>
      </motion.div>
    </motion.div>
  )
}

export function InstallProvider({ children }: { children: ReactNode }) {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [installed, setInstalled] = useState(() => isStandalone())
  const [guide, setGuide] = useState<GuideKind>(null)

  useEffect(() => {
    if (isStandalone()) {
      setInstalled(true)
      return
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    const onInstalled = () => {
      setDeferred(null)
      setInstalled(true)
      setGuide(null)
    }

    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])

  const triggerInstall = useCallback(async () => {
    if (installed) return

    if (deferred) {
      await deferred.prompt()
      const choice = await deferred.userChoice
      setDeferred(null)
      if (choice.outcome === 'accepted') {
        setInstalled(true)
      }
      return
    }

    if (isIos()) {
      if (isIosChrome() || !isIosSafari()) {
        setGuide('ios-chrome')
      } else {
        setGuide('ios-safari')
      }
      return
    }

    setGuide('fallback')
  }, [deferred, installed])

  const value = useMemo(
    () => ({
      canInstall: !installed,
      installed,
      triggerInstall,
    }),
    [installed, triggerInstall],
  )

  return (
    <InstallContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {guide ? (
          <InstallGuide key={guide} kind={guide} onClose={() => setGuide(null)} />
        ) : null}
      </AnimatePresence>
    </InstallContext.Provider>
  )
}

interface InstallButtonProps {
  variant?: 'primary' | 'icon'
  className?: string
  onAfterClick?: () => void
}

export function InstallButton({
  variant = 'primary',
  className = '',
  onAfterClick,
}: InstallButtonProps) {
  const { canInstall, triggerInstall } = useInstall()

  if (!canInstall) return null

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={async () => {
          await triggerInstall()
          onAfterClick?.()
        }}
        className={`touch-target relative inline-flex h-11 w-11 items-center justify-center overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-surface-elevated)] text-[var(--color-primary)] shadow-[var(--shadow-sm)] ${className}`}
        aria-label="Installer l’app"
        title="Installer l’app"
      >
        <Download className="h-5 w-5" />
      </button>
    )
  }

  return (
    <Button
      className={className}
      style={{ backgroundColor: '#5B5BF0' }}
      onClick={async () => {
        await triggerInstall()
        onAfterClick?.()
      }}
    >
      <Download className="h-4 w-4" />
      Installer l’app
    </Button>
  )
}

export function InstallBanner() {
  const { canInstall, triggerInstall } = useInstall()
  const [visible, setVisible] = useState(false)
  const reduced = prefersReducedMotion()

  useEffect(() => {
    if (!canInstall) {
      setVisible(false)
      return
    }
    setVisible(shouldShowInstallBanner())
  }, [canInstall])

  if (!canInstall || !visible) return null

  return (
    <AnimatePresence>
      <motion.div
        className="safe-bottom fixed inset-x-0 bottom-[4.75rem] z-30 px-3"
        initial={reduced ? false : { y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={reduced ? undefined : { y: 16, opacity: 0 }}
      >
        <div className="card-surface mx-auto flex max-w-2xl flex-col gap-3 p-3 shadow-[var(--shadow-lg)] sm:flex-row sm:items-center">
          <p className="min-w-0 flex-1 text-sm leading-snug text-[var(--color-ink)]">
            Installez QR Mawaki sur votre téléphone : gratuit, sans pub, fonctionne
            hors ligne
          </p>
          <div className="flex shrink-0 gap-2">
            <Button
              variant="secondary"
              className="px-3 py-2 text-xs"
              onClick={() => {
                dismissInstallBannerForWeek()
                setVisible(false)
              }}
            >
              Plus tard
            </Button>
            <Button
              className="px-3 py-2 text-xs"
              style={{ backgroundColor: '#5B5BF0' }}
              onClick={async () => {
                await triggerInstall()
              }}
            >
              <Download className="h-3.5 w-3.5" />
              Installer
            </Button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
