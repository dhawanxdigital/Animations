# Den — Sign in

A playful login page: a cuddly husky pup guards your password. He covers his
eyes the moment you start typing, and only peeks when you press the reveal
button. The **Sign in** button is a little door — someone walks through it on
submit.

Pure static site: vanilla HTML/CSS/JS, no framework, no build step, no
`npm install`. All the artwork is inline SVG.

## Run it

The page loads `app.js` as an ES module, so browsers **won't** run it from a
`file://` double-click — you have to serve it over HTTP. Any static server works:

```bash
# Python (already on most machines)
python3 -m http.server 8000
# then open http://localhost:8000

# …or Node
npx serve
```

## Files

| File | What it is |
|------|------------|
| `index.html` | the page |
| `style.css` | all styling + animations |
| `app.js` | interaction logic (typing → cover eyes, reveal → peek, submit → door walk) |
| `favicon.png` | tab icon |
| `textures/grain.png` | subtle film-grain overlay |
| `record.html` | optional screen-recording rig for making a showcase video — not needed to use the site |

## Notes

- Fonts (Manrope, Sora) load from Google Fonts over the network; offline, the
  page falls back to system fonts.
- `record.html` additionally pulls highlight.js from a CDN. It's a dev/recording
  tool only — you can delete it for a public deploy.
