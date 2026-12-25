import { defineConfig } from 'vite'

// Deployed as a GitHub Pages *project* site, so every asset URL has to be
// prefixed with the repo name. Vite rewrites the absolute `/photos/...` and
// `/textures/...` refs in index.html and style.css at build time.
export default defineConfig({
  base: '/mango-animated-showcase/',
})
