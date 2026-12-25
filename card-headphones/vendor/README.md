# Vendored libraries

These are checked in on purpose: the project has no build step and no `npm install`, so cloning
the repo and opening `index.html` has to just work. Each file is the unmodified published build.

| File | Library | Version | Source | License |
| --- | --- | --- | --- | --- |
| `gsap.min.js` | [GSAP](https://gsap.com) | 3.15.0 | [npm: gsap](https://www.npmjs.com/package/gsap) (`dist/gsap.min.js`) | [GreenSock Standard License](https://gsap.com/standard-license) — free to use, including commercially |
| `vanilla-tilt.min.js` | [VanillaTilt.js](https://github.com/micku7zu/vanilla-tilt.js) | 1.8.1 | [npm: vanilla-tilt](https://www.npmjs.com/package/vanilla-tilt) (`dist/vanilla-tilt.min.js`) | MIT — © Șandor Sergiu |

Both are loaded as plain `<script defer>` globals (`gsap`, `VanillaTilt`) in `index.html`.

To upgrade one, drop the newer minified build in over the old file and update the version in
this table.
