/* ============================================================
   WISH — blow out the candles
   ------------------------------------------------------------
   One canvas, one rAF loop, zero dependencies.

   The interaction is your actual breath. A microphone stream is analysed
   on-device and turned into a single 0..1 "breath" scalar; that scalar is the
   only thing the flame physics ever sees. Hold-to-blow feeds the exact same
   scalar, so the mic is a nicer way in — never a requirement, and never a
   different code path to keep working.
   ============================================================ */

const $ = (id) => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const clamp01 = (v) => clamp(v, 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;
/* smooth 0..1 ramp between two edges */
const smoothstep = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };

/* deterministic noise so sprinkles / candle jitter survive a resize */
function mulberry32(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isRecord = new URLSearchParams(location.search).has('record');

/* cue log for the recorder — the page stays silent, but it timestamps every
   beat so the soundtrack can be cut against the rendered video */
window.wishCues = [];
let recT0 = 0;
const cue = (name) => { if (isRecord && recT0) window.wishCues.push({ cue: name, t: (performance.now() - recT0) / 1000 }); };

/* ============================================================
   DOM
   ============================================================ */
const stage    = $('stage');
const canvas   = $('scene');
const ctx      = canvas.getContext('2d');
const eyebrow  = $('eyebrow');
const msg      = $('msg');
const msgTitle = $('msgTitle');
const msgEyebrow = $('msgEyebrow');
const msgSub   = $('msgSub');
const controls = $('controls');
const micBtn   = $('micBtn');
const micLabel = $('micLabel');
const holdBtn  = $('holdBtn');
const meter    = $('meter');
const meterFill = $('meterFill');
const meterLabel = $('meterLabel');
const replay   = $('replay');
const live     = $('live');

const CANDLES = 5;

/* ============================================================
   BREATH — the mic engine
   ------------------------------------------------------------
   Blowing is not just "loud". A shout is loud too, and a page that goes out
   when you yell at it feels broken. What separates a blow from a voice is that
   a blow is *turbulence*: a low rumble AND a high hiss at the same time, with
   no tonal centre. Speech has the low band but little 2–7kHz; an "sss" has the
   high band but no rumble. So we gate on both and take the geometric mean —
   you need both halves to blow the candles out.

   Everything is measured against a noise floor sampled from the user's own
   room in the first moments after the stream opens, so a noisy kitchen and a
   silent bedroom behave the same.
   ============================================================ */
class MicBreath {
  constructor(){
    this.ready = false;
    this.stream = null;
    this.audio = null;
    this.analyser = null;
    this.freq = null;
    this.floorLow = null;
    this.floorHigh = null;
    this.calibFrames = 0;
    this.value = 0;
  }

  async start(){
    /* The browser's own voice processing actively removes exactly the signal
       we want — noise suppression treats breath as noise. Turn it all off. */
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
    const AC = window.AudioContext || window.webkitAudioContext;
    this.audio = new AC();
    if (this.audio.state === 'suspended') await this.audio.resume();

    const src = this.audio.createMediaStreamSource(this.stream);
    this.analyser = this.audio.createAnalyser();
    this.analyser.fftSize = 2048;               // ~23Hz per bin at 48k
    this.analyser.smoothingTimeConstant = 0.5;
    src.connect(this.analyser);                  // analyser only — nothing is routed to the speakers

    this.freq = new Float32Array(this.analyser.frequencyBinCount);
    this.binHz = this.audio.sampleRate / this.analyser.fftSize;
    this.lowBand  = this._bins(30, 300);
    this.highBand = this._bins(2000, 7000);
    this.ready = true;
    return true;
  }

  _bins(fromHz, toHz){
    return [
      Math.max(1, Math.floor(fromHz / this.binHz)),
      Math.min(this.freq.length - 1, Math.ceil(toHz / this.binHz)),
    ];
  }

  /* mean power in a bin range, in dB */
  _bandDb([a, b]){
    let sum = 0;
    for (let i = a; i <= b; i++) sum += Math.pow(10, this.freq[i] / 10);
    return 10 * Math.log10(sum / (b - a + 1) + 1e-12);
  }

  read(){
    if (!this.ready) return 0;
    this.analyser.getFloatFrequencyData(this.freq);
    const low = this._bandDb(this.lowBand);
    const high = this._bandDb(this.highBand);

    /* first ~30 frames = this room's noise floor */
    if (this.calibFrames < 30){
      this.calibFrames++;
      this.floorLow  = this.floorLow  === null ? low  : lerp(this.floorLow, low, 0.2);
      this.floorHigh = this.floorHigh === null ? high : lerp(this.floorHigh, high, 0.2);
      return 0;
    }

    /* 8dB over the floor is a maybe, 26dB over is a definite */
    const lowN  = smoothstep(this.floorLow  + 8, this.floorLow  + 26, low);
    const highN = smoothstep(this.floorHigh + 8, this.floorHigh + 26, high);
    return Math.sqrt(lowN * highN);
  }

  stop(){
    this.ready = false;
    if (this.stream) this.stream.getTracks().forEach(t => t.stop());
    if (this.audio) this.audio.close();
    this.stream = this.audio = this.analyser = null;
  }
}

const mic = new MicBreath();

/* The two breath sources that need no permission. Pointer-hold and key-hold
   are tracked apart on purpose: they end on different events, and folding them
   into one flag lets the button's blur (which exists to end a KEY hold) cancel
   a pointer hold that is still very much held. */
let holdPointer = false, holdKey = false;
const holding = () => holdPointer || holdKey;
let scripted = -1;            // >=0 while the recorder drives the page
let breath = 0;               // the smoothed 0..1 everything downstream reads
let everBlew = false;

function readBreath(dt){
  let raw;
  if (scripted >= 0) raw = scripted;
  else if (holding()) raw = 1;
  else if (mic.ready) raw = mic.read();
  else raw = 0;

  /* fast attack, slower release — a real puff starts abruptly and tails off */
  const k = raw > breath ? 1 - Math.exp(-dt / 0.055) : 1 - Math.exp(-dt / 0.19);
  breath += (raw - breath) * k;
  if (breath < 0.002) breath = 0;
  if (breath > 0.18 && !everBlew){ everBlew = true; cue('blow'); onFirstBreath(); }
  return breath;
}

/* ============================================================
   SCENE GEOMETRY
   Every part is sized from what it physically connects to: the candles from
   the cake they stand on, the flames from the candles they sit on. Deriving a
   part from the viewport instead is how you get a hairline candle on a phone.
   ============================================================ */
let W = 0, H = 0, dpr = 1;
let cakeW, cakeH, cakeRx, cakeRy, cakeTopY, cakeBottomY, cx;
let candleW, candleH, flameH, sprinkles = [];

/* Gradients are re-usable objects — building them inside the loop allocates
   three of them 60 times a second for no reason. Built once per resize and
   modulated with globalAlpha / a transform instead. */
let gRoom = null, gTable = null, gVignette = null;
/* The cake and candles are static geometry; only their brightness changes as
   the candles die. So they are baked to an offscreen layer keyed on a
   quantised light level — ~24 re-bakes across the whole film instead of 30
   sprinkles + 5 clipped candles + 50 stripe fills on every single frame. */
let cakeLayer = null, cakeLayerCtx = null, cakeLayerKey = -1, cakeBox = null;

/* The whole scene stack — flame tip down to the far edge of the contact
   shadow — as a multiple of cakeW, since every part is derived from it. */
const SCENE_H_PER_CAKE_W = 0.085 + 0.015 + 0.30 + 0.40 + 0.115 * 1.3;   // ≈0.95

function layout(){
  cx = W / 2;

  /* Fit the cake to the gap that is actually left between the caption and the
     controls, measured from the live DOM rather than assumed from viewport
     fractions. A phone held sideways has plenty of width and almost no height,
     and picking the size off `H * 0.36` there put the cake straight through
     the buttons. Measuring also means the safe-area insets are handled for
     free — they move the controls, and the cake follows. */
  /* offsetTop/offsetHeight, not getBoundingClientRect: the caption and the
     controls carry intro transforms (translateY) while they fade in, and a
     rect read mid-transition reports them 10–12px off their resting place —
     enough to size the cake into the buttons. Offsets ignore transforms. */
  const gap = clamp(Math.min(W, H) * 0.035, 8, 26);
  const eyebrowBottom = (eyebrow.offsetTop + eyebrow.offsetHeight) || H * 0.12;
  const controlsTop = controls.offsetTop || H * 0.86;
  const bandTop = eyebrowBottom + gap;
  const bandBottom = Math.max(bandTop + 120, controlsTop - gap);
  const band = bandBottom - bandTop;

  cakeW = clamp(Math.min(W * 0.62, band / SCENE_H_PER_CAKE_W), 120, 560);
  cakeH = cakeW * 0.40;
  cakeRx = cakeW / 2;
  cakeRy = cakeW * 0.115;

  candleW = cakeW * 0.030;
  candleH = cakeW * 0.30;
  flameH  = cakeW * 0.085;

  /* sit low in the frame — it leaves the top clear for the Act 4 title — but
     never lower than the band allows, and never so high the flames reach the
     caption */
  const shadow = cakeRy * 1.3;
  const above = flameH + candleW * 0.5 + candleH + cakeH;
  cakeBottomY = clamp(H * 0.72, bandTop + above, bandBottom - shadow);
  cakeTopY = cakeBottomY - cakeH;

  const rnd = mulberry32(7);
  sprinkles = Array.from({ length: 30 }, () => ({
    a: rnd() * Math.PI * 2,
    r: 0.28 + rnd() * 0.62,
    y: rnd(),
    rot: rnd() * Math.PI,
    hue: rnd(),
  }));

  layoutCandles();
  buildSprites();
  buildGradients();
  buildCakeLayer();
}

function buildGradients(){
  const cy = cakeTopY - candleH;
  gRoom = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W, H) * 0.55);
  gRoom.addColorStop(0, 'rgba(92,52,20,.62)');
  gRoom.addColorStop(0.35, 'rgba(52,29,13,.36)');
  gRoom.addColorStop(1, 'rgba(13,9,8,0)');

  /* built around the origin — it is painted inside a translate+scale, and a
     gradient resolves against the transform in force when it is used */
  gTable = ctx.createRadialGradient(0, 0, 0, 0, 0, cakeW * 1.9);
  gTable.addColorStop(0, 'rgba(120,66,26,.5)');
  gTable.addColorStop(1, 'rgba(13,9,8,0)');

  gVignette = ctx.createRadialGradient(cx, H * 0.55, Math.min(W, H) * 0.28, cx, H * 0.55, Math.max(W, H) * 0.78);
  gVignette.addColorStop(0, 'rgba(0,0,0,0)');
  gVignette.addColorStop(1, 'rgba(0,0,0,.72)');
}

/* the offscreen the cake + candles are baked into */
function buildCakeLayer(){
  const pad = cakeW * 0.14;
  cakeBox = {
    x: cx - cakeRx - pad,
    y: cakeTopY - candleH - candleW * 2 - pad,
    w: cakeW + pad * 2,
    h: (cakeBottomY + cakeRy * 1.6) - (cakeTopY - candleH - candleW * 2) + pad * 2,
  };
  cakeLayer = cakeLayer || document.createElement('canvas');
  cakeLayer.width = Math.max(1, Math.round(cakeBox.w * dpr));
  cakeLayer.height = Math.max(1, Math.round(cakeBox.h * dpr));
  cakeLayerCtx = cakeLayer.getContext('2d');
  cakeLayerKey = -1;                       // force a re-bake at the new size
}

function bakeCakeLayer(light){
  const key = Math.round(clamp01(light) * 24);
  if (key === cakeLayerKey) return;
  cakeLayerKey = key;
  const lit = key / 24;
  const g = cakeLayerCtx;
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, cakeBox.w, cakeBox.h);
  g.save();
  g.translate(-cakeBox.x, -cakeBox.y);     // bake in page coords, blit by box
  paintCakeInto(g, lit);
  paintCandlesInto(g, lit);
  g.restore();
}

/* ============================================================
   CANDLES + FLAMES
   ============================================================ */
const candles = [];

function layoutCandles(){
  const spread = cakeW * 0.60;
  const rnd = mulberry32(21);
  for (let i = 0; i < CANDLES; i++){
    const t = CANDLES === 1 ? 0.5 : i / (CANDLES - 1);
    const x = cx + (t - 0.5) * spread;
    /* candles further from the middle sit slightly lower on the domed top */
    const y = cakeTopY + Math.abs(t - 0.5) * cakeRy * 0.9;
    if (!candles[i]){
      candles[i] = {
        lit: true, health: 1, out: 0,
        phase: rnd() * Math.PI * 2,
        /* a spread of resilience + a left-to-right bias, so they gutter out in
           a sweep instead of all dying on the same frame */
        rate: 1.5 + rnd() * 0.5 + i * 0.16,
        wob: 0.6 + rnd() * 0.8,
      };
    }
    candles[i].x = x;
    candles[i].y = y;
  }
}

function litCount(){ return candles.reduce((n, c) => n + (c.lit ? 1 : 0), 0); }

function extinguish(c){
  c.lit = false;
  c.health = 0;
  c.out = now;
  for (let i = 0; i < 7; i++) spawnSmoke(c.x, c.y - candleH, i / 7);
  cue('out');
  const left = litCount();
  announce(left ? `${left} candle${left > 1 ? 's' : ''} left` : 'All candles out.');
}

function updateFlames(dt, b){
  for (const c of candles){
    if (!c.lit) continue;
    if (b > 0.05){
      c.health -= dt * b * c.rate;
      if (c.health <= 0){ extinguish(c); continue; }
    } else if (c.health < 1){
      c.health = Math.min(1, c.health + dt * 0.35);   // it fights back
    }
  }
}

/* ============================================================
   SMOKE
   ============================================================ */
const smoke = [];
function spawnSmoke(x, y, t){
  smoke.push({
    x, y,
    vx: (Math.random() - 0.5) * cakeW * 0.04,
    vy: -cakeW * (0.07 + Math.random() * 0.07),
    r: cakeW * (0.006 + Math.random() * 0.010),
    life: 0,
    max: 1.9 + Math.random() * 1.3,
    seed: Math.random() * 100,
    /* strung out over most of a second so it rises as a ribbon rather than
       arriving all at once as a puff */
    delay: t * 0.9,
  });
}
function updateSmoke(dt){
  for (let i = smoke.length - 1; i >= 0; i--){
    const s = smoke[i];
    if (s.delay > 0){ s.delay -= dt; continue; }
    s.life += dt;
    if (s.life > s.max){ smoke.splice(i, 1); continue; }
    /* curl: a slow sine drift that widens as it rises */
    s.x += (s.vx + Math.sin(s.life * 1.7 + s.seed) * cakeW * 0.05) * dt;
    s.y += s.vy * dt;
    s.vy *= 1 - dt * 0.35;
    s.r += cakeW * 0.020 * dt;
  }
}

/* ============================================================
   SPRITES — pre-rendered radial falloffs. Drawing a gradient per particle per
   frame is the classic canvas stall; bake them once per resize instead.
   ============================================================ */
let glowSprite, smokeSprite;
function radialSprite(size, stops){
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [o, col] of stops) grd.addColorStop(o, col);
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return c;
}
function buildSprites(){
  glowSprite = radialSprite(256, [
    [0, 'rgba(255,190,110,.95)'],
    [0.28, 'rgba(255,150,60,.42)'],
    [0.62, 'rgba(255,110,30,.12)'],
    [1, 'rgba(255,100,20,0)'],
  ]);
  smokeSprite = radialSprite(128, [
    [0, 'rgba(176,170,164,.42)'],
    [0.5, 'rgba(158,152,146,.14)'],
    [1, 'rgba(150,144,138,0)'],
  ]);
}
function drawSprite(sprite, x, y, size, alpha){
  if (alpha <= 0.002) return;
  ctx.globalAlpha = alpha;
  ctx.drawImage(sprite, x - size / 2, y - size / 2, size, size);
  ctx.globalAlpha = 1;
}

/* ============================================================
   PAINTING
   ============================================================ */
let now = 0;

/* how much candlelight is in the room, 0..1 */
function lightLevel(){
  let l = 0;
  for (const c of candles) if (c.lit) l += 0.35 + 0.65 * c.health;
  return clamp01(l / CANDLES);
}

function paintRoom(light, bloom){
  ctx.fillStyle = '#0d0908';
  ctx.fillRect(0, 0, W, H);

  const warm = clamp01(light * 0.9 + bloom * 0.75);
  if (warm <= 0.001) return;

  /* the pool widens as the light comes back up — scaling the cached gradient
     around its own centre, rather than rebuilding it at a new radius */
  const cy = cakeTopY - candleH;
  const s = 1 + bloom * 0.42;
  ctx.save();
  ctx.globalAlpha = warm;
  ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
  ctx.fillStyle = gRoom;
  ctx.fillRect(-W, -H, W * 3, H * 3);
  ctx.restore();

  /* the table catching the light */
  ctx.save();
  ctx.globalAlpha = warm;
  ctx.translate(cx, cakeBottomY);
  ctx.scale(1, 0.26);
  ctx.fillStyle = gTable;
  ctx.beginPath();
  ctx.arc(0, 0, cakeW * 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/* a cylinder with an elliptical top — the cake body. Draws into whichever
   context it is handed, so it can be baked to the offscreen layer. */
function paintCakeInto(ctx, light){
  const lit = 0.30 + 0.70 * light;

  /* contact shadow */
  ctx.save();
  ctx.translate(cx, cakeBottomY + cakeRy * 0.55);
  ctx.scale(1, 0.22);
  ctx.fillStyle = 'rgba(0,0,0,.55)';
  ctx.beginPath(); ctx.arc(0, 0, cakeRx * 1.16, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  /* body */
  const bg = ctx.createLinearGradient(cx - cakeRx, 0, cx + cakeRx, 0);
  bg.addColorStop(0, `rgb(${58 * lit},${38 * lit},${28 * lit})`);
  bg.addColorStop(0.34, `rgb(${196 * lit},${150 * lit},${112 * lit})`);
  bg.addColorStop(0.62, `rgb(${168 * lit},${124 * lit},${90 * lit})`);
  bg.addColorStop(1, `rgb(${52 * lit},${34 * lit},${25 * lit})`);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(cx - cakeRx, cakeTopY);
  ctx.lineTo(cx - cakeRx, cakeBottomY);
  ctx.ellipse(cx, cakeBottomY, cakeRx, cakeRy, 0, Math.PI, 0, true);
  ctx.lineTo(cx + cakeRx, cakeTopY);
  ctx.closePath();
  ctx.fill();

  /* Frosting collar. The drips have to hang below the FRONT edge of the top
     ellipse (which dips cakeRy below cakeTopY and is painted over this), or
     they are drawn perfectly and then completely hidden. */
  const lipY = cakeTopY + cakeRy * 0.92;
  const drips = 9;
  ctx.beginPath();
  ctx.moveTo(cx - cakeRx, cakeTopY);
  ctx.lineTo(cx - cakeRx, lipY);
  for (let i = 0; i < drips; i++){
    const x0 = cx - cakeRx + (i / drips) * cakeW;
    const x1 = cx - cakeRx + ((i + 1) / drips) * cakeW;
    const depth = lipY + cakeH * (0.09 + mulberry32(i * 13 + 3)() * 0.21);
    ctx.quadraticCurveTo((x0 + x1) / 2, depth, x1, lipY);
  }
  ctx.lineTo(cx + cakeRx, cakeTopY);
  ctx.closePath();
  const fg = ctx.createLinearGradient(cx - cakeRx, 0, cx + cakeRx, 0);
  fg.addColorStop(0, `rgb(${96 * lit},${68 * lit},${62 * lit})`);
  fg.addColorStop(0.36, `rgb(${252 * lit},${228 * lit},${214 * lit})`);
  fg.addColorStop(1, `rgb(${104 * lit},${72 * lit},${64 * lit})`);
  ctx.fillStyle = fg;
  ctx.fill();

  /* the frosted top surface */
  ctx.beginPath();
  ctx.ellipse(cx, cakeTopY, cakeRx, cakeRy, 0, 0, Math.PI * 2);
  const tg = ctx.createRadialGradient(cx, cakeTopY - cakeRy * 0.4, 0, cx, cakeTopY, cakeRx);
  tg.addColorStop(0, `rgb(${255 * lit},${242 * lit},${228 * lit})`);
  tg.addColorStop(1, `rgb(${208 * lit},${176 * lit},${156 * lit})`);
  ctx.fillStyle = tg;
  ctx.fill();

  /* sprinkles */
  for (const s of sprinkles){
    const x = cx + Math.cos(s.a) * cakeRx * s.r;
    const y = cakeTopY + Math.sin(s.a) * cakeRy * s.r;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(s.rot);
    const hues = [[236, 108, 128], [255, 190, 92], [150, 196, 216]];
    const [r, g2, b] = hues[Math.floor(s.hue * hues.length) % hues.length];
    ctx.fillStyle = `rgb(${r * lit},${g2 * lit},${b * lit})`;
    const w = cakeW * 0.016, h = cakeW * 0.006;
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, h / 2);
    ctx.fill();
    ctx.restore();
  }
}

function paintCandlesInto(ctx, light){
  const lit = 0.34 + 0.66 * light;
  for (const c of candles){
    const top = c.y - candleH;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(c.x - candleW / 2, top, candleW, candleH, candleW * 0.35);
    ctx.clip();

    const g = ctx.createLinearGradient(c.x - candleW / 2, 0, c.x + candleW / 2, 0);
    g.addColorStop(0, `rgb(${120 * lit},${96 * lit},${96 * lit})`);
    g.addColorStop(0.4, `rgb(${250 * lit},${240 * lit},${236 * lit})`);
    g.addColorStop(1, `rgb(${140 * lit},${110 * lit},${108 * lit})`);
    ctx.fillStyle = g;
    ctx.fillRect(c.x - candleW, top, candleW * 2, candleH);

    /* barber stripes */
    ctx.fillStyle = `rgba(${226 * lit},${86 * lit},${104 * lit},.9)`;
    const step = candleW * 1.5;
    for (let y = top - candleW * 2; y < c.y + candleW * 2; y += step * 2){
      ctx.save();
      ctx.translate(c.x, y);
      ctx.rotate(-0.5);
      ctx.fillRect(-candleW * 2, 0, candleW * 4, step * 0.72);
      ctx.restore();
    }
    ctx.restore();

    /* wick */
    ctx.strokeStyle = c.lit ? `rgba(60,40,30,.9)` : `rgba(${90 * lit},${80 * lit},${76 * lit},.95)`;
    ctx.lineWidth = Math.max(1, candleW * 0.16);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(c.x, top);
    ctx.lineTo(c.x, top - candleW * 0.5);
    ctx.stroke();
  }
}

function paintFlames(b){
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const c of candles){
    const top = c.y - candleH - candleW * 0.5;

    if (!c.lit){
      /* a beat of ember at the wick right after it dies */
      const age = now - c.out;
      if (age < 0.7) drawSprite(glowSprite, c.x, top, cakeW * 0.10 * (1 - age / 0.7), 0.5 * (1 - age / 0.7));
      continue;
    }

    /* idle flicker + how hard it is being pushed */
    const flick = Math.sin(now * 7.3 * c.wob + c.phase) * 0.5 + Math.sin(now * 17.1 + c.phase * 2) * 0.22;
    const push = b * (0.85 + 0.3 * Math.sin(now * 11 + c.phase));
    const health = c.health;

    const h = flameH * (0.72 + 0.28 * health) * (1 - 0.55 * push) * (1 + flick * 0.10);
    const w = candleW * (0.85 + 0.12 * flick) * (1 - 0.25 * push);
    const lean = push * 2.6 + flick * 0.10;          // bends away from the viewer's breath
    const intensity = (0.45 + 0.55 * health) * (1 - 0.35 * push);

    /* the pool of light this flame throws */
    drawSprite(glowSprite, c.x + lean * h * 0.4, top - h * 0.45,
               cakeW * (0.42 + 0.10 * flick) * (0.6 + 0.4 * health), 0.30 * intensity);

    /* outer flame */
    ctx.beginPath();
    ctx.moveTo(c.x, top);
    ctx.bezierCurveTo(c.x - w, top - h * 0.28, c.x - w * 0.7 + lean * h * 0.35, top - h * 0.74, c.x + lean * h, top - h);
    ctx.bezierCurveTo(c.x + w * 0.7 + lean * h * 0.35, top - h * 0.74, c.x + w, top - h * 0.28, c.x, top);
    ctx.closePath();
    const og = ctx.createLinearGradient(c.x, top, c.x + lean * h, top - h);
    og.addColorStop(0, `rgba(255,92,20,${0.75 * intensity})`);
    og.addColorStop(0.45, `rgba(255,158,48,${0.95 * intensity})`);
    og.addColorStop(1, `rgba(255,214,140,${0.5 * intensity})`);
    ctx.fillStyle = og;
    ctx.fill();

    /* hot core */
    const hw = w * 0.42, hh = h * 0.52;
    ctx.beginPath();
    ctx.moveTo(c.x, top);
    ctx.bezierCurveTo(c.x - hw, top - hh * 0.3, c.x - hw * 0.6 + lean * hh * 0.4, top - hh * 0.75, c.x + lean * hh, top - hh);
    ctx.bezierCurveTo(c.x + hw * 0.6 + lean * hh * 0.4, top - hh * 0.75, c.x + hw, top - hh * 0.3, c.x, top);
    ctx.closePath();
    ctx.fillStyle = `rgba(255,248,226,${0.9 * intensity})`;
    ctx.fill();
  }
  ctx.restore();
}

function paintSmoke(){
  for (const s of smoke){
    if (s.delay > 0) continue;
    const t = s.life / s.max;
    /* smoke in an unlit room is barely there — 80 overlapping sprites at any
       real opacity stack into a solid white cloud */
    const a = Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.13;
    drawSprite(smokeSprite, s.x, s.y, s.r * 4.5, a);
  }
}

function paintVignette(){
  ctx.fillStyle = gVignette;
  ctx.fillRect(0, 0, W, H);
}

function paint(b, bloom){
  const light = lightLevel();
  paintRoom(light, bloom);

  bakeCakeLayer(light + bloom * 0.55);
  ctx.drawImage(cakeLayer, cakeBox.x, cakeBox.y, cakeBox.w, cakeBox.h);

  paintFlames(b);
  paintSmoke();
  paintVignette();
}

/* ============================================================
   ACTS
   ============================================================ */
let phase = 'idle';           // idle → out → bloom → done
let allOutAt = 0, bloomAt = 0;
let titleChars = [];

function announce(text){ live.textContent = text; }

function onFirstBreath(){
  /* the moment they actually blow, everything that was asking them to blow
     gets out of the way — including the buttons on the hold route */
  eyebrow.classList.add('is-out');
  controls.classList.add('is-out');
}

function splitTitle(){
  const text = msgTitle.textContent;
  msgTitle.textContent = '';
  msgTitle.setAttribute('aria-label', text);
  titleChars = [...text].map((ch) => {
    const s = document.createElement('span');
    s.className = 'msg__ch';
    s.textContent = ch;
    s.setAttribute('aria-hidden', 'true');
    msgTitle.appendChild(s);
    return s;
  });
}

function revealMessage(){
  msg.hidden = false;
  cue('reveal');
  announce('Happy Birthday. Make it a good one.');

  const ease = 'cubic-bezier(.22,.86,.3,1)';
  msgEyebrow.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
    { duration: 700, delay: 60, easing: ease, fill: 'forwards' });

  /* each letter resolves out of the smoke on its own */
  titleChars.forEach((ch, i) => {
    ch.animate([{ opacity: 0, transform: 'translateY(.22em)' }, { opacity: 1, transform: 'none' }],
      { duration: 760, delay: 220 + i * 38, easing: ease, fill: 'forwards' });
  });

  msgSub.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }],
    { duration: 700, delay: 220 + titleChars.length * 38 + 120, easing: ease, fill: 'forwards' });
}

function armReplay(){
  window.wishDone = true;
  cue('done');
  replay.hidden = false;
  requestAnimationFrame(() => replay.classList.add('is-shown'));
  /* let go of the microphone the moment the film no longer needs it */
  if (mic.ready) mic.stop();
  meter.hidden = true;
}

function updatePhase(){
  if (phase === 'idle' && litCount() === 0){
    phase = 'out';
    allOutAt = now;
    cue('allout');
  } else if (phase === 'out' && now - allOutAt > 0.9){
    phase = 'bloom';
    bloomAt = now;
    revealMessage();
  } else if (phase === 'bloom' && now - bloomAt > 1.7){
    phase = 'done';
    armReplay();
  }
}

/* ============================================================
   THE LOOP — one rAF, everything hangs off it
   ============================================================ */
let raf = 0, last = 0, noBlowHintAt = 0, fps = 0;

function frame(ms){
  raf = requestAnimationFrame(frame);
  const t = ms / 1000;
  const dt = Math.min(0.05, last ? t - last : 0.016);
  if (last) fps = lerp(fps || 1 / dt, 1 / dt, 0.1);
  last = t;
  now = t;

  const b = readBreath(dt);
  updateFlames(dt, b);
  updateSmoke(dt);
  updatePhase();

  const bloom = phase === 'bloom' || phase === 'done'
    ? smoothstep(0, 1.7, now - bloomAt)
    : 0;

  paint(b, bloom);

  /* live breath readout */
  if (!meter.hidden){
    meterFill.style.transform = `scaleX(${b.toFixed(3)})`;
    if (noBlowHintAt && !everBlew && now > noBlowHintAt){
      meterLabel.textContent = 'not hearing you — hold anywhere to blow';
      noBlowHintAt = 0;
    }
  }
}

function startLoop(){ if (!raf){ last = 0; raf = requestAnimationFrame(frame); } }
function stopLoop(){ if (raf){ cancelAnimationFrame(raf); raf = 0; } }

/* ============================================================
   REDUCED MOTION — the same story, told as a still
   ============================================================ */
function drawStill(){
  now = 3;
  for (const c of candles){ c.lit = false; c.health = 0; c.out = -10; }
  smoke.length = 0;
  phase = 'done';
  paint(0, 1);
  eyebrow.classList.add('is-out');
  controls.classList.add('is-out');
  msg.hidden = false;
  titleChars.forEach(ch => { ch.style.opacity = '1'; ch.style.transform = 'none'; });
  msgEyebrow.style.opacity = '1';
  msgSub.style.opacity = '1';
  window.wishDone = true;
  announce('Happy Birthday. Make it a good one.');
}

/* ============================================================
   INPUT
   ============================================================ */
function setHold(kind, on){
  if (on && phase !== 'idle') return;
  if (kind === 'pointer') holdPointer = on; else holdKey = on;
  holdBtn.classList.toggle('is-holding', holding());
  if (on && !recT0) recT0 = performance.now();
}

stage.addEventListener('pointerdown', (e) => {
  /* the mic button and replay are real buttons — don't swallow their clicks */
  if (e.target.closest && e.target.closest('.btn--mic, .replay')) return;
  setHold('pointer', true);
});
window.addEventListener('pointerup', () => setHold('pointer', false));
window.addEventListener('pointercancel', () => setHold('pointer', false));
/* a pointer that leaves the window mid-hold must not leave us blowing forever */
window.addEventListener('blur', () => { setHold('pointer', false); setHold('key', false); });

/* keyboard equivalent of the hold, on the button that advertises it */
holdBtn.addEventListener('keydown', (e) => {
  if (e.key !== ' ' && e.key !== 'Enter') return;
  e.preventDefault();
  if (e.repeat) return;                 // key auto-repeat is not a new press
  setHold('key', true);
});
holdBtn.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') setHold('key', false);
});
/* only the KEY hold ends when the button loses focus — a pointer hold on the
   canvas blurs this button and must survive it */
holdBtn.addEventListener('blur', () => setHold('key', false));

/* --- the mic route ---------------------------------------------------------
   Requested from a click, never on load: a permission prompt nobody asked for
   is the fastest way to get denied for good. */
micBtn.addEventListener('click', async () => {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    micFailed('Microphone not available here');
    return;
  }
  micBtn.disabled = true;
  micLabel.textContent = 'Asking…';
  try {
    await mic.start();
    if (!recT0) recT0 = performance.now();
    controls.classList.add('is-out');
    meter.hidden = false;
    meterLabel.textContent = 'listening…';
    noBlowHintAt = now + 7;
    announce('Microphone on. Blow to put the candles out.');
  } catch (err){
    micFailed(err && err.name === 'NotAllowedError' ? 'No mic — hold to blow instead' : 'Mic unavailable — hold to blow');
  }
});

function micFailed(text){
  micBtn.disabled = true;
  micLabel.textContent = text;
  holdBtn.focus({ preventScroll: true });
  announce(text);
}

replay.addEventListener('click', resetAll);

function resetAll(){
  phase = 'idle';
  breath = 0; holdPointer = holdKey = false; scripted = -1; everBlew = false;
  holdBtn.classList.remove('is-holding');
  window.wishDone = false;
  smoke.length = 0;
  for (const c of candles){ c.lit = true; c.health = 1; c.out = 0; }

  replay.classList.remove('is-shown');
  replay.hidden = true;
  msg.hidden = true;
  titleChars.forEach(ch => { ch.getAnimations().forEach(a => a.cancel()); });
  msgEyebrow.getAnimations().forEach(a => a.cancel());
  msgSub.getAnimations().forEach(a => a.cancel());
  eyebrow.classList.remove('is-out');
  controls.classList.remove('is-out');
  micBtn.disabled = false;
  micLabel.textContent = 'Use my breath';
  meter.hidden = true;
  meterFill.style.transform = 'scaleX(0)';
  announce('Candles relit.');
}

/* ============================================================
   SIZING + BOOT
   ============================================================ */
function resize(){
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = canvas.clientWidth;
  H = canvas.clientHeight;
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  layout();
  if (reduceMotion) drawStill();
}
let resizeRAF = 0;
window.addEventListener('resize', () => {
  if (resizeRAF) return;
  resizeRAF = requestAnimationFrame(() => { resizeRAF = 0; resize(); });
});

splitTitle();
resize();

/* the cake is fitted to the measured control stack, and the webfont changes
   how tall that stack is — re-fit once it lands */
if (document.fonts && document.fonts.ready) document.fonts.ready.then(resize);

if (reduceMotion){
  drawStill();
} else {
  startLoop();
  requestAnimationFrame(() => {
    eyebrow.classList.add('is-in');
    controls.classList.add('is-in');
  });
}

/* pause the loop when the tab is hidden — no point burning a GPU on a
   cake nobody is looking at */
document.addEventListener('visibilitychange', () => {
  if (reduceMotion || phase === 'done') return;
  if (document.hidden) stopLoop(); else startLoop();
});

/* a read-only seam so the recorder rig and automated checks can see what the
   physics is actually doing without reaching into module scope */
window.wishDebug = {
  get breath(){ return breath; },
  get phase(){ return phase; },
  get lit(){ return litCount(); },
  get holding(){ return holding(); },
  get health(){ return candles.map(c => +c.health.toFixed(2)); },
  get fps(){ return Math.round(fps); },
  /* where the drawn scene actually sits, so responsive checks can assert
     against the art rather than guessing from the viewport */
  get geom(){
    return {
      cakeW, cakeTopY, cakeBottomY,
      cakeBottom: cakeBottomY + cakeRy * 1.3,
      flameTop: cakeTopY - candleH - candleW * 0.5 - flameH,
    };
  },
};

/* ============================================================
   RECORDING HOOK — the rig blows after its own pre-roll
   ============================================================ */
if (isRecord){
  window.wishAPI = {
    start(){
      recT0 = performance.now();
      cue('start');
      /* a puff with a real shape: ramp up, hold, tail off */
      const t0 = performance.now();
      scripted = 0;
      const tick = () => {
        const e = (performance.now() - t0) / 1000;
        scripted = e < 0.45 ? smoothstep(0, 0.45, e) : 1;
        if (phase === 'idle') requestAnimationFrame(tick);
        else scripted = -1;
      };
      requestAnimationFrame(tick);
    },
    replay(){ resetAll(); },
  };
}
