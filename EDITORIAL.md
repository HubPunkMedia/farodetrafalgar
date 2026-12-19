# EDITORIAL.md — Faro de Trafalgar

Periódico digital de la comarca de La Janda (Cádiz), en **español únicamente**. Cubre Vejer, Conil, Barbate, Zahara, Medina Sidonia y Benalup, y tiene dos secciones propias: Cádiz CF y COAC.

## Regla de oro por ejecución (automatización, 8:00 y 16:00)

1. **Un (1) artículo nuevo por ejecución**, en español. Las ejecuciones son a las **08:00 y a las 16:00** (hora de Madrid).
2. Cuerpo de **700–1000 palabras** (sin contar frontmatter ni fuentes).
3. **Dos (2) fuentes reales mínimo**, verificadas con WebFetch o búsqueda en la misma ejecución. Prohibido inventar URLs, cifras, citas o declaraciones. Si un dato no se puede verificar, no se escribe.
4. Cifras con coma decimal española y punto de millar. Fechas en formato español.
5. Tono periodístico y sobrio: titular con el dato; entradilla clara; subtítulos `##`; cierre con lo que queda por confirmar o la próxima fecha clave.
6. La sección (`seccion`) es una de las ocho de `src/ui.ts`; no se inventa ninguna otra.
7. **Cabeceras de evento:** si la ejecución coincide con una fiesta o evento de la comarca, añade su rango de fechas a `src/data/cabeceras.json` en el mismo commit. No se toca el código de los temas.
8. No hay tira diaria ni viñeta: no se crea ningún JSON diario. Las efemérides son fijas (`src/data/efemerides.json`) y no se generan ni se tocan en cada ejecución.
9. **Ideas propuestas:** lee `NOTICIAS_IDEAS.md` en la raíz del repo. Si hay líneas `- [ ]` en «Pendientes», usa la PRIMERA como tema de esta ejecución solo si sigue siendo un desarrollo verificable y reciente (≤ 7 días) y encaja en una de las ocho secciones; si no lo es, sáltala y pasa a la siguiente. En el mismo commit muévela a «Usadas» como `- [x] <YYYY-MM-DD> — <tema>`. Si no hay pendientes, elige tema como siempre. No borres ni reordenes el resto.

## Archivo y frontmatter (exacto)

Ruta: `src/content/articles/<slug>.md` — slug en kebab-case y descriptivo (`vejer-obras-plaza-ayuntamiento`, `cadiz-cf-partido-sabado`).

```yaml
---
title: 'Titular con el dato principal'
description: 'Entradilla de 1–2 frases.'
pubDate: 2026-12-18T07:00:00Z
seccion: vejer
image: /images/<slug>.jpg
imageAlt: 'Descripción de la imagen para lectores de pantalla.'
sources:
  - title: 'Nombre del medio o institución'
    url: 'https://…'
  - title: 'Segunda fuente'
    url: 'https://…'
draft: false
---
```

- `seccion`: una de `vejer`, `conil`, `barbate`, `zahara`, `medina-sidonia`, `benalup`, `cadiz-cf`, `coac`.
- `pubDate`: ISO UTC de la ejecución. 08:00 Madrid son las 07:00Z en horario de invierno y las 06:00Z en verano; 16:00 Madrid son las 15:00Z o las 14:00Z. La portada ordena por hora.
- `updatedDate`: opcional, solo si se corrige o amplía un artículo existente.

## Imagen de portada del artículo

- Generar PNG **1536x1024** en `public/images/<slug>.png`; el build (`scripts/prepare-images.mjs`) lo convierte a `<slug>.jpg` (q82). El frontmatter apunta al `.jpg`.
- Estilo: **ilustración editorial en grabado moderno** (rayado fino, papel cálido, tinta azul atlántico, un solo acento coral), con una metáfora visual del tema. **Sin texto ni letras.**
- Verificar la imagen con Read antes de darla por buena.

## Cabeceras por evento

`src/data/cabeceras.json` decide el aspecto de la cabecera por fechas (hora de Madrid):

```json
{
  "porDefecto": { "tema": "estandar" },
  "eventos": [
    {
      "desde": "2027-04-24",
      "hasta": "2027-05-02",
      "tema": "primavera",
      "motivo": "Fiesta de Primavera de Vejer"
    }
  ]
}
```

- Temas disponibles: `estandar`, `primavera`, `feria`, `carnaval`, `navidad` (definidos en `src/lib/temas.ts`).
- Cada tema cambia color, adorno y motivo en texto; la tipografía y las secciones no cambian nunca.
- Si dos eventos se solapan, gana el primero de la lista.

## Git y publicación

- Autor de commit: `Faro de Trafalgar <HubPunkMedia@gmail.com>`.
- **Sesión local (chat):** commits locales; el push lo autoriza el usuario diciendo «sube». Hasta entonces, nada sale del equipo.
- **Automatización cloud (redactor):** mensaje de commit `content: <slug>`. Tras pasar el build: `git pull --rebase origin main` (reintentar una vez si falla) y `git push origin main` con el PAT pegado en la UI de Automations. Solo se añaden el artículo nuevo y su imagen.
- Si aparece el placeholder `__GITHUB_TOKEN__` en cualquier script o URL: **parar** y pedir al usuario que pegue el token real en la UI del servicio correspondiente. Nunca escribir secretos en el repo ni en el chat.
