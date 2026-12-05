# QR Mawaki

Application web mobile (PWA) en français pour **générer des QR codes** et **scanner des documents en PDF**.

Tout tourne **100 % côté client** : aucun backend, aucune base de données, aucun compte. Rien n’est envoyé ni stocké sur un serveur.

## Fonctionnalités

- **Accueil** : actions rapides, onboarding (1ʳᵉ visite), splash, bannière d’installation PWA.
- **Créer un QR** : 14 types, assistant en 4 étapes, 12 modèles, couleurs/dégradés, formes, logos, cadres CTA, export PNG / SVG / PDF, partage.
- **Scanner en PDF** : photo ou import multi-images, recadrage + perspective, filtres, réorganisation, export A4/Lettre.
- **PWA** : installable, fonctionne hors ligne après la première visite (polices locales via `@fontsource`).
- **Thème** clair / sombre soigné (seules préférences mémorisées : thème + « onboarding vu »).

## Stack

- Vite + React + TypeScript + Tailwind CSS
- `vite-plugin-pwa`
- `qr-code-styling`
- `jsPDF`
- `heic2any` (conversion HEIC quand possible)

## Prérequis

- Node.js 20+ recommandé
- npm

## Installation

```bash
npm install
```

## Lancement local

```bash
npm run dev
```

Ouvrez l’URL affichée (souvent `http://localhost:5173`). Sur mobile, utilisez l’IP locale du PC pour tester caméra / partage / installation PWA (HTTPS ou localhost requis pour certaines APIs).

## Build de production

```bash
npm run build
npm run preview
```

Le dossier `dist/` contient l’app statique prête à déployer.

## Déploiement sur Vercel (gratuit)

1. Poussez le projet sur GitHub / GitLab / Bitbucket, ou importez le dossier.
2. Sur [vercel.com](https://vercel.com) : **Add New Project** → sélectionnez le dépôt.
3. Réglages :
   - **Framework Preset** : Vite
   - **Build Command** : `npm run build`
   - **Output Directory** : `dist`
4. Déployez. Aucune variable d’environnement n’est nécessaire.

En CLI :

```bash
npm i -g vercel
vercel
```

## Structure

```text
src/
  components/     # UI partagée (nav, boutons, thème…)
  features/qr/    # Générateur de QR
  features/scan/  # Scanner → PDF
  lib/            # Utilitaires (URL, partage, thème…)
```

## Confidentialité

Toutes les images, logos et contenus restent sur l’appareil. Les URL d’objets (`blob:`) sont révoquées après usage autant que possible.
