import { AnimatePresence, motion } from 'framer-motion'
import { prefersReducedMotion } from '../lib/motion'
import { Button } from './Button'

interface ConfirmDialogProps {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Abandonner',
  cancelLabel = 'Continuer',
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const reduced = prefersReducedMotion()

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-4 sm:items-center"
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={reduced ? undefined : { opacity: 0 }}
          role="presentation"
          onClick={onCancel}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-desc"
            className="card-surface w-full max-w-sm p-5 shadow-[var(--shadow-lg)]"
            initial={reduced ? false : { y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduced ? undefined : { y: 16, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="confirm-title" className="font-display text-lg font-bold">
              {title}
            </h2>
            <p id="confirm-desc" className="mt-2 text-sm text-[var(--color-muted)]">
              {message}
            </p>
            <div className="mt-5 flex flex-col gap-2">
              <Button variant="danger" fullWidth onClick={onConfirm}>
                {confirmLabel}
              </Button>
              <Button variant="secondary" fullWidth onClick={onCancel}>
                {cancelLabel}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}
