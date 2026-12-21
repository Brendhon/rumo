# front/

Angular web app, deployed as a static site (S3 + CloudFront). Design system: [`docs/design-system/MASTER.md`](docs/design-system/MASTER.md); token values: [`src/styles/tokens.css`](src/styles/tokens.css).

## Commands (from this folder)

```bash
npm ci                          # install exactly what package-lock.json pins
npm start                       # dev server on http://localhost:4200
npm run lint                    # ESLint (angular-eslint, template accessibility rules included)
npm test -- --watch=false       # unit tests (Vitest, through ng test); add --coverage for coverage/rumo/lcov.info
npm run build                   # production build, source language only (pt-BR), into dist/rumo/browser
npm run build:all               # one build per language: dist/rumo/browser/pt-BR and /en
npm run start:en                # dev server in English
npm run extract-i18n            # refresh src/locale/messages.json from the marked texts
```

`npm test` without `--watch=false` stays in watch mode.

## Styling

Tailwind utilities use the token names (`bg-bg-surface`, `text-text-secondary`, `rounded-lg`): `src/styles.css` maps them to the variables in `tokens.css` and removes Tailwind's default palette, so colors outside the design system do not exist. Fonts are bundled with `@fontsource` (no requests to third-party font servers).

## Languages

Source language: pt-BR; translations in `src/locale/messages.<lang>.json` (ADR 0008). Mark every visible text with a fixed ID (`i18n="@@area.name"` in templates, `` $localize`:@@area.name:text` `` in TypeScript), run `npm run extract-i18n`, then add the same ID to every `messages.<lang>.json`. A missing translation fails `npm run build:all`.

The build warns `Locale data for 'pt-BR' cannot be found. Using locale data for 'pt'`: expected, because in Unicode CLDR `pt` is Brazilian Portuguese (Portugal is `pt-PT`).
