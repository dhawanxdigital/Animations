# Blow Out The Candles

A birthday cake in a dark room, five lit candles, and one thing to do: **actually blow.**

The page listens through your microphone and turns your breath into physics. The flames bend away, gutter, fight back if you run out of air, and go out one by one — each leaving a wisp of smoke and a beat of ember at the wick. The room darkens as the light dies, then warms back up while "Happy Birthday" resolves out of the smoke a letter at a time.

**Live:** https://hasib41.github.io/blow-out-the-candles/

No microphone? No problem — **press and hold anywhere** and you get exactly the same film.

---

## Run it on your machine

You need [Node.js](https://nodejs.org) 20 or newer. Then, in a terminal:

```bash
git clone https://github.com/hasib41/blow-out-the-candles.git
cd blow-out-the-candles
npm install
npm run dev
```

Open the URL it prints (usually http://localhost:5173).

Other commands:

```bash
npm run build      # make the production files in dist/
npm run preview    # look at what you just built
```

## Why the microphone sometimes isn't offered

Browsers only allow microphone access on a **secure origin** — that means `https://` or `localhost`. Both the live link and `npm run dev` qualify.

If you build the site and open `dist/index.html` straight from your file manager, the address bar will say `file://`, which is not a secure origin, so the mic is unavailable and the page falls back to hold-to-blow. That's expected. Use `npm run preview` instead if you want the mic locally.

Your audio never leaves your device. It is read straight into the page, measured, and thrown away — nothing is recorded, stored, or uploaded. The microphone is released the moment the last candle goes out.

## How the breath detection works

Blowing is not simply "loud" — a page that goes out when you shout at it feels broken.

What actually separates a blow from a voice is that a blow is **turbulence**: a low rumble *and* a high hiss at the same time, with no tonal centre. Speech has the low band but very little 2–7 kHz. An "sss" sound has the high band but no rumble. So the page measures both:

- **low band** — 30–300 Hz
- **high band** — 2–7 kHz

and requires both together. Each is measured against a noise floor sampled from *your* room during the first moments after the mic opens, so a noisy kitchen and a silent bedroom behave the same.

One important detail: the browser's own voice processing is switched **off** (`noiseSuppression`, `echoCancellation`, `autoGainControl`). Noise suppression is designed to remove breath — leave it on and it deletes the exact signal we need.

## Notes

- **No dependencies.** Plain JavaScript, one `<canvas>`, and the Web Audio and Web Animations APIs. Vite is only used to bundle and to publish.
- **Works with a keyboard.** Tab to "or hold to blow" and hold <kbd>Space</kbd>.
- **Respects `prefers-reduced-motion`** — tells the same story as a still, with no animation.
- **Responsive**, including a phone held sideways: the cake is fitted to the space actually left between the caption and the buttons, so it never runs into them.
- **Deploys itself.** Pushing to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes `dist/` to GitHub Pages. In the repo's *Settings → Pages*, the source must be set to **GitHub Actions** (not "deploy from a branch") — serving the raw source would skip the build and the asset paths would be wrong.

## Licence

MIT — see [LICENSE](LICENSE).
