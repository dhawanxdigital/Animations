# MANGOO 🥭

A premium **one-page, scroll-driven product site** — a single continuous
"ad-film" where one hero mango persists, travels, and transforms as you scroll,
through pinned, scroll-scrubbed scenes.

Built with **Vite + vanilla JS** (no framework, no backend) and animated with
**GSAP** (ScrollTrigger) + **Lenis** smooth scroll.

## Run it locally

You need [Node.js](https://nodejs.org) (v18+). Then:

```bash
npm install      # install dependencies (gsap, lenis, vite)
npm run dev      # start the dev server — open the printed http://localhost URL
```

## Build for production

```bash
npm run build    # outputs a static site to dist/
npm run preview  # serve the built dist/ locally to check it
```

The `dist/` folder is a plain static site — deploy it to GitHub Pages, Netlify,
Vercel, or any static host.

## Project structure

```
index.html        # markup for every section (hero, cinema, story, varieties…)
main.js           # all animation logic (GSAP timelines, ScrollTrigger pins, Lenis)
style.css         # design tokens + styles, sections mirror the HTML order
public/           # static assets, served from the web root
  photos/mango/   # product + scenic photography
  textures/       # grain overlay
  favicon.png
```

## Notes

- Animations respect `prefers-reduced-motion` — reduced motion gets simple fades
  instead of the pinned, scrubbed scenes.
- Fonts (Anton + Instrument Sans) load from Google Fonts, so the first load
  needs an internet connection.

## License

MIT
