import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'
import QRCode from 'qrcode'
import jsQR from 'jsqr'
import { PNG } from 'pngjs'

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

const form = {
  website: 'https://exemple.fr',
  pdf: 'https://exemple.fr/doc.pdf',
  video: 'https://youtu.be/abc123',
  images: 'https://exemple.fr/album',
  mp3: 'https://exemple.fr/son.mp3',
  facebook: 'ma-page',
  instagram: '@moncompte',
  text: 'Bonjour depuis QR & Scan',
  wifiSsid: 'ReseauTest',
  wifiPassword: 'MotDePasse!',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  whatsappCountry: '+228',
  whatsappNumber: '90123456',
  whatsappMessage: 'Hello',
  vcardFirstName: 'Koffi',
  vcardLastName: 'Amivi',
  vcardOrg: 'Tech',
  vcardTitle: 'Dev',
  vcardPhone: '+22890123456',
  vcardPhone2: '',
  vcardEmail: 'koffi@exemple.fr',
  vcardWebsite: 'exemple.fr',
  vcardAddress: 'Lomé',
  businessName: 'Atelier Nord',
  businessActivity: 'Couture',
  businessPhone: '+22890909090',
  businessEmail: 'atelier@exemple.fr',
  businessWebsite: 'atelier.exemple.fr',
  businessAddress: 'Lomé',
  businessHours: '9h-17h',
  links: [
    { id: '1', label: 'Site', url: 'exemple.fr' },
    { id: '2', label: 'Blog', url: 'https://blog.exemple.fr' },
  ],
  socialLinks: [{ id: '1', label: 'LinkedIn', url: 'https://linkedin.com/in/x' }],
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

async function roundtrip(payload) {
  const pngBuffer = await QRCode.toBuffer(payload, {
    type: 'png',
    errorCorrectionLevel: 'M',
    margin: 2,
    width: 320,
  })
  const png = PNG.sync.read(pngBuffer)
  const decoded = jsQR(new Uint8ClampedArray(png.data), png.width, png.height)
  return decoded?.data ?? null
}

let failed = 0
for (const type of types) {
  const payload = encodeQrPayload(type, form)
  const decoded = await roundtrip(payload)
  if (decoded !== payload) {
    console.error(`FAIL ${type}`)
    console.error(' payload:', payload.slice(0, 120))
    console.error(' decoded:', decoded?.slice(0, 120))
    failed += 1
  } else {
    console.log(`SCAN OK ${type}`)
  }
}

if (failed) {
  console.error(`\n${failed} échec(s)`)
  process.exit(1)
}
console.log(`\n${types.length}/14 types générés puis rescannés avec succès (simulation téléphone)`)
