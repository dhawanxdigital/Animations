/* Be My Valentine? — interactions.
   Same idea as the original: the No button runs away, Yes reveals the success
   card. Cleanups only: the button moves by transform (no layout thrash), stays
   within the viewport, respects reduced motion, and there's a window.start()
   hook the Shorts recorder uses — the live page never self-plays. */

const yesBtn  = document.getElementById('yesBtn');
const noBtn   = document.getElementById('noBtn');
const question = document.getElementById('questionSection');
const success  = document.getElementById('successSection');

const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const onMobile = window.matchMedia('(max-width: 768px)').matches;

// In the Shorts recorder the card sheds its white box so the content sits on
// the pink background (the live page keeps the card). Gated on ?record.
if (new URLSearchParams(location.search).has('record')) {
  document.documentElement.classList.add('rec');
}

/* dodge to a random spot, moving by transform and staying on-screen */
function moveButton() {
  const pad = 16;
  const bw = noBtn.offsetWidth, bh = noBtn.offsetHeight;
  const x = pad + Math.random() * Math.max(0, window.innerWidth  - bw - pad * 2);
  const y = pad + Math.random() * Math.max(0, window.innerHeight - bh - pad * 2);
  noBtn.classList.add('is-loose');
  noBtn.style.transform = `translate(${x}px, ${y}px)`;
}

if (!reduce) {
  if (onMobile) noBtn.addEventListener('click', moveButton);
  else          noBtn.addEventListener('mouseover', moveButton);
}

function sayYes() {
  question.hidden = true;
  success.hidden = false;
  noBtn.remove();
}
yesBtn.addEventListener('click', sayYes);

/* ── recorder self-play ─────────────────────────────────────────────────────
   A visible cursor hovers the No button a few times (it bolts each time), then
   clicks Yes. It dispatches the same events a user would, so the live code runs
   unchanged. Only window.start() does this — the live page stays manual. */
const TIPX = 4, TIPY = 3;
function makeCursor() {
  const c = document.createElement('div');
  c.className = 'rec-cursor';
  c.innerHTML = "<svg width='30' height='30' viewBox='0 0 24 24'><path d='M5 2.4 L5 19.6 L9.5 15.2 L12.5 21.7 L15.1 20.5 L12.1 14.2 L18 14 Z' fill='#fff' stroke='#15151b' stroke-width='1.3' stroke-linejoin='round'/></svg>";
  document.body.appendChild(c);
  return c;
}
function moveCursor(c, x, y, ms) {
  // ease-in-out → natural, human-paced glide (accelerate, then settle)
  c.style.transition = ms ? `transform ${ms}ms cubic-bezier(.42,0,.58,1)` : 'none';
  c.style.transform = `translate(${x - TIPX}px, ${y - TIPY}px)`;
}
function centerOf(el) {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
}
function clickPress(c) {            // a visible click: the cursor dips + a ripple ring
  c.classList.add('press');
  setTimeout(() => c.classList.remove('press'), 200);
  const ring = document.createElement('div');   // independent so the ripple plays in full
  ring.className = 'rec-ring';
  c.appendChild(ring);
  setTimeout(() => ring.remove(), 520);
}

window.start = () => {
  const c = makeCursor();
  let t = 0;
  const at = (ms, fn) => setTimeout(fn, (t += ms));

  // ~4.5s chase at a natural cursor pace: enter, then four hopeless lunges —
  // No bolts just as the cursor closes in. Call the dodge directly (not via a
  // mouseover event) so it fires in any mode.
  const p0 = centerOf(noBtn);
  moveCursor(c, p0.x + 130, p0.y + 150, 0);
  at(160, () => { const p = centerOf(noBtn); moveCursor(c, p.x, p.y, 560); });
  for (let i = 0; i < 4; i++) {
    at(760, () => {
      const p = centerOf(noBtn);
      moveCursor(c, p.x, p.y, 520);
      setTimeout(moveButton, 400);     // it bolts as the cursor nearly arrives
    });
  }

  // give up → glide onto Yes, LAND, dwell, then a clearly visible click: the
  // cursor dips, a ripple fires, AND the Yes button presses in — held a beat
  // before the answer reveals. (Yes has re-centred now that No left the row.)
  let yc;
  at(520, () => { yc = centerOf(yesBtn); moveCursor(c, yc.x, yc.y, 580); });   // glide onto Yes
  at(820, () => { clickPress(c); yesBtn.style.transform = 'scale(.86)'; });    // dwell, then click — button presses in
  at(320, sayYes);                                                            // hold the press a beat, then reveal
  at(360, () => moveCursor(c, yc.x + 70, yc.y - 130, 500));                   // hand drifts off
  at(2850, () => { window.__recDone = true; });   // hold the YAAS screen ~3.4s
};
