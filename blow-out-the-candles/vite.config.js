import { defineConfig } from 'vite'

// Single-page site. index.html at the root is the entry; app.css and app.js sit
// beside it, and everything under public/ (just the favicon) is served from the
// web root as-is.
//
// `base` is the repo name because this ships to GitHub Pages as a *project*
// site at https://hasib41.github.io/blow-out-the-candles/. Every built asset —
// the hashed JS/CSS bundles and the favicon — is emitted with this prefix so it
// resolves under the sub-path instead of the domain root.
//
// Deploy is `npm run build` → dist/, published by the Pages Actions workflow in
// .github/workflows/deploy.yml. Publish the build, never the raw source.
export default defineConfig({
  base: '/blow-out-the-candles/',
})
