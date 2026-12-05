import { Share, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { BrandLogo } from './BrandLogo'
import { Button } from './Button'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

function isIos(): boolean {
  if (typeof navigator === 'undefined') return false
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
}

function isStandalone(): boolean {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    // @ts-expect-error iOS Safari
    Boolean(navigator.standalone)
  )
}

export function InstallBanner() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null)
  const [hidden, setHidden] = useState(false)
  const [iosHint, setIosHint] = useState(false)

  useEffect(() => {
    if (isStandalone()) return
    if (isIos()) {
      setIosHint(true)
      return
    }
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferred(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (hidden || isStandalone()) return null
  if (!deferred && !iosHint) return null

  return (
    <div className="card-surface mx-auto mb-3 flex max-w-2xl items-start gap-3 p-3">
      <BrandLogo className="mt-0.5 h-11 w-11 shrink-0" decorative />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">Installer l’application</p>
        {iosHint ? (
          <p className="mt-1 text-xs leading-relaxed text-[var(--color-muted)]">
            Sur iPhone : touchez <Share className="inline h-3.5 w-3.5" /> Partager puis « Sur l’écran
            d’accueil ».
          </p>
        ) : (
          <p className="mt-1 text-xs text-[var(--color-muted)]">
            Ajoutez QR Mawaki à votre écran d’accueil pour un usage hors ligne.
          </p>
        )}
        {deferred ? (
          <Button
            className="mt-2"
            onClick={async () => {
              await deferred.prompt()
              setDeferred(null)
              setHidden(true)
            }}
          >
            Installer
          </Button>
        ) : null}
      </div>
      <button
        type="button"
        className="touch-target rounded-lg p-1 text-[var(--color-muted)]"
        aria-label="Masquer"
        onClick={() => setHidden(true)}
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  )
}
