import {
  Aperture,
  Briefcase,
  Building2,
  FileText,
  Globe,
  Image,
  List,
  MessageCircle,
  Music,
  Share2,
  ThumbsUp,
  Type,
  Video,
  Wifi,
  type LucideIcon,
} from 'lucide-react'
import type { QrTypeId } from './types'

export interface QrTypeMeta {
  id: QrTypeId
  title: string
  subtitle: string
  icon: LucideIcon
  color: string
}

export const QR_TYPES: QrTypeMeta[] = [
  { id: 'website', title: 'Site web', subtitle: 'Lien vers une URL', icon: Globe, color: '#5B5BF0' },
  { id: 'pdf', title: 'PDF', subtitle: 'Lien vers un PDF en ligne', icon: FileText, color: '#dc2626' },
  { id: 'links', title: 'Liste de liens', subtitle: 'Partager plusieurs liens', icon: List, color: '#0891b2' },
  { id: 'vcard', title: 'vCard', subtitle: 'Carte de visite numérique', icon: Briefcase, color: '#7c3aed' },
  { id: 'business', title: 'Entreprise', subtitle: 'Infos sur votre activité', icon: Building2, color: '#0f766e' },
  { id: 'video', title: 'Vidéo', subtitle: 'Lien vers une vidéo', icon: Video, color: '#e11d48' },
  { id: 'images', title: 'Images', subtitle: 'Album ou galerie en ligne', icon: Image, color: '#ea580c' },
  { id: 'facebook', title: 'Facebook', subtitle: 'Page Facebook', icon: ThumbsUp, color: '#1877F2' },
  { id: 'instagram', title: 'Instagram', subtitle: 'Profil Instagram', icon: Aperture, color: '#E4405F' },
  { id: 'social', title: 'Réseaux sociaux', subtitle: 'Plusieurs liens sociaux', icon: Share2, color: '#db2777' },
  { id: 'whatsapp', title: 'WhatsApp', subtitle: 'Ouvre une conversation', icon: MessageCircle, color: '#25D366' },
  { id: 'mp3', title: 'MP3', subtitle: 'Lien vers un fichier audio', icon: Music, color: '#9333ea' },
  { id: 'text', title: 'Texte', subtitle: 'Texte libre', icon: Type, color: '#475569' },
  { id: 'wifi', title: 'Wi-Fi', subtitle: 'Connexion automatique', icon: Wifi, color: '#0284c7' },
]

export const LINK_HELP =
  'Collez le lien de partage de votre fichier (Google Drive, Dropbox…). Vérifiez que le lien est public.'

export function typeTitle(id: QrTypeId): string {
  return QR_TYPES.find((t) => t.id === id)?.title ?? id
}
