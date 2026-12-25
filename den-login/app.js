// DEN — the peeking-husky sign-in.
// Vanilla, dependency-free. The husky pup reads along as you type your
// username, covers his eyes when the password field is focused, and
// peeks over his paws when you reveal the password.
// (Rig class names stay `.fox`/`foxCenter` — the mascot's internal id,
//  kept generic so the art can be swapped without touching this file.)

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine   = matchMedia('(hover: hover) and (pointer: fine)').matches;

const auth   = document.querySelector('.auth');
const stage  = document.querySelector('.fox-stage');
const fox    = document.querySelector('.fox');
const card   = document.querySelector('.card');
const user   = document.getElementById('username');
const pass   = document.getElementById('password');
const reveal = document.querySelector('.reveal');
const form   = document.querySelector('.form');
const btn    = form.querySelector('.btn');
const status = form.querySelector('.status');

/* ---------- entrance ---------- */
requestAnimationFrame(() => auth.classList.add('is-in'));

/* ---------- ambient motes ---------- */
const motes = document.querySelector('.motes');
if (motes && !reduce) {
  for (let i = 0; i < 14; i++) {
    const m = document.createElement('span');
    m.className = 'mote';
    m.style.left = `${Math.random() * 100}%`;
    m.style.top  = `${40 + Math.random() * 60}%`;
    m.style.setProperty('--dur', `${10 + Math.random() * 10}s`);
    m.style.setProperty('--dx', `${(Math.random() * 2 - 1) * 40}px`);
    m.style.setProperty('--dy', `${-40 - Math.random() * 70}px`);
    m.style.animationDelay = `${-Math.random() * 12}s`;
    motes.appendChild(m);
  }
}

/* ============================================================
   EYE TRACKING
   A single rAF lerp writes --px/--py on the fox. The target is
   either the pointer (idle) or the caret position (typing user).
   ============================================================ */
const MAX_X = 5, MAX_Y = 5;
let pointer = null;                 // last pointer position (client coords)
let eyeMode = 'cursor';            // 'cursor' | 'caret' | 'up'
let tx = 0, ty = 0, cx = 0, cy = 0;
let eyeRAF = null;

function foxCenter() {
  const r = stage.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.top + r.height * 0.42 };
}

function computeTarget() {
  if (eyeMode === 'caret') {
    const ratio = user.value.length / (parseInt(user.maxLength, 10) || 28);
    tx = -MAX_X + Math.min(ratio, 1) * (MAX_X * 2);   // read left → right
    ty = 3.5;                                          // glance down at the field
    return;
  }
  if (eyeMode === 'up') { tx = 0; ty = -4.5; return; } // nervous peek
  if (!pointer) { tx = 0; ty = 0; return; }
  const c = foxCenter();
  const dx = pointer.x - c.x, dy = pointer.y - c.y;
  const dist = Math.hypot(dx, dy) || 1;
  tx = (dx / dist) * MAX_X * Math.min(dist / 260, 1);
  ty = (dy / dist) * MAX_Y * Math.min(dist / 260, 1);
}

function eyeLoop() {
  computeTarget();
  cx += (tx - cx) * 0.16;
  cy += (ty - cy) * 0.16;
  fox.style.setProperty('--px', `${cx.toFixed(2)}px`);
  fox.style.setProperty('--py', `${cy.toFixed(2)}px`);
  const settled = Math.abs(tx - cx) < 0.02 && Math.abs(ty - cy) < 0.02;
  eyeRAF = (settled && eyeMode === 'cursor' && !pointer) ? null : requestAnimationFrame(eyeLoop);
}
function kickEyes() { if (!eyeRAF) eyeRAF = requestAnimationFrame(eyeLoop); }

if (!reduce) {
  eyeRAF = requestAnimationFrame(eyeLoop);
  if (fine) {
    addEventListener('pointermove', (e) => { pointer = { x: e.clientX, y: e.clientY }; kickEyes(); }, { passive: true });
    addEventListener('pointerleave', () => { pointer = null; });
  }
}

/* ---------- blink ---------- */
if (!reduce) {
  const blink = () => {
    if (!fox.classList.contains('is-cover') && !fox.classList.contains('is-happy')) {
      fox.classList.add('is-blink');
      setTimeout(() => fox.classList.remove('is-blink'), 130);
    }
    setTimeout(blink, 2600 + Math.random() * 3600);
  };
  setTimeout(blink, 2600);
}

/* ============================================================
   FOX STATE — derives paw pose from what's focused / revealed.
   ============================================================ */
function applyFoxState() {
  fox.classList.remove('is-cover', 'is-peek');
  const showing = pass.type === 'text';
  if (document.activeElement === pass) {
    fox.classList.add(showing ? 'is-peek' : 'is-cover');
    eyeMode = showing ? 'up' : 'cursor';
  } else if (document.activeElement === user) {
    eyeMode = 'caret';
  } else {
    eyeMode = 'cursor';
  }
  kickEyes();
}

user.addEventListener('focus', applyFoxState);
user.addEventListener('blur',  applyFoxState);
user.addEventListener('input', kickEyes);
pass.addEventListener('focus', applyFoxState);
pass.addEventListener('blur',  applyFoxState);

/* ---------- password reveal (also drives the peek) ---------- */
reveal.addEventListener('click', () => {
  const show = pass.type === 'password';
  pass.type = show ? 'text' : 'password';
  reveal.classList.toggle('is-on', show);
  reveal.setAttribute('aria-pressed', String(show));
  reveal.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
  reveal.title = show ? 'Hide password' : 'Show password';
  pass.focus();
  applyFoxState();
});

/* ---------- pointer sheen on the glass ---------- */
if (fine && !reduce) {
  addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    card.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    // a touch of fox parallax for life
    stage.style.setProperty('--fox-x', `${(e.clientX / innerWidth - 0.5) * 10}px`);
    stage.style.setProperty('--fox-y', `${(e.clientY / innerHeight - 0.5) * 6}px`);
  }, { passive: true });
}

/* ---------- submit: the door opens → stickman walks through → success ---------- */
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let signingIn = false;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (signingIn) return;
  signingIn = true;
  pass.blur(); user.blur();
  applyFoxState();
  btn.disabled = true;
  status.textContent = 'Signing you in…';

  if (reduce) {
    btn.classList.add('dooropen');
    await wait(240);
  } else {
    btn.classList.add('dooropen');  await wait(380);   // door swings open
    btn.classList.add('walking');   await wait(60);    // legs start
    btn.classList.add('out');       await wait(760);   // walk through the threshold
    btn.classList.remove('walking', 'dooropen');       // door shuts behind
    await wait(360);
  }

  status.textContent = 'Welcome back!';
  fox.classList.remove('is-cover', 'is-peek');
  fox.classList.add('is-happy');                       // the husky celebrates

  await wait(1900);
  btn.classList.remove('out');
  btn.disabled = false;
  status.textContent = '';
  fox.classList.remove('is-happy');
  signingIn = false;
});

/* ============================================================
   RECORDING API — exposed only with ?record so the showcase rig
   can drive a deterministic take. Never runs in normal use.
   ============================================================ */
if (new URLSearchParams(location.search).has('record')) {
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const boxOf = (el) => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, rect: r }; };

  async function typeInto(el, text, per = 105) {
    el.focus();
    for (const ch of text) {
      el.value += ch;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      await sleep(per);
    }
  }

  const append = (el, ch) => { el.value += ch; el.dispatchEvent(new Event('input', { bubbles: true })); };

  window.denRec = {
    userBox:   () => boxOf(user),
    passBox:   () => boxOf(pass),
    revealBox: () => boxOf(reveal),
    submitBox: () => boxOf(btn),
    lookAt:    (x, y) => { pointer = { x, y }; eyeMode = 'cursor'; kickEyes(); },
    focusUser: () => { user.focus(); applyFoxState(); },
    typeUser:  (t) => typeInto(user, t),
    focusPass: () => { pass.focus(); applyFoxState(); },
    typePass:  (t) => typeInto(pass, t),
    appendUser: (ch) => append(user, ch),   // low-level: rig controls timing/beats
    appendPass: (ch) => append(pass, ch),
    toggleReveal: () => reveal.click(),
    submit:    () => form.requestSubmit(),
    reset:     () => { user.value = ''; pass.value = ''; pass.type = 'password'; reveal.classList.remove('is-on'); user.blur(); pass.blur(); applyFoxState(); },
  };
}
