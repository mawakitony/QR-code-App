import { Plus, Trash2 } from 'lucide-react'
import { Button } from '../../../components/Button'
import { Select, TextArea, TextInput } from '../../../components/Input'
import { COUNTRY_CODES } from '../countryCodes'
import { LINK_HELP } from '../typeMeta'
import type { LinkItem, QrFormState, QrTypeId } from '../types'

interface FormProps {
  form: QrFormState
  onChange: (patch: Partial<QrFormState>) => void
}

function UrlField({
  id,
  label,
  value,
  onChange,
  showFileHelp,
  placeholder = 'https://…',
}: {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  showFileHelp?: boolean
  placeholder?: string
}) {
  return (
    <TextInput
      id={id}
      label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      inputMode="url"
      autoCapitalize="none"
      autoCorrect="off"
      hint={
        showFileHelp ? (
          LINK_HELP
        ) : (
          'https:// sera ajouté automatiquement si nécessaire.'
        )
      }
    />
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
            <p className="text-sm font-semibold">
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
            label="Libellé"
            value={item.label}
            onChange={(e) => update(item.id, { label: e.target.value })}
            placeholder="Ex. Site, LinkedIn…"
          />
          <TextInput
            id={`${item.id}-url`}
            label="URL"
            value={item.url}
            onChange={(e) => update(item.id, { url: e.target.value })}
            placeholder="https://…"
            inputMode="url"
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

export function QrTypeForm({ type, form, onChange }: FormProps & { type: QrTypeId }) {
  switch (type) {
    case 'website':
      return (
        <UrlField
          id="website"
          label="URL du site"
          value={form.website}
          onChange={(website) => onChange({ website })}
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
        />
      )
    case 'facebook':
      return (
        <TextInput
          id="facebook"
          label="Page Facebook"
          value={form.facebook}
          onChange={(e) => onChange({ facebook: e.target.value })}
          placeholder="URL ou nom d’utilisateur"
          hint="Collez l’URL ou uniquement le nom de la page."
        />
      )
    case 'instagram':
      return (
        <TextInput
          id="instagram"
          label="Profil Instagram"
          value={form.instagram}
          onChange={(e) => onChange({ instagram: e.target.value })}
          placeholder="@utilisateur ou URL"
          hint="Collez l’URL ou uniquement le nom d’utilisateur."
        />
      )
    case 'text':
      return (
        <div className="space-y-2">
          <TextArea
            id="text"
            label="Texte"
            value={form.text}
            onChange={(e) => onChange({ text: e.target.value })}
            placeholder="Saisissez votre texte…"
            maxLength={2000}
          />
          <p className="text-right text-xs text-[var(--color-muted)]">
            {form.text.length} / 2000
          </p>
        </div>
      )
    case 'wifi':
      return (
        <div className="space-y-3">
          <TextInput
            id="wifi-ssid"
            label="Nom du réseau (SSID)"
            value={form.wifiSsid}
            onChange={(e) => onChange({ wifiSsid: e.target.value })}
            required
          />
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
              { value: 'WPA', label: 'WPA / WPA2' },
              { value: 'WEP', label: 'WEP' },
              { value: 'nopass', label: 'Aucune' },
            ]}
          />
          {form.wifiEncryption !== 'nopass' ? (
            <TextInput
              id="wifi-password"
              label="Mot de passe"
              type="text"
              value={form.wifiPassword}
              onChange={(e) => onChange({ wifiPassword: e.target.value })}
              autoComplete="off"
            />
          ) : null}
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input
              type="checkbox"
              className="h-5 w-5 accent-[var(--color-brand)]"
              checked={form.wifiHidden}
              onChange={(e) => onChange({ wifiHidden: e.target.checked })}
            />
            Réseau masqué
          </label>
        </div>
      )
    case 'whatsapp':
      return (
        <div className="space-y-3">
          <Select
            id="wa-country"
            label="Indicatif pays"
            value={form.whatsappCountry}
            onChange={(e) => onChange({ whatsappCountry: e.target.value })}
            options={COUNTRY_CODES.map((c) => ({ value: c.value, label: c.label }))}
          />
          <TextInput
            id="wa-number"
            label="Numéro"
            value={form.whatsappNumber}
            onChange={(e) => onChange({ whatsappNumber: e.target.value })}
            inputMode="tel"
            placeholder="90 00 00 00"
            hint="Sans l’indicatif pays."
          />
          <TextArea
            id="wa-message"
            label="Message prérempli (optionnel)"
            value={form.whatsappMessage}
            onChange={(e) => onChange({ whatsappMessage: e.target.value })}
            placeholder="Bonjour…"
          />
        </div>
      )
    case 'vcard':
      return (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <TextInput
              id="v-first"
              label="Prénom"
              value={form.vcardFirstName}
              onChange={(e) => onChange({ vcardFirstName: e.target.value })}
            />
            <TextInput
              id="v-last"
              label="Nom"
              value={form.vcardLastName}
              onChange={(e) => onChange({ vcardLastName: e.target.value })}
            />
          </div>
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
            id="v-phone"
            label="Téléphone"
            value={form.vcardPhone}
            onChange={(e) => onChange({ vcardPhone: e.target.value })}
            inputMode="tel"
          />
          <TextInput
            id="v-phone2"
            label="Téléphone 2"
            value={form.vcardPhone2}
            onChange={(e) => onChange({ vcardPhone2: e.target.value })}
            inputMode="tel"
          />
          <TextInput
            id="v-email"
            label="E-mail"
            type="email"
            value={form.vcardEmail}
            onChange={(e) => onChange({ vcardEmail: e.target.value })}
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
          />
          <TextInput
            id="b-activity"
            label="Activité"
            value={form.businessActivity}
            onChange={(e) => onChange({ businessActivity: e.target.value })}
          />
          <TextInput
            id="b-phone"
            label="Téléphone"
            value={form.businessPhone}
            onChange={(e) => onChange({ businessPhone: e.target.value })}
            inputMode="tel"
          />
          <TextInput
            id="b-email"
            label="E-mail"
            type="email"
            value={form.businessEmail}
            onChange={(e) => onChange({ businessEmail: e.target.value })}
          />
          <TextInput
            id="b-web"
            label="Site web"
            value={form.businessWebsite}
            onChange={(e) => onChange({ businessWebsite: e.target.value })}
            inputMode="url"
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
