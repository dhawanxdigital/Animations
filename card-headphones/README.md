# HALO — Animated 3D Product Cards

Three headphone product cards that tilt in 3D under the cursor, catch a moving glare, pulse
sound-wave ripples on hover, and carry a magnetic **Buy** button. Dark and light themes.
Built with plain HTML, CSS and JavaScript — **no build step, no framework, no npm install.**

![HALO cards](images/preview.png)

## Quick start

Clone it and open the file. That's the whole setup:

```bash
git clone https://github.com/<your-username>/halo-headphones.git
cd halo-headphones
open index.html          # macOS  (Linux: xdg-open · Windows: start)
```

It works straight off the filesystem because every dependency is vendored in this repo.

If you'd rather serve it over HTTP (recommended — it's what a real host does):

```bash
python3 -m http.server 8000     # then visit http://localhost:8000
# or: npx serve
```

## Deploying

It's a static site, so anything that serves files will host it. For **GitHub Pages**:
push the repo, then go to *Settings → Pages* and set **Source: Deploy from a branch**,
**Branch: `main` / `(root)`**. Nothing to build.

Netlify, Vercel, Cloudflare Pages: drag the folder in, leave the build command empty and the
publish directory as the repo root.

## What's in here

```
index.html                 markup for the three cards
style.css                  all styling, theming and CSS keyframe motion
script.js                  entrance animation, tilt init, theme toggle, magnetic button
images/                    product cutouts (transparent PNG)
vendor/
  gsap.min.js              animation library
  vanilla-tilt.min.js      3D tilt + glare
  README.md                versions, sources and licenses of the above
```

## How it works

- **CSS does the ambient motion.** The rotating light ring, breathing glow, floating product,
  EQ bars and hover ripples are pure CSS keyframes — no JS runs while the page idles.
- **GSAP does the entrance.** Cards fly in staggered with a 3D rotation, then GSAP clears its
  own transforms (`clearProps`) and hands each card over to VanillaTilt, so the two libraries
  never fight over the same `transform`.
- **The Buy button is magnetic.** The pointer tween moves the *inner label*, not the button, so
  it can't collide with the card's 3D transform or the button's own `translateZ`.
- Everything animates only `transform` and `opacity` — the two properties the browser can move
  on the compositor without re-laying-out the page.
- `prefers-reduced-motion: reduce` disables the entrance, the tilt and every looping animation.

## Customizing

**Colors.** The three accents are variables at the top of `style.css`:

```css
:root {
  --amber:  #ff8a3d;
  --violet: #6c5ce7;
  --mint:   #1dd3b0;
}
```

A card picks one with `data-accent="amber|violet|mint"`, and everything tinted on that card —
border, glow, ring, ripples, price, stars, Buy button — follows from it.

**Adding a card.** Copy an `<article class="card">` block in `index.html`, bump the `--i` index,
point `<img>` at your own cutout, and give it a `data-accent`. To introduce a *new* accent color,
add the variable and one line next to its siblings in `style.css`:

```css
.card[data-accent="rose"] { --accent: var(--rose); }
```

`script.js` picks up new cards automatically — it queries `.card` at load.

**Tilt feel.** The `VanillaTilt.init` options in `script.js` — `max` (tilt angle), `speed`,
`scale`, `max-glare`.

## Notes

- Fonts (Poppins, Space Grotesk) load from Google Fonts. Offline, the page falls back to the
  system sans-serif and everything else still works.
- The product images are AI-generated renders, background-removed. Swap in your own product
  cutouts — transparent PNG, roughly 3:4, around 500 px wide.

## Credits & licenses

The code in this repository is MIT licensed — see [LICENSE](LICENSE).

Bundled third-party libraries keep their own licenses, documented in
[vendor/README.md](vendor/README.md):

- [GSAP](https://gsap.com) 3.15.0 — GreenSock Standard License
- [VanillaTilt.js](https://micku7zu.github.io/vanilla-tilt.js/) 1.8.1 — MIT
