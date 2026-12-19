# AGENTS.md — Faro de Trafalgar

Periódico digital de la comarca de La Janda (Cádiz). Astro SSG, un solo idioma (ES). Hermano de HubPunk y Economía Chanante.

## Mandos

- `npm run build` → convierte PNG de `public/images/` a JPG (q82) y genera el sitio estático en `dist/`.
- `npm run dev` → servidor local en `http://localhost:4321`.
- No hay tests; la verificación es visual (navegador) + `astro build` sin errores.

## Mapa

- `src/ui.ts` — nombre, lema y las ocho secciones.
- `src/content.config.ts` — esquema zod de `articles`.
- `src/content/articles/*.md` — noticias. Reglas en `EDITORIAL.md`.
- `NOTICIAS_IDEAS.md` — ideas propuestas por el usuario; la automatización toma la primera pendiente.
- `src/data/cabeceras.json`, `src/lib/cabeceras.ts`, `src/lib/temas.ts` — cabecera personalizable por fechas.
- `src/data/efemerides.json`, `src/lib/efemerides.ts`, `src/pages/efemerides.astro` — efemérides fijas de La Janda y Cádiz, con fuente cada una; bloque «tal día como hoy» en portada.
- `src/components/Masthead.astro` y `src/components/Ornamento.astro` — cabecera, adornos y navegación.
- `public/brand/faro-og.jpg` — imagen por defecto para redes.
- `scripts/prepare-images.mjs` — PNG→JPG con pngjs + jpeg-js.

## Reglas duras

1. Español únicamente. Nada de rutas `[lang]` ni textos EN.
2. Datos y citas verificados en la misma ejecución; dos fuentes mínimo por artículo.
3. Las secciones son las ocho de `src/ui.ts`; no se añaden ni se renombran sin autorización.
4. La cabecera festiva se cambia en `src/data/cabeceras.json`, nunca en el CSS.
5. **Nunca push.** El usuario autoriza cada lote con «sube».
6. Secretos solo en la UI del servicio o en el Terminal del usuario. Placeholder `__GITHUB_TOKEN__` → parar y preguntar.
7. Commits con autor `Faro de Trafalgar <HubPunkMedia@gmail.com>`.
