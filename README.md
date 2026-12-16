# DAFT-LAB // SYSTEM OS v1.97

Portfolio de **Rubén Tapia Mateos** — Fullstack Developer .NET · React · IA.
Un "sistema operativo pirata de 1997" hecho con React + TypeScript + Tailwind CSS v4 + Framer Motion + React Three Fiber, 100% estático y listo para GitHub Pages.

## Arrancar

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
npm run typecheck
```

## Editar el contenido

Todo el contenido vive en **`src/data/portfolioData.ts`** (textos bilingües `{ es, en }`).
Busca `MOCK` para ver lo que todavía son datos de ejemplo (empresas, proyectos, formación).

- **CV en PDF**: copia el archivo a `public/cv/` y pon la ruta en `contact.cvUrl`.
- **Asistente IA** (`DAFT_AI_ASSISTANT.BAT`): motor local en `src/data/knowledgeBase.ts`. Las respuestas se generan a partir de `portfolioData.ts`; para nuevas preguntas añade una intención con sus palabras clave.
- **Secciones** (nombre, color del visor 3D): `src/data/sections.ts`.

## Estructura

```
public/assets/            fotos, hoja de sprites y UI kit (optimizados para web)
public/assets/sprites/    sprites individuales recortados (robots plateado/dorado, iconos)
public/assets/ui/         insignias y cabezas del asistente recortadas del UI kit
design/source/            imágenes originales a resolución completa (no se publican)
scripts/                  recortadores de sprites (Python + Pillow + NumPy)
src/audio/                motor French House con Web Audio API (0 KB de MP3)
src/components/           ventanas, visor 3D, asistente, Winamp, navegación
src/components/sections/  ABOUT · PROJECTS_97 · EXPERIENCE_LOG · SKILLS_RACK · CERTIFICATIONS_CD · CONTACT
src/data/                 datos del portfolio, secciones y base de conocimiento
src/i18n/                 contexto de idioma ES/EN
```

Volver a recortar sprites tras cambiar las imágenes de `design/source/`:

```bash
python scripts/slice_sprites.py
python scripts/slice_ui_kit.py
python scripts/slice_helmet.py   # casco: design/source/helmet-yaw.jpg + helmet-pitch.jpg -> public/assets/helmet + src/data/helmetFrames.ts
```

## Desplegar en GitHub Pages

1. Crea el repositorio (p. ej. `rtapiamateos.github.io` para que quede en la raíz, o cualquier otro nombre).
2. Sube el código a la rama `main`.
3. En GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Cada push a `main` ejecuta `.github/workflows/deploy.yml` y publica `dist/`.

`vite.config.ts` usa `base: './'`, así que funciona tanto en `usuario.github.io` como en `usuario.github.io/repo`.

## Atajos

- Teclas **1–6**: cambiar de sección.
- **REBOOT** (barra superior): volver a ver la BIOS.
- **Flip Diskette** en _Sobre mí_: alterna la foto del estudio y la foto formal.
