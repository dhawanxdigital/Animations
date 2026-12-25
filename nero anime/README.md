# NÉRO

A premium **one-page, scroll-driven product site** for NÉRO single-origin dark chocolate — Vite + vanilla JS, no framework, no backend. Bold crimson hero, editorial feature sections, and refined GSAP animations.

## Run it

```bash
npm install
npm run dev       # Vite dev server with hot reload — open the printed URL
npm run build     # production build → dist/
npm run preview   # serve the built dist/
```

Requires Node 18+.

## Structure

```
index.html            # the page
nero.css              # styles (design tokens in :root)
nero.js               # GSAP animations + variety picker
public/               # served at the web root
  photos/nero/...     # product imagery (referenced as /photos/nero/...)
  textures/grain.png  # grain overlay
  favicon-nero.png
```

The only runtime dependency is **GSAP**. Fonts load from Google Fonts.
