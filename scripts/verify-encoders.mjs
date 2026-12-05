import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { build } from 'esbuild'

const outfile = path.resolve('scripts/.tmp-encoders.js')

await build({
  entryPoints: ['src/features/qr/encoders.ts'],
  outfile,
  bundle: true,
  format: 'esm',
  platform: 'neutral',
  packages: 'external',
})

const mod = await import(pathToFileURL(outfile).href)
const { encodeQrPayload, validateQrForm } = mod

const base = {
  website: '',
  pdf: '',
  video: '',
  images: '',
  mp3: '',
  facebook: '',
  instagram: '',
  text: '',
  wifiSsid: '',
  wifiPassword: '',
  wifiEncryption: 'WPA',
  wifiHidden: false,
  whatsappCountry: '+228',
  whatsappNumber: '',
  whatsappMessage: '',
  vcardFirstName: '',
  vcardLastName: '',
  vcardOrg: '',
  vcardTitle: '',
  vcardPhone: '',
  vcardPhone2: '',
  vcardEmail: '',
  vcardWebsite: '',
  vcardAddress: '',
  businessName: '',
  businessActivity: '',
  businessPhone: '',
  businessEmail: '',
  businessWebsite: '',
  businessAddress: '',
  businessHours: '',
  links: [{ id: '1', label: '', url: '' }],
  socialLinks: [{ id: '1', label: '', url: '' }],
}

const tests = [
  {
    name: 'website',
    form: { ...base, website: 'example.com' },
    expect: 'https://example.com',
  },
  {
    name: 'pdf',
    form: { ...base, pdf: 'https://drive.google.com/file/d/abc' },
    expect: 'https://drive.google.com/file/d/abc',
  },
  {
    name: 'video',
    form: { ...base, video: 'youtube.com/watch?v=dQw4w9WgXcQ' },
    expect: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
  },
  {
    name: 'images',
    form: { ...base, images: 'https://photos.app.goo.gl/x' },
    expect: 'https://photos.app.goo.gl/x',
  },
  {
    name: 'mp3',
    form: { ...base, mp3: 'https://example.com/a.mp3' },
    expect: 'https://example.com/a.mp3',
  },
  {
    name: 'facebook',
    form: { ...base, facebook: 'mypage' },
    expect: 'https://www.facebook.com/mypage',
  },
  {
    name: 'instagram',
    form: { ...base, instagram: '@user' },
    expect: 'https://www.instagram.com/user',
  },
  {
    name: 'text',
    form: { ...base, text: 'Bonjour QR' },
    expect: 'Bonjour QR',
  },
  {
    name: 'wifi',
    form: {
      ...base,
      wifiSsid: 'Cafe;WiFi',
      wifiPassword: 'p@ss;1',
      wifiEncryption: 'WPA',
      wifiHidden: false,
    },
    expect: 'WIFI:T:WPA;S:Cafe\\;WiFi;P:p@ss\\;1;H:false;;',
  },
  {
    name: 'whatsapp',
    form: {
      ...base,
      whatsappCountry: '+228',
      whatsappNumber: '90 00 00 00',
      whatsappMessage: 'Bonjour',
    },
    expect: 'https://wa.me/22890000000?text=Bonjour',
  },
  {
    name: 'vcard',
    form: {
      ...base,
      vcardFirstName: 'Jane',
      vcardLastName: 'Doe',
      vcardPhone: '+22890000000',
      vcardEmail: 'jane@example.com',
    },
    includes: ['BEGIN:VCARD', 'VERSION:3.0', 'N:Doe;Jane;;;', 'FN:Jane Doe', 'END:VCARD'],
  },
  {
    name: 'business',
    form: {
      ...base,
      businessName: 'Boutique Kofi',
      businessActivity: 'Commerce',
      businessHours: 'Lun-Ven 9h-18h',
    },
    includes: ['ORG:Boutique Kofi', 'NOTE:Horaires : Lun-Ven 9h-18h', 'BEGIN:VCARD'],
  },
  {
    name: 'links',
    form: {
      ...base,
      links: [
        { id: '1', label: 'Site', url: 'example.com' },
        { id: '2', label: 'Blog', url: 'https://blog.example.com' },
      ],
    },
    includes: ['Liste de liens', 'Site : https://example.com', 'Blog : https://blog.example.com'],
  },
  {
    name: 'social',
    form: {
      ...base,
      socialLinks: [{ id: '1', label: 'X', url: 'https://x.com/me' }],
    },
    includes: ['Réseaux sociaux', 'X : https://x.com/me'],
  },
]

let failed = 0
for (const test of tests) {
  const payload = encodeQrPayload(test.name, test.form)
  const validation = validateQrForm(test.name, test.form)
  if (validation) {
    console.error(`FAIL ${test.name}: validation ${validation}`)
    failed += 1
    continue
  }
  if (test.expect && payload !== test.expect) {
    console.error(`FAIL ${test.name}:\n  got: ${payload}\n  exp: ${test.expect}`)
    failed += 1
    continue
  }
  if (test.includes) {
    const missing = test.includes.filter((part) => !payload.includes(part))
    if (missing.length) {
      console.error(`FAIL ${test.name}: missing ${missing.join(', ')}\n  payload: ${payload}`)
      failed += 1
      continue
    }
  }
  console.log(`OK ${test.name}`)
}

if (failed) {
  console.error(`\n${failed} test(s) failed`)
  process.exit(1)
}
console.log(`\nAll ${tests.length} QR payload types verified`)
