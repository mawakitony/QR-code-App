import { ChevronDown, ClipboardPaste, Plus, Trash2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Button } from '../../../components/Button'
import { Select, TextArea, TextInput } from '../../../components/Input'
import { haptic } from '../../../lib/haptics'
import { COUNTRY_CODES } from '../countryCodes'
import { LINK_HELP } from '../typeMeta'
import type { LinkItem, QrFormState, QrTypeId } from '../types'

interface FormProps {
  form: QrFormState
  onChange: (patch: Partial<QrFormState>) => void
  autoFocus?: boolean
  fieldError?: string | null
}

function MoreOptions({ children, label = 'Plus d’options' }: { children: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="rounded-xl border border-[var(--color-border)]">
      <button
        type="button"
        className="flex min-h-12 w-full items-center justify-between gap-2 px-3 py-2 text-left text-base font-medium text-[var(--color-ink)]"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {label} {open ? '▴' : '▾'}
        <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      {open ? <div className="space-y-3 border-t border-[var(--color-border)] px-3 py-3">{children}</div> : null}
    </div>
  )
}

function PasteButton({ onPaste }: { onPaste: (value: string) => void }) {
  return (
    <button
      type="button"
      className="touch-target inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 text-sm font-semibold text-[var(--color-primary)]"
      aria-label="Coller depuis le presse-papiers"
      onClick={async () => {
        try {
          const text = await navigator.clipboard.readText()
          if (text) {
            onPaste(text.trim())
            haptic()
          }
        } catch {
          // clipboard denied
        }
      }}
    >
      <ClipboardPaste className="h-4 w-4" aria-hidden />
      Coller
    </button>
  )
}

function UrlField({
  id,
  label,
  value,
  onChange,
  showFileHelp,
  placeholder = 'https://…',
  autoFocus,
  error,
  withPaste,
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  showFileHelp?: boolean
  placeholder?: string
  autoFocus?: boolean
  error?: string | null
  withPaste?: boolean
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (autoFocus) inputRef.current?.focus()
  }, [autoFocus])

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-base font-medium text-[var(--color-ink)]">
        {label}
      </label>
      <div className="flex gap-2">
        <input
          ref={inputRef}
          id={id}
          type="url"
          inputMode="url"
          autoCapitalize="none"
          autoCorrect="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : `${id}-hint`}
          className="min-h-12 w-full flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] px-3 py-3 text-base text-[var(--color-ink)] placeholder:text-[var(--color-muted)]"
        />
        {withPaste ? <PasteButton onPaste={onChange} /> : null}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-sm text-[var(--color-danger)]">
          {error}
        </p>
      ) : (
        <p id={`${id}-hint`} className="text-sm text-[var(--color-muted)]">
          {showFileHelp
            ? LINK_HELP
            : 'https:// sera ajouté automatiquement si nécessaire.'}
        </p>
      )}
    </div>
  )
}

function LinksEditor({
  items,
  onChange,
  labelPrefix,
}: {
  items: LinkItem[]
  onChange: (items: LinkItem[]) => void
  labelPrefix: string
}) {
  const update = (id: string, patch: Partial<LinkItem>) => {
    onChange(items.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <div
          key={item.id}
          className="space-y-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-elevated)] p-3"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-base font-semibold">
              {labelPrefix} {index + 1}
            </p>
            {items.length > 1 ? (
              <button
                type="button"
                className="touch-target inline-flex items-center justify-center rounded-lg p-2 text-[var(--color-danger)]"
                aria-label={`Supprimer ${labelPrefix.toLowerCase()} ${index + 1}`}
                onClick={() => onChange(items.filter((entry) => entry.id !== item.id))}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <TextInput
            id={`${item.id}-label`}
            label="Nom"
            value={item.label}
            onChange={(e) => update(item.id, { label: e.target.value })}
            placeholder="Ex. Site, LinkedIn…"
          />
          <TextInput
            id={`${item.id}-url`}
            label="Lien"
            value={item.url}
            onChange={(e) => update(item.id, { url: e.target.value })}
            placeholder="https://…"
            inputMode="url"
            type="url"
          />
        </div>
      ))}
      <Button
        variant="secondary"
        fullWidth
        onClick={() =>
          onChange([...items, { id: crypto.randomUUID(), label: '', url: '' }])
        }
      >
        <Plus className="h-4 w-4" aria-hidden />
        Ajouter un lien
      </Button>
    </div>
  )
}

export function QrTypeForm({ type, form, onChange, autoFocus, fieldError }: FormProps & { type: QrTypeId }) {
  const focusKey = useId()

  switch (type) {
    case 'website':
      return (
        <UrlField
          id={`website-${focusKey}`}
          label="Lien du site"
          value={form.website}
          onChange={(website) => onChange({ website })}
          autoFocus={autoFocus}
          error={fieldError}
          withPaste
        />
      )
    case 'pdf':
      return (
        <UrlField
          id="pdf"
          label="Lien du PDF"
          value={form.pdf}
          onChange={(pdf) => onChange({ pdf })}
          showFileHelp
          autoFocus={autoFocus}
          error={fieldError}
          withPaste
        />
      )
    case 'video':
      return (
        <UrlField
          id="video"
          label="Lien de la vidéo"
          value={form.video}
          onChange={(video) => onChange({ video })}
          showFileHelp
          autoFocus={autoFocus}
          error={fieldError}
          withPaste
        />
      )
    case 'images':
      return (
        <UrlField
          id="images"
          label="Lien de la galerie"
          value={form.images}
          onChange={(images) => onChange({ images })}
          showFileHelp
          autoFocus={autoFocus}
          error={fieldError}
          withPaste
        />
      )
    case 'mp3':
      return (
        <UrlField
          id="mp3"
          label="Lien du fichier audio"
          value={form.mp3}
          onChange={(mp3) => onChange({ mp3 })}
          showFileHelp
          autoFocus={autoFocus}
          error={fieldError}
          withPaste
        />
      )
    case 'facebook':
      return (
        <TextInput
          id="facebook"
          label="Page Facebook"
          value={form.facebook}
          onChange={(e) => onChange({ facebook: e.target.value })}
          placeholder="Lien ou nom de la page"
          autoFocus={autoFocus}
          error={fieldError ?? undefined}
          hint="Collez le lien ou uniquement le nom de la page."
        />
      )
    case 'instagram':
      return (
        <TextInput
          id="instagram"
          label="Profil Instagram"
          value={form.instagram}
          onChange={(e) => onChange({ instagram: e.target.value })}
          placeholder="@utilisateur ou lien"
          autoFocus={autoFocus}
          error={fieldError ?? undefined}
          hint="Collez le lien ou uniquement le nom d’utilisateur."
        />
      )
    case 'text':
      return (
        <div className="space-y-2">
          <TextArea
            id="text"
            label="Votre texte"
            value={form.text}
            onChange={(e) => onChange({ text: e.target.value })}
            placeholder="Écrivez ici…"
            maxLength={2000}
            autoFocus={autoFocus}
            error={fieldError ?? undefined}
          />
          <p className="text-right text-sm text-[var(--color-muted)]">
            {form.text.length} / 2000
          </p>
        </div>
      )
    case 'wifi':
      return (
        <div className="space-y-3">
          <TextInput
            id="wifi-ssid"
            label="Nom du Wi-Fi"
            value={form.wifiSsid}
            onChange={(e) => onChange({ wifiSsid: e.target.value })}
            autoFocus={autoFocus}
            required
            error={fieldError ?? undefined}
            hint="Le nom exact de votre réseau, tel qu’il apparaît sur votre téléphone."
          />
          {form.wifiEncryption !== 'nopass' ? (
            <TextInput
              id="wifi-password"
              label="Mot de passe"
              type="text"
              value={form.wifiPassword}
              onChange={(e) => onChange({ wifiPassword: e.target.value })}
              autoComplete="off"
              hint="Laissez vide s’il n’y a pas de mot de passe."
            />
          ) : null}
          <MoreOptions>
            <Select
              id="wifi-encryption"
              label="Sécurité"
              value={form.wifiEncryption}
              onChange={(e) =>
                onChange({
                  wifiEncryption: e.target.value as QrFormState['wifiEncryption'],
                })
              }
              options={[
                { value: 'WPA', label: 'WPA / WPA2 (recommandé)' },
                { value: 'WEP', label: 'WEP' },
                { value: 'nopass', label: 'Sans mot de passe' },
              ]}
            />
            <label className="flex min-h-12 items-center gap-3 text-base">
              <input
                type="checkbox"
                className="h-5 w-5 accent-[var(--color-brand)]"
                checked={form.wifiHidden}
                onChange={(e) => onChange({ wifiHidden: e.target.checked })}
              />
              Réseau masqué
            </label>
          </MoreOptions>
        </div>
      )
    case 'whatsapp':
      return (
        <div className="space-y-3">
          <TextInput
            id="wa-number"
            label="Numéro de téléphone"
            value={form.whatsappNumber}
            onChange={(e) => onChange({ whatsappNumber: e.target.value })}
            inputMode="tel"
            type="tel"
            autoFocus={autoFocus}
            placeholder="90 00 00 00"
            error={fieldError ?? undefined}
            hint="Sans l’indicatif pays (choisissez-le dans Plus d’options)."
          />
          <TextArea
            id="wa-message"
            label="Message (optionnel)"
            value={form.whatsappMessage}
            onChange={(e) => onChange({ whatsappMessage: e.target.value })}
            placeholder="Bonjour…"
          />
          <MoreOptions>
            <Select
              id="wa-country"
              label="Indicatif pays"
              value={form.whatsappCountry}
              onChange={(e) => onChange({ whatsappCountry: e.target.value })}
              options={COUNTRY_CODES.map((c) => ({ value: c.value, label: c.label }))}
            />
          </MoreOptions>
        </div>
      )
    case 'vcard':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <TextInput
              id="v-first"
              label="Prénom"
              value={form.vcardFirstName}
              onChange={(e) => onChange({ vcardFirstName: e.target.value })}
              autoFocus={autoFocus}
              error={fieldError ?? undefined}
            />
            <TextInput
              id="v-last"
              label="Nom"
              value={form.vcardLastName}
              onChange={(e) => onChange({ vcardLastName: e.target.value })}
            />
          </div>
          <TextInput
            id="v-phone"
            label="Téléphone"
            value={form.vcardPhone}
            onChange={(e) => onChange({ vcardPhone: e.target.value })}
            inputMode="tel"
            type="tel"
          />
          <TextInput
            id="v-email"
            label="E-mail"
            type="email"
            value={form.vcardEmail}
            onChange={(e) => onChange({ vcardEmail: e.target.value })}
          />
          <MoreOptions>
            <TextInput
              id="v-org"
              label="Entreprise"
              value={form.vcardOrg}
              onChange={(e) => onChange({ vcardOrg: e.target.value })}
            />
            <TextInput
              id="v-title"
              label="Poste"
              value={form.vcardTitle}
              onChange={(e) => onChange({ vcardTitle: e.target.value })}
            />
            <TextInput
              id="v-phone2"
              label="Téléphone 2"
              value={form.vcardPhone2}
              onChange={(e) => onChange({ vcardPhone2: e.target.value })}
              inputMode="tel"
              type="tel"
            />
            <TextInput
              id="v-web"
              label="Site web"
              value={form.vcardWebsite}
              onChange={(e) => onChange({ vcardWebsite: e.target.value })}
              inputMode="url"
            />
            <TextArea
              id="v-address"
              label="Adresse"
              value={form.vcardAddress}
              onChange={(e) => onChange({ vcardAddress: e.target.value })}
            />
          </MoreOptions>
        </div>
      )
    case 'business':
      return (
        <div className="space-y-3">
          <TextInput
            id="b-name"
            label="Nom de l’entreprise"
            value={form.businessName}
            onChange={(e) => onChange({ businessName: e.target.value })}
            autoFocus={autoFocus}
            error={fieldError ?? undefined}
          />
          <TextInput
            id="b-phone"
            label="Téléphone"
            value={form.businessPhone}
            onChange={(e) => onChange({ businessPhone: e.target.value })}
            inputMode="tel"
            type="tel"
          />
          <TextInput
            id="b-web"
            label="Site web"
            value={form.businessWebsite}
            onChange={(e) => onChange({ businessWebsite: e.target.value })}
            inputMode="url"
          />
          <MoreOptions>
            <TextInput
              id="b-activity"
              label="Activité"
              value={form.businessActivity}
              onChange={(e) => onChange({ businessActivity: e.target.value })}
            />
            <TextInput
              id="b-email"
              label="E-mail"
              type="email"
              value={form.businessEmail}
              onChange={(e) => onChange({ businessEmail: e.target.value })}
            />
            <TextArea
              id="b-address"
              label="Adresse"
              value={form.businessAddress}
              onChange={(e) => onChange({ businessAddress: e.target.value })}
            />
            <TextArea
              id="b-hours"
              label="Horaires"
              value={form.businessHours}
              onChange={(e) => onChange({ businessHours: e.target.value })}
              placeholder="Lun–Ven 9h–18h"
            />
          </MoreOptions>
        </div>
      )
    case 'links':
      return (
        <LinksEditor
          items={form.links}
          onChange={(links) => onChange({ links })}
          labelPrefix="Lien"
        />
      )
    case 'social':
      return (
        <LinksEditor
          items={form.socialLinks}
          onChange={(socialLinks) => onChange({ socialLinks })}
          labelPrefix="Réseau"
        />
      )
    default:
      return null
  }
}
