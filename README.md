# Faro de Trafalgar

Periódico digital de la comarca de La Janda (Cádiz): Vejer, Conil, Barbate, Zahara, Medina Sidonia y Benalup, más Cádiz CF y COAC. Dos ediciones al día, 8:00 y 16:00. Sitio estático con Astro, en español.

## Desarrollo

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # PNG→JPG + sitio estático en dist/
```

## Publicar una noticia

Cada artículo es un `.md` en `src/content/articles/` con el frontmatter que marca `EDITORIAL.md`. La cabecera cambia de aspecto por fechas en `src/data/cabeceras.json`.

## Despliegue

Cloudflare Pages, con el dominio `farodetrafalgar.com`: comando de build `npm run build`, directorio de salida `dist`.
