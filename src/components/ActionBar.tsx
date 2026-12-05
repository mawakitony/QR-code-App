import type { ReactNode } from 'react'

interface ActionBarProps {
  children: ReactNode
  className?: string
}

/** Fixed primary action strip above the tab bar. */
export function ActionBar({ children, className = '' }: ActionBarProps) {
  return (
    <div
      className={`safe-bottom fixed inset-x-0 bottom-16 z-[35] border-t border-[var(--color-border)] bg-[var(--color-surface-elevated)]/95 px-3 pt-2 backdrop-blur-md ${className}`}
      style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
    >
      <div className="mx-auto flex max-w-2xl items-stretch gap-2">{children}</div>
    </div>
  )
}

interface PrimaryActionProps {
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  done?: boolean
  type?: 'button' | 'submit'
  className?: string
  'aria-label'?: string
}

export function PrimaryAction({
  children,
  onClick,
  disabled,
  done,
  type = 'button',
  className = '',
  'aria-label': ariaLabel,
}: PrimaryActionProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`inline-flex h-14 min-h-14 flex-1 items-center justify-center gap-2 rounded-[var(--radius-md)] px-4 text-base font-semibold text-white shadow-[var(--shadow-md)] transition active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 ${
        done ? 'bg-[var(--color-success)]' : ''
      } ${className}`}
      style={done ? undefined : { backgroundColor: '#5B5BF0' }}
    >
      {children}
    </button>
  )
}
