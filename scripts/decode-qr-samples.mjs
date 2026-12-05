/**
 * Génère un QR pour chaque type et le décode (simulation d'un scan téléphone).
 */
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import jsQR from 'jsqr'
import QRCodeStyling from 'qr-code-styling'
import { JSDOM } from 'jsdom'

const require = createRequire(import.meta.url)

// Polyfill minimal DOM for qr-code-styling in Node
const dom = new JSDOM('<!DOCTYPE html><html><body></body></html>', {
  pretendToBeVisual: true,
  resources: 'usable',
})
globalThis.window = dom.window
globalThis.document = dom.window.document
globalThis.HTMLCanvasElement = dom.window.HTMLCanvasElement
globalThis.HTMLImageElement = dom.window.HTMLImageElement
globalThis.Image = dom.window.Image
globalThis.HTMLElement = dom.window.HTMLElement
globalThis.Node = dom.window.Node

const outfile = path.resolve('scripts/.tmp-encoders.js')
await build({
  entryPoints: ['src/features/qr/encoders.ts'],
  outfile,
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  packages: 'external',
})
const { encodeQrPayload } = await import(pathToFileURL(outfile).href)

const base = {
  website: 'https://qr-scan.example',
  pdf: 'https://example.com/doc.pdf',
  video: 'https://youtu.be/dQw4w9WgXcQ',
  images: 'https://example.com/gallery',
  mp3: 'https://example.com/track.mp3',
  facebook: 'qrscanpage',
  instagram: 'qrscan',
  text: 'Texte de test QR & Scan',
  wifiSsid: 'Maison',
  wifiPassword: 'secret123',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  whatsappCountry: '+228',
  whatsappNumber: '90123456',
  whatsappMessage: 'Salut',
  vcardFirstName: 'Afi',
  vcardLastName: 'Mensah',
  vcardOrg: 'Studio',
  vcardTitle: 'Design',
  vcardPhone: '+22890123456',
  vcardPhone2: '',
  vcardEmail: 'afi@example.com',
  vcardWebsite: 'https://example.com',
  vcardAddress: 'Lomé',
  businessName: 'Café Lomé',
  businessActivity: 'Café',
  businessPhone: '+22890111111',
  businessEmail: 'cafe@example.com',
  businessWebsite: 'https://cafe.example',
  businessAddress: 'Lomé',
  businessHours: '8h-20h',
  links: [{ id: '1', label: 'Site', url: 'https://example.com' }],
  socialLinks: [{ id: '1', label: 'IG', url: 'https://instagram.com/x' }],
}

const types = [
  'website',
  'pdf',
  'links',
  'vcard',
  'business',
  'video',
  'images',
  'facebook',
  'instagram',
  'social',
  'whatsapp',
  'mp3',
  'text',
  'wifi',
]

async function makePng(data) {
  const qr = new QRCodeStyling({
    width: 300,
    height: 300,
    type: 'canvas',
    data,
    margin: 8,
    dotsOptions: { color: '#000000', type: 'square' },
    backgroundOptions: { color: '#ffffff' },
  })
  const blob = await qr.getRawData('png')
  if (!blob) throw new Error('no blob')
  return Buffer.from(await blob.arrayBuffer())
}

let failed = 0
for (const type of types) {
  const payload = encodeQrPayload(type, base)
  try {
    const png = await makePng(payload)
    const img = await loadImage(png)
    const canvas = createCanvas(img.width, img.height)
    const ctx = canvas.getContext('2d')
    ctx.drawImage(img, 0, 0)
    const imageData = ctx.getImageData(0, 0, img.width, img.height)
    const decoded = jsQR(imageData.data, imageData.width, imageData.height)
    if (!decoded) {
      console.error(`FAIL ${type}: QR non décodable`)
      failed += 1
      continue
    }
    if (decoded.data !== payload) {
      console.error(`FAIL ${type}: contenu différent`)
      console.error('  expected starts:', payload.slice(0, 80))
      console.error('  decoded starts:', decoded.data.slice(0, 80))
      failed += 1
      continue
    }
    console.log(`SCAN OK ${type} (${payload.length} car.)`)
  } catch (error) {
    console.error(`FAIL ${type}:`, error.message)
    failed += 1
  }
}

if (failed) process.exit(1)
console.log(`\n${types.length} QR types générés et rescannés avec succès`)
