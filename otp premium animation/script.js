/* ============================================
   Verify Your Number - Hyper Process Circulation Engine
   Supports Light/Cream & Dark Theme Toggle
   ============================================ */

// Sound Engine
class SoundEngine {
    constructor() { this.ctx = null; }

    init() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    }

    playType() {
        this.init(); if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(1200, t);
        o.frequency.exponentialRampToValueAtTime(350, t + 0.015);
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.015);
        o.connect(g).connect(this.ctx.destination);
        o.start(t); o.stop(t + 0.015);
    }

    playDelete() {
        this.init(); if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const o = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(800, t);
        o.frequency.exponentialRampToValueAtTime(200, t + 0.018);
        g.gain.setValueAtTime(0.05, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
        o.connect(g).connect(this.ctx.destination);
        o.start(t); o.stop(t + 0.018);
    }

    playSuccess() {
        this.init(); if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const notes = [
            { freq: 523.25, start: 0, dur: 0.12, vol: 0.10 },
            { freq: 659.25, start: 0.08, dur: 0.12, vol: 0.12 },
            { freq: 783.99, start: 0.16, dur: 0.15, vol: 0.14 },
            { freq: 1046.50, start: 0.24, dur: 0.8, vol: 0.16 }
        ];
        notes.forEach(n => {
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = 'sine';
            o.frequency.setValueAtTime(n.freq, t + n.start);
            g.gain.setValueAtTime(n.vol, t + n.start);
            g.gain.exponentialRampToValueAtTime(0.001, t + n.start + n.dur);
            o.connect(g).connect(this.ctx.destination);
            o.start(t + n.start); o.stop(t + n.start + n.dur);
        });
    }
}

// Canvas Confetti
class ParticleEngine {
    constructor() {
        this.canvas = document.createElement('canvas');
        this.canvas.style.cssText = 'position:fixed;inset:0;z-index:100;pointer-events:none;';
        document.body.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.animating = false;
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    startLoop() {
        if (this.animating) return;
        this.animating = true;
        this._animate();
    }

    confetti(x, y, count = 55) {
        const colors = ['#c4a265', '#22c55e', '#4ade80', '#16a34a', '#86efac', '#e8ddd0', '#ff5533'];
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = 4 + Math.random() * 8;
            this.particles.push({
                x, y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 3,
                life: 1,
                decay: 0.007 + Math.random() * 0.008,
                size: 4 + Math.random() * 5,
                color: colors[Math.floor(Math.random() * colors.length)],
                gravity: 0.08,
                rotation: Math.random() * 360,
                rotSpeed: (Math.random() - 0.5) * 10,
                isRect: Math.random() > 0.3
            });
        }
        this.startLoop();
    }

    _animate() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx; p.y += p.vy;
            p.life -= p.decay;
            if (p.gravity) p.vy += p.gravity;
            if (p.rotSpeed) p.rotation += p.rotSpeed;
            p.vx *= 0.99; p.vy *= 0.99;

            if (p.life <= 0) { this.particles.splice(i, 1); continue; }

            this.ctx.save();
            this.ctx.globalAlpha = Math.min(p.life, 1);
            this.ctx.fillStyle = p.color;

            if (p.isRect) {
                this.ctx.translate(p.x, p.y);
                this.ctx.rotate((p.rotation || 0) * Math.PI / 180);
                this.ctx.fillRect(-p.size / 2, -p.size * 0.4, p.size, p.size * 0.7);
            } else {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
                this.ctx.fill();
            }
            this.ctx.restore();
        }

        if (this.particles.length > 0) requestAnimationFrame(() => this._animate());
        else this.animating = false;
    }
}

// Main App
document.addEventListener('DOMContentLoaded', () => {
    const sound = new SoundEngine();
    const particles = new ParticleEngine();

    const body = document.body;
    const themeBtn = document.getElementById('theme-toggle-btn');

    const modalCard = document.getElementById('modal-card');
    const title = document.getElementById('title');
    const subtitle = document.getElementById('subtitle');

    const inputsRow = document.getElementById('inputs-row');
    const inputCells = document.querySelectorAll('.input-cell');
    const inputs = document.querySelectorAll('.otp-input');

    const circularStage = document.getElementById('circular-stage');
    const squareOrbitDigits = [
        document.getElementById('soc-0').querySelector('.digit-text'),
        document.getElementById('soc-1').querySelector('.digit-text'),
        document.getElementById('soc-2').querySelector('.digit-text'),
        document.getElementById('soc-3').querySelector('.digit-text')
    ];

    const resendText = document.getElementById('resend-text');
    const resendLink = document.getElementById('resend-link');
    const secureBadge = document.getElementById('secure-badge');

    let isProcessing = false;
    let isVerified = false;

    // Theme Toggle Handler
    themeBtn.addEventListener('click', () => {
        sound.playType();
        if (body.classList.contains('theme-light')) {
            body.classList.remove('theme-light');
            body.classList.add('theme-dark');
        } else {
            body.classList.remove('theme-dark');
            body.classList.add('theme-light');
        }
    });

    // Focus & Cell states
    function updateCells(activeIndex) {
        inputCells.forEach((cell, i) => {
            cell.classList.remove('active', 'filled');
            if (inputs[i].value.length > 0) cell.classList.add('filled');
        });
        if (activeIndex >= 0 && activeIndex < inputCells.length) {
            inputCells[activeIndex].classList.add('active');
        }
    }

    setTimeout(() => { inputs[0].focus(); updateCells(0); }, 300);

    // Cell Click Focus
    inputCells.forEach((cell, i) => {
        cell.addEventListener('click', () => {
            if (!isProcessing && !isVerified && !inputs[i].disabled) {
                inputs[i].focus();
            }
        });
    });

    // Input handlers
    inputs.forEach((input, index) => {
        input.addEventListener('focus', () => {
            if (!isProcessing && !isVerified) updateCells(index);
        });

        input.addEventListener('keypress', (e) => {
            if (!/\d/.test(e.key)) e.preventDefault();
        });

        input.addEventListener('input', (e) => {
            if (isProcessing || isVerified) return;
            let val = e.target.value.replace(/\D/g, '');
            e.target.value = val;

            if (val.length === 1) {
                sound.playType();

                if (index < inputs.length - 1) {
                    inputs[index + 1].disabled = false;
                    inputs[index + 1].focus();
                    updateCells(index + 1);
                } else {
                    updateCells(index);
                }
            } else {
                if (index < inputs.length - 1) inputs[index + 1].disabled = true;
                updateCells(index);
            }
            checkAllFilled();
        });

        input.addEventListener('keydown', (e) => {
            if (isProcessing || isVerified) return;
            if (e.key === 'Backspace' && e.target.value === '') {
                sound.playDelete();
                if (index > 0) {
                    inputs[index - 1].focus();
                    inputs[index - 1].value = '';
                    inputs[index].disabled = true;
                    updateCells(index - 1);
                }
            } else if (e.key === 'ArrowLeft' && index > 0) {
                inputs[index - 1].focus(); updateCells(index - 1);
            } else if (e.key === 'ArrowRight' && index < inputs.length - 1 && !inputs[index + 1].disabled) {
                inputs[index + 1].focus(); updateCells(index + 1);
            }
        });

        input.addEventListener('paste', (e) => {
            e.preventDefault();
            if (isProcessing || isVerified) return;
            const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
            if (!pasted) return;
            sound.playType();
            for (let i = 0; i < pasted.length && i < inputs.length; i++) {
                inputs[i].disabled = false;
                inputs[i].value = pasted[i];
                if (i < inputs.length - 1) inputs[i + 1].disabled = false;
            }
            const last = Math.min(pasted.length, inputs.length) - 1;
            inputs[last].focus();
            updateCells(last);
            checkAllFilled();
        });
    });

    function checkAllFilled() {
        const allFilled = Array.from(inputs).every(i => i.value.length === 1);
        if (allFilled && !isProcessing && !isVerified) {
            setTimeout(() => startCircularVerification(), 400);
        }
    }

    // =============================================
    // CIRCULAR CIRCULATION VERIFICATION (ALWAYS SUCCEEDS)
    // =============================================
    function startCircularVerification() {
        isProcessing = true;
        inputs.forEach(i => i.blur());
        updateCells(-1);

        // Synchronize entered digits into the 4 square orbit cards
        inputs.forEach((inp, i) => {
            squareOrbitDigits[i].textContent = inp.value;
        });

        // STEP 1: Hide square input row -> Reveal Circular Orbit Stage
        inputsRow.style.display = 'none';
        circularStage.className = 'circular-stage active';

        title.textContent = 'Verifying...';
        subtitle.textContent = 'Processing security authentication';

        // STEP 2: Slow circulation process runs for 3.2s -> Morphs into Green Tick!
        setTimeout(() => {
            showVerifiedSuccess();
        }, 3200);
    }

    function showVerifiedSuccess() {
        isVerified = true;
        isProcessing = false;

        sound.playSuccess();

        // Stage displays Green Checkmark in center!
        circularStage.className = 'circular-stage active is-success';
        modalCard.classList.add('is-success');

        title.textContent = 'Verified Successfully';
        subtitle.textContent = 'Your number has been verified.';

        // Confetti burst from stage center
        const stageRect = circularStage.getBoundingClientRect();
        const cx = stageRect.left + stageRect.width / 2;
        const cy = stageRect.top + stageRect.height / 2;
        particles.confetti(cx, cy, 60);

        resendText.style.display = 'none';
        secureBadge.classList.add('active');
    }

    // Resend Link
    resendLink.addEventListener('click', (e) => {
        e.preventDefault();
        sound.playType();
        inputs.forEach((inp, idx) => {
            inp.value = '';
            if (idx > 0) inp.disabled = true;
        });
        updateCells(0);
        inputs[0].focus();
    });
});
