/**
 * 3D Luxury Real-Type Ticket Dispenser Engine
 * - Side Floating Straight-Line Control Dock (Clean Unblocked Center for Instagram Reels)
 * - Dock Side Switcher (Right <-> Left)
 * - Distinct High-Contrast Vector Badges for Each Preset
 * - Dynamic Live Date & Time ("Today Now")
 * - Default Cardholder: Usman Shams | Default Price: $99.99
 * - Full Presets: Event Ticket, Apple Store, Artisan Coffee, Luxury Boutique, First Class
 * - Enhanced Web Audio Synthesizer (Thermal Feed, Cutter Blade Slice, Paper Tear)
 */

document.addEventListener('DOMContentLoaded', () => {

  // ══════════════════════════════════════════════════════════
  // HELPER: FORMAT CURRENT LIVE DATE & TIME ("TODAY NOW")
  // ══════════════════════════════════════════════════════════
  function getNowFormatted() {
    const now = new Date();
    const day = now.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[now.getMonth()];
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${day} ${month} ${year} · ${hours}:${minutes}`;
  }

  // ══════════════════════════════════════════════════════════
  // DOM REFERENCES
  // ══════════════════════════════════════════════════════════
  const printerStage = document.getElementById('printerStage');
  const machineUnit = document.getElementById('machineUnit');
  const ticketCard = document.getElementById('ticketCard');
  const cutterBladeFlash = document.getElementById('cutterBladeFlash');
  const slitGlow = document.getElementById('slitGlow');
  const hoodLed = document.getElementById('hoodLed');

  // Side Dock Action Buttons
  const btnPrintReceipt = document.getElementById('btnPrintReceipt');
  const btnPrintText = document.getElementById('btnPrintText');
  const btnTearReceipt = document.getElementById('btnTearReceipt');
  const btnVideoMode = document.getElementById('btnVideoMode');
  const btnToggleDockSide = document.getElementById('btnToggleDockSide');
  const videoModeExitHint = document.getElementById('videoModeExitHint');

  // Mode Buttons
  const btnModeSmooth = document.getElementById('btnModeSmooth');
  const btnModeClassic = document.getElementById('btnModeClassic');
  const modeBtns = [btnModeSmooth, btnModeClassic];

  // Presets
  const btnPresetsMenu = document.getElementById('btnPresetsMenu');
  const presetDropdown = document.getElementById('presetDropdown');
  const presetSelectorWrap = document.querySelector('.preset-selector-wrap');
  const currentPresetName = document.getElementById('currentPresetName');
  const presetBadgeIcon = document.getElementById('presetBadgeIcon');
  const presetItems = document.querySelectorAll('.preset-item');

  // Sound & Theme
  const btnSoundToggle = document.getElementById('btnSoundToggle');
  const soundOnSvg = document.querySelector('.sound-on-svg');
  const soundOffSvg = document.querySelector('.sound-off-svg');
  const btnThemeToggle = document.getElementById('btnThemeToggle');

  // Settings Modal Elements
  const btnOpenSettings = document.getElementById('btnOpenSettings');
  const btnCloseSettings = document.getElementById('btnCloseSettings');
  const settingsBackdrop = document.getElementById('settingsBackdrop');
  const settingsModal = document.getElementById('settingsModal');
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabPanes = document.querySelectorAll('.tab-pane');
  const btnResetDefaults = document.getElementById('btnResetDefaults');
  const btnApplySettings = document.getElementById('btnApplySettings');

  // Ticket Card Elements
  const statusBadge = document.getElementById('statusBadge');
  const badgeIconInner = document.getElementById('badgeIconInner');
  const receiptTitle = document.getElementById('receiptTitle');
  const receiptSubtitle = document.getElementById('receiptSubtitle');
  const lblTicketId = document.getElementById('lblTicketId');
  const valTicketId = document.getElementById('valTicketId');
  const lblAmount = document.getElementById('lblAmount');
  const valAmount = document.getElementById('valAmount');
  const lblDate = document.getElementById('lblDate');
  const valDate = document.getElementById('valDate');
  const valCustom = document.getElementById('valCustom');
  const valCardholder = document.getElementById('valCardholder');
  const valCardNumber = document.getElementById('valCardNumber');
  const mcLogo = document.getElementById('mcLogo');
  const visaLogo = document.getElementById('visaLogo');
  const appleLogo = document.getElementById('appleLogo');
  const barcodeContainer = document.getElementById('barcodeContainer');
  const qrcodeContainer = document.getElementById('qrcodeContainer');
  const valBarcodeNum = document.getElementById('valBarcodeNum');

  // Confetti Canvas
  const confettiCanvas = document.getElementById('confettiCanvas');
  const ctx = confettiCanvas.getContext('2d');

  // ══════════════════════════════════════════════════════════
  // DISTINCT HIGH-CONTRAST VECTOR BADGE ICONS
  // ══════════════════════════════════════════════════════════
  const BADGE_SVGS = {
    // 🎟️ VIP Event Ticket Icon
    event: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z"/>
        <line x1="12" y1="7" x2="12" y2="17" stroke-dasharray="2 2"/>
      </svg>
    `,
    // 🍎 Official Apple Logo Icon
    apple: `
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.85c.62-.77 1.04-1.84.92-2.85-.92.04-2.02.62-2.66 1.38-.56.65-1.05 1.73-.92 2.76 1.02.08 2.05-.53 2.66-1.29z"/>
      </svg>
    `,
    // ☕ Steaming Coffee Cup Icon
    coffee: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M18 8h1a4 4 0 0 1 0 8h-1"/>
        <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"/>
        <line x1="6" y1="1" x2="6" y2="4"/>
        <line x1="10" y1="1" x2="10" y2="4"/>
        <line x1="14" y1="1" x2="14" y2="4"/>
      </svg>
    `,
    // 💎 Luxury Maison Diamond Icon
    boutique: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 3h12l4 6-10 13L2 9z"/>
        <path d="M11 3 8 9l4 13 4-13-3-6"/>
        <path d="M2 9h20"/>
      </svg>
    `,
    // ✈️ First Class Jet Icon
    flight: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3.5c-.5-.5-2.5 0-4 1.5L13.5 8.5 5.3 6.7c-.6-.1-1.2.1-1.5.7l-.4.7 6.2 3.7-3.7 3.7-2.3-.5c-.4-.1-.8.1-1 .4l-.3.4 3 2.1 2.1 3 .4-.3c.3-.2.5-.6.4-1l-.5-2.3 3.7-3.7 3.7 6.2.7-.4c.6-.3.8-.9.7-1.5z"/>
      </svg>
    `,
    // Emerald Verified Checkmark
    checkmark: `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    `
  };

  // ══════════════════════════════════════════════════════════
  // APP CONFIGURATION & PRESETS
  // ══════════════════════════════════════════════════════════
  const PRESETS = {
    event: {
      name: 'Event Ticket',
      icon: '🎟️',
      title: 'Thank you!',
      subtitle: 'Your ticket has been issued\nsuccessfully',
      ticketIdLabel: 'TICKET ID',
      ticketId: '0120034399434',
      amount: '$99.99',
      date: getNowFormatted(),
      status: 'Confirmed',
      cardholder: 'Usman Shams',
      cardType: 'mastercard',
      cardNumber: '•••• 8237',
      codeType: 'barcode',
      barcode: '2   8937261   273610',
      badge: 'event',
      edge: 'edge-rounded',
      skin: 'skin-gold'
    },
    apple: {
      name: 'Apple Store',
      icon: '🍎',
      title: 'Apple Store',
      subtitle: 'Fifth Avenue · New York\nReceipt #AP-9842104',
      ticketIdLabel: 'ORDER NO',
      ticketId: 'W984210491823',
      amount: '$1,199.00',
      date: getNowFormatted(),
      status: 'Paid in Full',
      cardholder: 'Usman Shams',
      cardType: 'applepay',
      cardNumber: 'Apple Pay (•••• 9012)',
      codeType: 'qrcode',
      barcode: '9   1827364   102938',
      badge: 'apple',
      edge: 'edge-rounded',
      skin: 'skin-titanium'
    },
    coffee: {
      name: 'Artisan Coffee',
      icon: '☕',
      title: 'Artisan Roasters',
      subtitle: 'Fresh Brew & Bakery\nTable #08 · Order Ready',
      ticketIdLabel: 'RECEIPT #',
      ticketId: 'CF-84920418',
      amount: '$14.50',
      date: getNowFormatted(),
      status: 'Served',
      cardholder: 'Usman Shams',
      cardType: 'visa',
      cardNumber: '•••• 4192',
      codeType: 'barcode',
      barcode: '4   9281723   991824',
      badge: 'coffee',
      edge: 'edge-thermal-cut',
      skin: 'skin-silver'
    },
    boutique: {
      name: 'Luxury Boutique',
      icon: '💎',
      title: 'Maison De Luxe',
      subtitle: 'Haute Couture & Jewelry\nCertificate of Authenticity',
      ticketIdLabel: 'INVOICE ID',
      ticketId: 'LX-773910482',
      amount: '$240.00',
      date: getNowFormatted(),
      status: 'Verified VIP',
      cardholder: 'Usman Shams',
      cardType: 'mastercard',
      cardNumber: '•••• 6631',
      codeType: 'barcode',
      barcode: '7   1029384   551920',
      badge: 'boutique',
      edge: 'edge-perforated',
      skin: 'skin-noir'
    },
    flight: {
      name: 'Boarding Pass',
      icon: '✈️',
      title: 'Boarding Pass',
      subtitle: 'First Class Cabin · Gate B12\nSkyPriority Access',
      ticketIdLabel: 'BOARDING PASS',
      ticketId: 'BA-77291048',
      amount: '$680.00',
      date: getNowFormatted(),
      status: 'Priority Zone 1',
      cardholder: 'Usman Shams',
      cardType: 'applepay',
      cardNumber: 'Apple Pay (•••• 3319)',
      codeType: 'qrcode',
      barcode: '8   3829104   772819',
      badge: 'flight',
      edge: 'edge-serrated',
      skin: 'skin-rosegold'
    }
  };

  // State
  let currentPresetKey = 'event';
  let state = 'idle'; // 'idle' | 'printing' | 'printed' | 'tearing'
  let currentMode = 'smooth'; // 'smooth' | 'classic'
  let printSpeed = 'normal'; // 'fast' (1400ms) | 'normal' (2500ms) | 'slow' (4000ms)
  let soundEnabled = true;
  let currentSkin = 'skin-gold';
  let currentEdge = 'edge-rounded';
  let currentBadge = 'event';
  let currentCodeType = 'barcode';
  let confettiStyle = 'multi'; // 'multi' | 'gold' | 'none'
  const themes = ['theme-studio', 'theme-dark', 'theme-pure'];
  let currentThemeIndex = 0;

  function getDurationMs() {
    if (printSpeed === 'fast') return 1400;
    if (printSpeed === 'slow') return 4000;
    return 2500;
  }

  // ══════════════════════════════════════════════════════════
  // WEB AUDIO SYNTHESIZER
  // ══════════════════════════════════════════════════════════
  let audioCtx = null;

  function initAudio() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  // Thermal Motor Sound
  function playPrintAudio(mode = 'smooth', durationMs = 2500) {
    if (!soundEnabled || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const durSec = durationMs / 1000;

      if (mode === 'classic') {
        const stepCount = 16;
        const stepInterval = durSec / stepCount;
        for (let i = 0; i < stepCount; i++) {
          const t = now + i * stepInterval;
          const osc = audioCtx.createOscillator();
          const g = audioCtx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(190 + (i % 4) * 18, t);

          g.gain.setValueAtTime(0.06, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

          osc.connect(g);
          g.connect(audioCtx.destination);
          osc.start(t);
          osc.stop(t + 0.08);
        }
      } else {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.linearRampToValueAtTime(280, now + durSec);

        const bufferSize = audioCtx.sampleRate * durSec;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.05;
        }
        const noise = audioCtx.createBufferSource();
        noise.buffer = buffer;

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.value = 2400;
        filter.Q.value = 2.5;

        g.gain.setValueAtTime(0.04, now);
        g.gain.linearRampToValueAtTime(0.06, now + 0.1);
        g.gain.linearRampToValueAtTime(0.03, now + durSec - 0.2);
        g.gain.exponentialRampToValueAtTime(0.0001, now + durSec);

        osc.connect(g);
        noise.connect(filter);
        filter.connect(g);
        g.connect(audioCtx.destination);

        osc.start(now);
        noise.start(now);
        osc.stop(now + durSec);
        noise.stop(now + durSec);
      }
    } catch (e) {
      console.warn("Print sound error", e);
    }
  }

  // Cutter Blade Slice Sound
  function playBladeCutAudio() {
    if (!soundEnabled || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, now);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.12);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    } catch (e) {
      console.warn("Cut sound error", e);
    }
  }

  // Paper Rip Sound
  function playTearAudio() {
    if (!soundEnabled || !audioCtx) return;
    try {
      const now = audioCtx.currentTime;
      const duration = 0.35;
      const bufferSize = audioCtx.sampleRate * duration;
      const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2400, now);
      filter.frequency.exponentialRampToValueAtTime(900, now + duration);

      const gain = audioCtx.createGain();
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      noise.start(now);
    } catch (e) {
      console.warn("Tear sound error", e);
    }
  }

  // ══════════════════════════════════════════════════════════
  // RENDER & APPLY DATA
  // ══════════════════════════════════════════════════════════
  function applyPreset(key) {
    const data = PRESETS[key] || PRESETS.event;
    currentPresetKey = key;
    currentPresetName.textContent = data.name;
    presetBadgeIcon.textContent = data.icon;

    // Fill Elements
    receiptTitle.textContent = data.title;
    receiptSubtitle.innerHTML = data.subtitle.replace('\n', '<br>');
    lblTicketId.textContent = data.ticketIdLabel;
    valTicketId.textContent = data.ticketId;
    valAmount.textContent = data.amount;
    valDate.textContent = data.date;
    valCustom.textContent = data.status;
    valCardholder.textContent = data.cardholder;
    valCardNumber.textContent = data.cardNumber;
    valBarcodeNum.innerHTML = data.barcode;

    // Payment Logo
    mcLogo.classList.add('hidden');
    visaLogo.classList.add('hidden');
    appleLogo.classList.add('hidden');
    if (data.cardType === 'visa') visaLogo.classList.remove('hidden');
    else if (data.cardType === 'applepay') appleLogo.classList.remove('hidden');
    else mcLogo.classList.remove('hidden');

    // Code Type
    setCodeType(data.codeType);

    // Badge
    setBadge(data.badge);

    // Edge
    setEdge(data.edge);

    // Skin
    setSkin(data.skin);

    // Sync input fields in Settings modal
    document.getElementById('inpTitle').value = data.title;
    document.getElementById('inpSubtitle').value = data.subtitle.replace('\n', ' ');
    document.getElementById('inpTicketId').value = data.ticketId;
    document.getElementById('inpAmount').value = data.amount;
    document.getElementById('inpDate').value = data.date;
    document.getElementById('inpCardholder').value = data.cardholder;
    document.getElementById('inpCustomStatus').value = data.status;
    document.getElementById('selPaymentBrand').value = data.cardType;
  }

  function setBadge(type) {
    currentBadge = type;
    statusBadge.className = `status-badge badge-${type}`;
    badgeIconInner.innerHTML = BADGE_SVGS[type] || BADGE_SVGS.event;

    // Update settings pills
    document.querySelectorAll('#badgeTypeGroup .pill-option').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-badge') === type);
    });
  }

  function setEdge(edgeClass) {
    currentEdge = edgeClass;
    ticketCard.classList.remove('edge-rounded', 'edge-thermal-cut', 'edge-perforated', 'edge-serrated');
    ticketCard.classList.add(edgeClass);

    // Update settings pills
    document.querySelectorAll('#edgeStyleGroup .pill-option').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-edge') === edgeClass);
    });
  }

  function setSkin(skinClass) {
    currentSkin = skinClass;
    machineUnit.classList.remove('skin-gold', 'skin-titanium', 'skin-noir', 'skin-rosegold', 'skin-silver');
    machineUnit.classList.add(skinClass);

    // Update settings swatches
    document.querySelectorAll('#skinSelectGroup .swatch-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-skin') === skinClass);
    });
  }

  function setCodeType(type) {
    currentCodeType = type;
    if (type === 'qrcode') {
      barcodeContainer.classList.add('hidden');
      qrcodeContainer.classList.remove('hidden');
    } else {
      barcodeContainer.classList.remove('hidden');
      qrcodeContainer.classList.add('hidden');
    }

    document.querySelectorAll('#codeTypeGroup .seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-codetype') === type);
    });
  }

  // ══════════════════════════════════════════════════════════
  // PRINT & TEAR SEQUENCES
  // ══════════════════════════════════════════════════════════
  function triggerFlash() {
    cutterBladeFlash.classList.remove('active');
    void cutterBladeFlash.offsetWidth; // Force Reflow
    cutterBladeFlash.classList.add('active');
    setTimeout(() => {
      cutterBladeFlash.classList.remove('active');
    }, 380);
  }

  function startPrintSequence() {
    if (state !== 'idle') return;
    state = 'printing';

    const duration = getDurationMs();

    // UI Updates
    btnPrintReceipt.disabled = true;
    btnPrintReceipt.classList.add('printing');
    btnPrintText.textContent = '…';

    hoodLed.classList.add('printing');
    slitGlow.classList.add('active');

    // Initial Cutter flash on feed start
    triggerFlash();

    // Sound
    playPrintAudio(currentMode, duration);

    // Apply Animation Class based on Mode
    ticketCard.classList.remove('retracted', 'printed', 'tearing', 'printing-smooth', 'printing-classic');
    const animClass = currentMode === 'classic' ? 'printing-classic' : 'printing-smooth';
    
    // Set custom animation duration
    ticketCard.style.animationDuration = `${duration}ms`;
    ticketCard.classList.add(animClass);

    // Upon Complete Rollout
    setTimeout(() => {
      ticketCard.classList.remove('printing-smooth', 'printing-classic');
      ticketCard.classList.add('printed');

      slitGlow.classList.remove('active');
      hoodLed.classList.remove('printing');

      // Authentic Cutter Blade Cut Flash & Sound
      triggerFlash();
      playBladeCutAudio();

      state = 'printed';

      btnPrintReceipt.classList.add('hidden');
      btnTearReceipt.classList.remove('hidden');

      // Celebratory Confetti Burst!
      if (confettiStyle !== 'none') {
        setTimeout(() => {
          launchConfetti(confettiStyle);
        }, 120);
      }

    }, duration);
  }

  function tearReceipt() {
    if (state !== 'printed') return;
    state = 'tearing';

    triggerFlash();
    playTearAudio();

    ticketCard.classList.remove('printed');
    ticketCard.classList.add('tearing');

    setTimeout(() => {
      ticketCard.classList.remove('tearing');
      ticketCard.classList.add('retracted');

      btnTearReceipt.classList.add('hidden');
      btnPrintReceipt.classList.remove('hidden', 'printing');
      btnPrintReceipt.disabled = false;
      btnPrintText.textContent = 'Print';

      state = 'idle';
    }, 560);
  }

  // ══════════════════════════════════════════════════════════
  // EVENT LISTENERS & INTERACTIVITY
  // ══════════════════════════════════════════════════════════

  // Auto-Print on Load
  setTimeout(() => {
    applyPreset('event');
    startPrintSequence();
  }, 450);

  // Mode Buttons
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      initAudio();
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.getAttribute('data-mode');

      if (state === 'printed') {
        tearReceipt();
        setTimeout(() => startPrintSequence(), 620);
      }
    });
  });

  // Presets Dropdown Toggle
  btnPresetsMenu.addEventListener('click', (e) => {
    e.stopPropagation();
    presetSelectorWrap.classList.toggle('open');
    presetDropdown.classList.toggle('hidden');
  });

  document.addEventListener('click', () => {
    presetSelectorWrap.classList.remove('open');
    presetDropdown.classList.add('hidden');
  });

  // Preset Item Click
  presetItems.forEach(item => {
    item.addEventListener('click', (e) => {
      e.stopPropagation();
      initAudio();
      presetItems.forEach(i => i.classList.remove('active'));
      item.classList.add('active');
      const presetKey = item.getAttribute('data-preset');
      
      presetSelectorWrap.classList.remove('open');
      presetDropdown.classList.add('hidden');

      // Update date to now when changing preset
      PRESETS[presetKey].date = getNowFormatted();
      applyPreset(presetKey);

      if (state === 'printed') {
        tearReceipt();
        setTimeout(() => startPrintSequence(), 620);
      } else if (state === 'idle') {
        startPrintSequence();
      }
    });
  });

  // Flip Dock Side (Left <-> Right)
  btnToggleDockSide.addEventListener('click', () => {
    if (document.body.classList.contains('dock-right')) {
      document.body.classList.remove('dock-right');
      document.body.classList.add('dock-left');
      btnToggleDockSide.setAttribute('title', 'Docked on Left (Click to flip to Right)');
    } else {
      document.body.classList.remove('dock-left');
      document.body.classList.add('dock-right');
      btnToggleDockSide.setAttribute('title', 'Docked on Right (Click to flip to Left)');
    }
  });

  // Video Mode Toggle (Clean Screen Recording)
  function toggleVideoMode() {
    const isVideoMode = document.body.classList.toggle('video-mode');
    if (isVideoMode) {
      videoModeExitHint.classList.remove('hidden');
      setTimeout(() => videoModeExitHint.classList.add('hidden'), 3500);
      
      // Auto re-trigger print for crisp recording
      if (state === 'printed') {
        tearReceipt();
        setTimeout(() => startPrintSequence(), 650);
      } else if (state === 'idle') {
        startPrintSequence();
      }
    } else {
      videoModeExitHint.classList.add('hidden');
    }
  }

  btnVideoMode.addEventListener('click', toggleVideoMode);

  // Sound Toggle
  btnSoundToggle.addEventListener('click', () => {
    initAudio();
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
      soundOnSvg.classList.remove('hidden');
      soundOffSvg.classList.add('hidden');
      btnSoundToggle.setAttribute('title', 'Sound is ON');
    } else {
      soundOnSvg.classList.add('hidden');
      soundOffSvg.classList.remove('hidden');
      btnSoundToggle.setAttribute('title', 'Sound is OFF');
    }
  });

  // Theme Toggle
  btnThemeToggle.addEventListener('click', () => {
    themes.forEach(t => document.body.classList.remove(t));
    currentThemeIndex = (currentThemeIndex + 1) % themes.length;
    document.body.classList.add(themes[currentThemeIndex]);
  });

  // Action Buttons
  btnPrintReceipt.addEventListener('click', () => {
    initAudio();
    if (state === 'idle') startPrintSequence();
  });

  btnTearReceipt.addEventListener('click', () => {
    initAudio();
    if (state === 'printed') tearReceipt();
  });

  ticketCard.addEventListener('click', () => {
    initAudio();
    if (state === 'printed') tearReceipt();
  });

  // ══════════════════════════════════════════════════════════
  // SETTINGS MODAL HANDLERS
  // ══════════════════════════════════════════════════════════
  function openSettings() {
    settingsBackdrop.classList.remove('hidden');
  }

  function closeSettings() {
    settingsBackdrop.classList.add('hidden');
  }

  btnOpenSettings.addEventListener('click', openSettings);
  btnCloseSettings.addEventListener('click', closeSettings);

  settingsBackdrop.addEventListener('click', (e) => {
    if (e.target === settingsBackdrop) closeSettings();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!settingsBackdrop.classList.contains('hidden')) {
        closeSettings();
      } else if (document.body.classList.contains('video-mode')) {
        document.body.classList.remove('video-mode');
        videoModeExitHint.classList.add('hidden');
      }
    }
  });

  // Tap anywhere on background to exit video mode
  document.body.addEventListener('click', (e) => {
    if (document.body.classList.contains('video-mode') && !ticketCard.contains(e.target)) {
      document.body.classList.remove('video-mode');
      videoModeExitHint.classList.add('hidden');
    }
  });

  // Tabs Navigation inside Modal
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabPanes.forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetTab = btn.getAttribute('data-tab');
      document.getElementById(targetTab)?.classList.add('active');
    });
  });

  // Modal Settings Controls
  document.querySelectorAll('#badgeTypeGroup .pill-option').forEach(btn => {
    btn.addEventListener('click', () => {
      setBadge(btn.getAttribute('data-badge'));
    });
  });

  document.querySelectorAll('#edgeStyleGroup .pill-option').forEach(btn => {
    btn.addEventListener('click', () => {
      setEdge(btn.getAttribute('data-edge'));
    });
  });

  document.querySelectorAll('#skinSelectGroup .swatch-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setSkin(btn.getAttribute('data-skin'));
    });
  });

  document.querySelectorAll('#codeTypeGroup .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setCodeType(btn.getAttribute('data-codetype'));
    });
  });

  document.querySelectorAll('#themeGroup .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#themeGroup .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const theme = btn.getAttribute('data-theme');
      themes.forEach(t => document.body.classList.remove(t));
      document.body.classList.add(theme);
    });
  });

  document.querySelectorAll('#motionTypeGroup .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#motionTypeGroup .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentMode = btn.getAttribute('data-motion');
      modeBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-mode') === currentMode));
    });
  });

  document.querySelectorAll('#speedGroup .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#speedGroup .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      printSpeed = btn.getAttribute('data-speed');
    });
  });

  document.querySelectorAll('#confettiStyleGroup .seg-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#confettiStyleGroup .seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      confettiStyle = btn.getAttribute('data-confetti');
    });
  });

  // Apply & Re-Print from Modal
  btnApplySettings.addEventListener('click', () => {
    receiptTitle.textContent = document.getElementById('inpTitle').value || 'Thank you!';
    receiptSubtitle.textContent = document.getElementById('inpSubtitle').value || '';
    valTicketId.textContent = document.getElementById('inpTicketId').value || '00000000';
    valAmount.textContent = document.getElementById('inpAmount').value || '$99.99';
    valDate.textContent = document.getElementById('inpDate').value || getNowFormatted();
    valCardholder.textContent = document.getElementById('inpCardholder').value || 'Usman Shams';
    valCustom.textContent = document.getElementById('inpCustomStatus').value || 'Confirmed';

    const cardBrand = document.getElementById('selPaymentBrand').value;
    mcLogo.classList.add('hidden');
    visaLogo.classList.add('hidden');
    appleLogo.classList.add('hidden');
    if (cardBrand === 'visa') {
      visaLogo.classList.remove('hidden');
      valCardNumber.textContent = '•••• 4192';
    } else if (cardBrand === 'applepay') {
      appleLogo.classList.remove('hidden');
      valCardNumber.textContent = 'Apple Pay';
    } else {
      mcLogo.classList.remove('hidden');
      valCardNumber.textContent = '•••• 8237';
    }

    closeSettings();

    if (state === 'printed') {
      tearReceipt();
      setTimeout(() => startPrintSequence(), 620);
    } else if (state === 'idle') {
      startPrintSequence();
    }
  });

  // Reset Defaults
  btnResetDefaults.addEventListener('click', () => {
    applyPreset('event');
    closeSettings();
    if (state === 'printed') {
      tearReceipt();
      setTimeout(() => startPrintSequence(), 620);
    }
  });

  // ══════════════════════════════════════════════════════════
  // CONFETTI BURST ENGINE
  // ══════════════════════════════════════════════════════════
  let particles = [];
  let confettiAnimationId = null;

  function resizeCanvas() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const MULTI_COLORS = [
    '#f59e0b', '#3b82f6', '#10b981', '#ec4899', 
    '#8b5cf6', '#6366f1', '#fbbf24', '#06b6d4', '#ffffff'
  ];
  const GOLD_COLORS = [
    '#fbbf24', '#f59e0b', '#d97706', '#fde68a', '#fef3c7', '#ffffff'
  ];

  function createConfettiParticle(x, y, style = 'multi') {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4.5 + Math.random() * 9.5;
    const colorPalette = style === 'gold' ? GOLD_COLORS : MULTI_COLORS;
    return {
      x, y,
      vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1),
      vy: -(6 + Math.random() * 10),
      gravity: 0.24 + Math.random() * 0.12,
      color: colorPalette[Math.floor(Math.random() * colorPalette.length)],
      shape: Math.random() > 0.4 ? 'rect' : (Math.random() > 0.5 ? 'circle' : 'triangle'),
      size: 5 + Math.random() * 8,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 8,
      opacity: 1,
      decay: 0.012 + Math.random() * 0.008,
    };
  }

  function drawConfettiParticle(p) {
    ctx.save();
    ctx.globalAlpha = p.opacity;
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rotation * Math.PI) / 180);
    ctx.fillStyle = p.color;

    if (p.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.shape === 'rect') {
      ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size / 1.5);
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -p.size / 2);
      ctx.lineTo(p.size / 2, p.size / 2);
      ctx.lineTo(-p.size / 2, p.size / 2);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function renderConfetti() {
    ctx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    particles = particles.filter(p => p.opacity > 0 && p.y < confettiCanvas.height + 50);
    
    particles.forEach(p => {
      p.x += p.vx;
      p.vy += p.gravity;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.vx *= 0.99;
      p.opacity -= p.decay;
      drawConfettiParticle(p);
    });

    if (particles.length > 0) {
      confettiAnimationId = requestAnimationFrame(renderConfetti);
    }
  }

  function launchConfetti(style = 'multi') {
    if (confettiAnimationId) {
      cancelAnimationFrame(confettiAnimationId);
    }
    particles = [];
    
    const W = confettiCanvas.width;
    const H = confettiCanvas.height;

    const burstOrigins = [
      { x: W * 0.3, y: H * 0.35, count: 50 },
      { x: W * 0.5, y: H * 0.30, count: 80 },
      { x: W * 0.7, y: H * 0.35, count: 50 },
    ];

    burstOrigins.forEach(origin => {
      for (let i = 0; i < origin.count; i++) {
        particles.push(createConfettiParticle(
          origin.x + (Math.random() - 0.5) * 40,
          origin.y,
          style
        ));
      }
    });

    renderConfetti();

    // 2nd wave
    setTimeout(() => {
      for (let i = 0; i < 40; i++) {
        particles.push(createConfettiParticle(
          W * (0.35 + Math.random() * 0.3),
          H * 0.3,
          style
        ));
      }
    }, 300);
  }

});
