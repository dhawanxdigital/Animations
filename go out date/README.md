# Will You Go Out With Me? 💖

A cute, single‑page "will you go out with me?" card. The **Yes** button grows,
the **No** button runs away whenever you get close, and saying yes celebrates
with a "Yay! It's a date! 💖".

Built with plain **HTML, CSS & JavaScript** — no framework, no build step, no
dependencies.

## Run it

It's a static site — serve the folder with any local web server, then open the
printed URL:

```bash
npx serve .
# or
python3 -m http.server
```

In VS Code, the **Live Server** extension also works (right‑click
`index.html` → "Open with Live Server").

> Tip: open it through a server, not by double‑clicking the file. Modern
> browsers block ES‑module scripts loaded from `file://`, so the buttons won't
> work that way.

## Project structure

```
.
├── index.html      # markup
├── valentine.css   # styles (the runaway-button states, the card, etc.)
├── valentine.js    # the runaway-No logic + a "say yes" reveal
├── photos/         # the GIFs
│   ├── ask.gif
│   └── yay.gif
└── record.html     # optional: a code-reel recorder page (see below)
```

## How it works

- The **No** button dodges to a random spot — on `mouseover` (desktop) and on
  `click`/tap (mobile) — moving only with `transform` so there's no layout
  thrash. It stays inside the viewport.
- Pressing **Yes** hides the question and reveals the success card.
- A `prefers-reduced-motion` fork disables the chase for motion‑sensitive users.

## Optional: the recorder

The page can self‑play for screen recordings. Load it with `?record` and call
`window.start()` — a scripted on‑screen cursor chases the No button, then clicks
Yes. `record.html` is a tutorial‑style frame (live page on top, HTML/CSS panels
below) that drives this automatically. Run it through a local server (the
recorder reads across the iframe, which needs a real `http://` origin).

## Credits

- Bear stickers ("Milk & Mocha") belong to their creators — used here for the
  demo. Swap `photos/ask.gif` and `photos/yay.gif` for your own to rebrand.
- Fonts: [Dancing Script](https://fonts.google.com/specimen/Dancing+Script) and
  [Poppins](https://fonts.google.com/specimen/Poppins) via Google Fonts.

## License

The code is released under the [MIT License](./LICENSE). The bundled GIFs are
**not** covered by it — see Credits.
