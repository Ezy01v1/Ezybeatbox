# EzyBeatbox

App web de música/beatbox: 6 personajes que "cantan" loops sincronizados al compás. Arrastras un sonido sobre un personaje y armas un beat por capas. Más adelante tendrá una _loop station_ y reconocimiento de beatbox.

> Estado: **Fases 0–5 y PWA completas.** Lo que falta: [`docs/PENDIENTES.md`](docs/PENDIENTES.md). Plan de fases en [`CLAUDE.md`](CLAUDE.md), arquitectura en [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), extensiones futuras en [`docs/EXTENSIONS.md`](docs/EXTENSIONS.md), formato de samples en [`docs/SAMPLES.md`](docs/SAMPLES.md) y pruebas manuales en [`docs/QA.md`](docs/QA.md).
>
> **Banco de pruebas del motor:** con `npm run dev`, abre `/harness.html`.

## Requisitos

- Node.js ≥ 22 (recomendado 24, ver `.nvmrc`)
- npm ≥ 10
- [ffmpeg](https://ffmpeg.org/) en el `PATH` (solo para `generate:placeholders`, Fase 1)

## Empezar

```bash
npm install
npm run dev
```

Abre la URL que imprime Vite (por defecto http://localhost:5173). Para probar en el celular dentro de la misma red: `npm run dev -- --host`.

## Scripts

| Script                          | Qué hace                                                                                          |
| ------------------------------- | ------------------------------------------------------------------------------------------------- |
| `npm run dev`                   | Servidor de desarrollo con HMR                                                                    |
| `npm run build`                 | Typecheck (`tsc -b`) + build de producción en `dist/`                                             |
| `npm run preview`               | Sirve el build de producción                                                                      |
| `npm test`                      | Pruebas (Vitest + Testing Library), una vez                                                       |
| `npm run test:watch`            | Pruebas en modo watch                                                                             |
| `npm run lint`                  | ESLint, sin warnings permitidos                                                                   |
| `npm run typecheck`             | Solo verificación de tipos                                                                        |
| `npm run format`                | Formatea con Prettier                                                                             |
| `npm run generate:placeholders` | Genera los samples placeholder del pack `boom-bap-01` (`--force` sobrescribe, `--wav` sin ffmpeg) |

## App instalable (PWA)

EzyBeatbox es una PWA: se puede instalar desde el navegador (en el celular, "Agregar a la pantalla de inicio") y **funciona sin conexión** después de la primera visita, porque precachea la app y el pack `boom-bap-01`.

- El service worker solo existe en el build de producción. Para probarlo:

  ```bash
  npm run build
  ```

  ```bash
  npm run preview
  ```

- Cuando hay una versión nueva, la app pregunta antes de recargar, para no cortar el beat.
- Los íconos se generan desde `public/icon.svg`:

  ```bash
  npm run generate:icons
  ```

## Stack

Vite · React 19 · TypeScript (strict) · Tailwind CSS v4 · Tone.js · Zustand · Zod · react-i18next · Vitest · ESLint + Prettier.

## Contenidos

El audio y el arte del repo son originales (generados por código o creados por el autor), salvo las grabaciones CC0 listadas en [`assets/samples/CREDITS.md`](assets/samples/CREDITS.md). No se aceptan samples ni imágenes con derechos de terceros.
