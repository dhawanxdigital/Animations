/**
 * AstroBot - 3D Interactive Cyber Robot Authentication Engine
 * 
 * Features:
 * - 🤖 High-Fidelity 3D Cyber Mascot (Visor & Glowing LED Eyes)
 * - 🎨 Dynamic Multi-Theme System (Obsidian Dark, Cyber Midnight, Pure Light)
 * - 🌈 Live 3D Robot Customizer (White, Black, Gold, Purple)
 * - 💡 Live LED Eye Color Switcher (Cyan, Emerald, Amber, Pink)
 * - 👁️ Real-Time 3D Look-At IK (Head & LED Eyes track text typing across input fields)
 * - 🙈 Password Focus Animation:
 *     - Robot turns 150° around to show its back ("No Peeking!")
 *     - Both mechanical arms remain 100% visible, folded cutely on its back!
 *     - Head glances back over its shoulder with shy pink LED blush & wink.
 * - 🫣 Password Peeking Animation:
 *     - Robot turns back toward front and widens its LED eyes to sneak a peek!
 * - 🔊 Futuristic Web Audio Synthesizer (Servo whirrs, digital bleeps, fanfare)
 * - 📝 Full Form Validation, Mode Switch (Register / Sign In), Confetti Celebration
 */

// ============================================================================
// Web Audio Synthesizer (Cyber Robot Sound Effects)
// ============================================================================
class AstroBotAudio {
    constructor() {
        this.ctx = null;
        this.isMuted = false;
    }

    init() {
        if (!this.ctx) {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (AudioContext) {
                this.ctx = new AudioContext();
            }
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    toggleMute() {
        this.isMuted = !this.isMuted;
        return this.isMuted;
    }

    playBleep(freq = 680) {
        if (this.isMuted) return;
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, this.ctx.currentTime + 0.06);

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.07);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.07);
    }

    playServo() {
        if (this.isMuted) return;
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(540, this.ctx.currentTime + 0.12);
        osc.frequency.exponentialRampToValueAtTime(240, this.ctx.currentTime + 0.25);

        gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.12, this.ctx.currentTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.25);
    }

    playShy() {
        if (this.isMuted) return;
        this.init();
        if (!this.ctx) return;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(380, this.ctx.currentTime + 0.22);

        gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.22);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.22);
    }

    playSuccess() {
        if (this.isMuted) return;
        this.init();
        if (!this.ctx) return;

        const notes = [587.33, 739.99, 880.00, 1174.66];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;

            const startTime = this.ctx.currentTime + i * 0.08;
            gain.gain.setValueAtTime(0.001, startTime);
            gain.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.42);

            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(startTime);
            osc.stop(startTime + 0.42);
        });
    }
}

const audio = new AstroBotAudio();

// ============================================================================
// Three.js 3D AstroBot Mascot Engine
// ============================================================================
class AstroBot3D {
    constructor() {
        this.canvas = document.getElementById('robot-canvas');
        this.wrapper = document.getElementById('canvas-container');
        this.speechBubble = document.getElementById('robot-speech');
        this.speechText = document.getElementById('speech-text');

        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.clock = new THREE.Clock();

        // 3D Robot Rig Nodes
        this.robotRoot = null;
        this.headGroup = null;
        this.visorMesh = null;
        this.eyeLeft = null;
        this.eyeRight = null;
        this.blushLeft = null;
        this.blushRight = null;
        this.leftEar = null;
        this.rightEar = null;
        this.leftArm = null;
        this.rightArm = null;

        // Custom Materials
        this.matBody = null;
        this.matVisor = null;
        this.matLED = null;
        this.matBlush = null;
        this.matAccent = null;
        this.matChrome = null;

        // Lighting References
        this.ambientLight = null;
        this.keyLight = null;
        this.rimLight = null;

        // Kinematic & Rotation Targets
        this.targetRootRotY = 0; // Rotates robot around (0 to 150deg)
        this.targetHeadRot = new THREE.Euler(0, 0, 0);
        this.targetEyePos = new THREE.Vector2(0, 0);
        this.targetLeftEyeScale = new THREE.Vector3(1, 1.18, 0.25);
        this.targetRightEyeScale = new THREE.Vector3(1, 1.18, 0.25);
        this.targetBlushOpacity = 0.0;

        this.targetLeftArm = { posX: -0.46, posY: -0.06, posZ: 0.26, rotX: 0.2, rotY: 0.1, rotZ: 0.2 };
        this.targetRightArm = { posX: 0.46, posY: -0.06, posZ: 0.26, rotX: 0.2, rotY: -0.1, rotZ: -0.2 };

        // State
        this.currentState = 'IDLE';
        this.blinkTimer = 0;
        this.speechTimeout = null;

        this.initThree();
        this.buildRobotMesh();
        this.setupEvents();
        this.animate();
    }

    initThree() {
        this.scene = new THREE.Scene();

        const width = this.wrapper.clientWidth || 280;
        const height = this.wrapper.clientHeight || 190;

        this.camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
        this.camera.position.set(0, 0.45, 3.8);
        this.camera.lookAt(0, 0.25, 0);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        this.renderer.setSize(width, height);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.outputEncoding = THREE.sRGBEncoding;

        // Studio Lighting
        this.ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
        this.scene.add(this.ambientLight);

        this.keyLight = new THREE.DirectionalLight(0xffffff, 1.4);
        this.keyLight.position.set(3, 5, 4);
        this.scene.add(this.keyLight);

        this.rimLight = new THREE.DirectionalLight(0x00f2fe, 1.3);
        this.rimLight.position.set(-4, 2, -2);
        this.scene.add(this.rimLight);
    }

    buildRobotMesh() {
        this.robotRoot = new THREE.Group();
        this.robotRoot.position.set(0, -0.18, 0);
        this.scene.add(this.robotRoot);

        // Materials
        this.matBody = new THREE.MeshStandardMaterial({
            color: 0xf8fafc,
            roughness: 0.18,
            metalness: 0.15
        });

        this.matVisor = new THREE.MeshStandardMaterial({
            color: 0x070b14,
            roughness: 0.1,
            metalness: 0.85
        });

        this.matLED = new THREE.MeshBasicMaterial({
            color: 0x00f2fe
        });

        this.matBlush = new THREE.MeshBasicMaterial({
            color: 0xff6b81,
            transparent: true,
            opacity: 0.0
        });

        this.matAccent = new THREE.MeshStandardMaterial({
            color: 0x6366f1,
            roughness: 0.3,
            metalness: 0.4
        });

        this.matChrome = new THREE.MeshStandardMaterial({
            color: 0xe2e8f0,
            roughness: 0.1,
            metalness: 0.9
        });

        // Torso / Neck Collar
        const torsoGeo = new THREE.CylinderGeometry(0.38, 0.48, 0.35, 32);
        const torso = new THREE.Mesh(torsoGeo, this.matBody);
        torso.position.y = -0.15;
        this.robotRoot.add(torso);

        const collarGeo = new THREE.TorusGeometry(0.36, 0.035, 16, 32);
        const collar = new THREE.Mesh(collarGeo, this.matAccent);
        collar.rotation.x = Math.PI / 2;
        collar.position.y = 0.02;
        this.robotRoot.add(collar);

        // Head Group
        this.headGroup = new THREE.Group();
        this.headGroup.position.set(0, 0.45, 0);
        this.robotRoot.add(this.headGroup);

        // Helmet Shell
        const helmetGeo = new THREE.SphereGeometry(0.54, 32, 32);
        helmetGeo.scale(1.08, 1.0, 1.0);
        const helmet = new THREE.Mesh(helmetGeo, this.matBody);
        this.headGroup.add(helmet);

        // Visor Screen
        const visorGeo = new THREE.SphereGeometry(0.49, 32, 32);
        visorGeo.scale(1.02, 0.84, 0.82);
        this.visorMesh = new THREE.Mesh(visorGeo, this.matVisor);
        this.visorMesh.position.set(0, 0.02, 0.20);
        this.headGroup.add(this.visorMesh);

        // Glowing LED Eyes
        const eyeGeo = new THREE.SphereGeometry(0.082, 24, 24);
        eyeGeo.scale(1.0, 1.18, 0.25);

        this.eyeLeft = new THREE.Mesh(eyeGeo, this.matLED);
        this.eyeLeft.position.set(-0.18, 0.04, 0.58);
        this.headGroup.add(this.eyeLeft);

        this.eyeRight = new THREE.Mesh(eyeGeo, this.matLED);
        this.eyeRight.position.set(0.18, 0.04, 0.58);
        this.headGroup.add(this.eyeRight);

        // Blush LED Indicators
        const blushGeo = new THREE.SphereGeometry(0.045, 16, 16);
        blushGeo.scale(1.5, 0.6, 0.2);

        this.blushLeft = new THREE.Mesh(blushGeo, this.matBlush);
        this.blushLeft.position.set(-0.24, -0.09, 0.56);
        this.headGroup.add(this.blushLeft);

        this.blushRight = new THREE.Mesh(blushGeo, this.matBlush);
        this.blushRight.position.set(0.24, -0.09, 0.56);
        this.headGroup.add(this.blushRight);

        // Side Ear Antennae
        const earPodGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.15, 24);
        const earRingGeo = new THREE.TorusGeometry(0.11, 0.02, 12, 24);

        this.leftEar = new THREE.Group();
        this.leftEar.position.set(-0.58, 0.04, 0);
        this.leftEar.rotation.z = Math.PI / 2;
        const leftPodMesh = new THREE.Mesh(earPodGeo, this.matAccent);
        const leftRingMesh = new THREE.Mesh(earRingGeo, this.matLED);
        leftRingMesh.position.y = 0.08;
        leftRingMesh.rotation.x = Math.PI / 2;
        this.leftEar.add(leftPodMesh, leftRingMesh);
        this.headGroup.add(this.leftEar);

        this.rightEar = new THREE.Group();
        this.rightEar.position.set(0.58, 0.04, 0);
        this.rightEar.rotation.z = -Math.PI / 2;
        const rightPodMesh = new THREE.Mesh(earPodGeo, this.matAccent);
        const rightRingMesh = new THREE.Mesh(earRingGeo, this.matLED);
        rightRingMesh.position.y = 0.08;
        rightRingMesh.rotation.x = Math.PI / 2;
        this.rightEar.add(rightPodMesh, rightRingMesh);
        this.headGroup.add(this.rightEar);

        // Top Antenna
        const topAntennaStemGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.22, 12);
        const topStem = new THREE.Mesh(topAntennaStemGeo, this.matChrome);
        topStem.position.set(0, 0.62, 0);
        this.headGroup.add(topStem);

        const topOrbGeo = new THREE.SphereGeometry(0.05, 16, 16);
        const topOrb = new THREE.Mesh(topOrbGeo, this.matLED);
        topOrb.position.set(0, 0.73, 0);
        this.headGroup.add(topOrb);

        // ====================================================================
        // 3D Articulated Arms (Attached to body)
        // ====================================================================
        this.leftArm = this.buildPaw(true);
        this.leftArm.position.set(-0.46, -0.06, 0.26);
        this.robotRoot.add(this.leftArm);

        this.rightArm = this.buildPaw(false);
        this.rightArm.position.set(0.46, -0.06, 0.26);
        this.robotRoot.add(this.rightArm);

        this.setArmRestPose();
    }

    buildPaw(isLeft) {
        const pawGroup = new THREE.Group();

        // Shoulder Joint
        const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 16), this.matChrome);
        pawGroup.add(shoulder);

        // Rounded Forearm Pod
        const armPod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.22, 16), this.matBody);
        armPod.position.set(0, -0.12, 0.06);
        armPod.rotation.x = -0.35;
        pawGroup.add(armPod);

        // Cute Rounded Hand
        const hand = new THREE.Mesh(new THREE.SphereGeometry(0.10, 16, 16), this.matBody);
        hand.scale.set(1.15, 0.85, 1.15);
        hand.position.set(0, -0.24, 0.14);
        pawGroup.add(hand);

        // Fingertip Accent
        const padAccent = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16), this.matAccent);
        padAccent.position.set(0, -0.28, 0.17);
        padAccent.rotation.x = Math.PI / 2;
        pawGroup.add(padAccent);

        return pawGroup;
    }

    // Customizer Colors
    setBodyColor(colorKey) {
        const colors = {
            white: 0xf8fafc,
            black: 0x18181b,
            gold: 0xf59e0b,
            purple: 0x8b5cf6
        };
        const selected = colors[colorKey] || colors.white;
        this.matBody.color.setHex(selected);
        audio.playBleep(720);
    }

    setLEDColor(colorKey) {
        const colors = {
            cyan: 0x00f2fe,
            emerald: 0x10b981,
            amber: 0xf59e0b,
            pink: 0xec4899
        };
        const selected = colors[colorKey] || colors.cyan;
        this.matLED.color.setHex(selected);
        this.rimLight.color.setHex(selected);
        audio.playBleep(840);
    }

    say(text, duration = 3000) {
        this.speechText.textContent = text;
        this.speechBubble.classList.add('visible');

        clearTimeout(this.speechTimeout);
        this.speechTimeout = setTimeout(() => {
            this.speechBubble.classList.remove('visible');
        }, duration);
    }

    // Arm Poses
    setArmRestPose() {
        this.targetLeftArm = {
            posX: -0.46, posY: -0.06, posZ: 0.26,
            rotX: 0.2, rotY: 0.1, rotZ: 0.2
        };
        this.targetRightArm = {
            posX: 0.46, posY: -0.06, posZ: 0.26,
            rotX: 0.2, rotY: -0.1, rotZ: -0.2
        };
    }

    setArmBackPose() {
        // Arms fold cutely on robot's back when turned around
        this.targetLeftArm = {
            posX: -0.38, posY: 0.05, posZ: 0.22,
            rotX: -0.6, rotY: 0.4, rotZ: 0.4
        };
        this.targetRightArm = {
            posX: 0.38, posY: 0.05, posZ: 0.22,
            rotX: -0.6, rotY: -0.4, rotZ: -0.4
        };
    }

    setArmCelebratePose() {
        this.targetLeftArm = {
            posX: -0.55, posY: 0.75, posZ: 0.2,
            rotX: -2.6, rotY: 0.3, rotZ: 0.6
        };
        this.targetRightArm = {
            posX: 0.55, posY: 0.75, posZ: 0.2,
            rotX: -2.6, rotY: -0.3, rotZ: -0.6
        };
    }

    setArmWavePose() {
        this.targetLeftArm = {
            posX: -0.46, posY: -0.06, posZ: 0.26,
            rotX: 0.2, rotY: 0.1, rotZ: 0.2
        };
        this.targetRightArm = {
            posX: 0.52, posY: 0.65, posZ: 0.25,
            rotX: -1.8, rotY: -0.4, rotZ: -0.5
        };
    }

    // Real-Time 3D Look-At IK
    trackInput(inputElement) {
        if (this.currentState === 'PASSWORD_FOCUS') return;

        const rect = inputElement.getBoundingClientRect();
        const wrapRect = this.wrapper.getBoundingClientRect();

        const textLen = inputElement.value.length;
        const maxLen = 28;
        const ratio = Math.min(textLen / maxLen, 1.0);

        const caretX = rect.left + 50 + (rect.width - 80) * ratio;
        const caretY = rect.top + rect.height / 2;

        const botCenterX = wrapRect.left + wrapRect.width / 2;
        const botCenterY = wrapRect.top + wrapRect.height / 2;

        const deltaX = (caretX - botCenterX) / (window.innerWidth * 0.45);
        const deltaY = (caretY - botCenterY) / (window.innerHeight * 0.45);

        const clampX = Math.max(-0.65, Math.min(0.65, deltaX));
        const clampY = Math.max(-0.2, Math.min(0.55, deltaY));

        this.targetHeadRot.y = clampX * 0.6;
        this.targetHeadRot.x = clampY * 0.45;
        this.targetEyePos.set(clampX * 0.04, -clampY * 0.03);
    }

    resetLook() {
        if (this.currentState === 'PASSWORD_FOCUS') return;
        this.targetHeadRot.set(0, 0, 0);
        this.targetEyePos.set(0, 0);
    }

    // ========================================================================
    // Password Focus: Robot turns 150° around to show its back!
    // (Both arms remain 100% visible on its back in a clean cute posture!)
    // ========================================================================
    coverEyes() {
        this.currentState = 'PASSWORD_FOCUS';

        // Robot body rotates 150° around to show its back!
        this.targetRootRotY = Math.PI * 0.82; // ~148° rotation

        // Head glances back over shoulder cutely
        this.targetHeadRot.set(0.1, -0.45, -0.05);

        // Arms stay visible on back
        this.setArmBackPose();

        // Eye state: cute shy wink & blush
        this.targetLeftEyeScale.set(1.2, 1.25, 0.3);
        this.targetEyePos.set(-0.02, 0.02);
        this.targetRightEyeScale.set(1.1, 0.15, 0.3);
        this.targetBlushOpacity = 0.85;

        audio.playServo();
        setTimeout(() => audio.playShy(), 120);
        this.say("Turning around! Your password is 100% private 🙈🔒", 3500);
    }

    // ========================================================================
    // Password Peeking: Robot turns back toward front and opens eyes wide
    // ========================================================================
    peek() {
        this.currentState = 'PEEK';

        // Rotate body back toward front (~30° angle)
        this.targetRootRotY = 0.45;
        this.targetHeadRot.set(0.2, 0.1, 0);

        this.setArmRestPose();

        this.targetEyePos.set(0.02, -0.04);
        this.targetLeftEyeScale.set(1.35, 1.35, 0.3);
        this.targetRightEyeScale.set(1.35, 1.35, 0.3);
        this.targetBlushOpacity = 0.4;

        audio.playBleep(820);
        this.say("Sneaking a peek! 👀", 2800);
    }

    // Uncover & Restore to normal IDLE state
    uncoverEyes() {
        this.currentState = 'IDLE';

        // Rotate body back facing front (0deg)
        this.targetRootRotY = 0;
        this.resetLook();
        this.setArmRestPose();

        this.targetLeftEyeScale.set(1.0, 1.18, 0.25);
        this.targetRightEyeScale.set(1.0, 1.18, 0.25);
        this.targetBlushOpacity = 0.0;
    }

    // Celebrate
    celebrate() {
        this.currentState = 'CELEBRATE';
        this.targetRootRotY = 0;
        this.targetHeadRot.set(-0.35, 0, 0);
        this.setArmCelebratePose();

        this.targetLeftEyeScale.set(1.4, 0.4, 0.3);
        this.targetRightEyeScale.set(1.4, 0.4, 0.3);
        this.targetBlushOpacity = 0.9;

        audio.playSuccess();
        this.say("Woohoo! Welcome to the hub! 🎉", 5000);
    }

    // Thinking
    think() {
        this.uncoverEyes();
        this.currentState = 'THINK';
        this.targetHeadRot.set(-0.25, 0.35, 0.12);
        this.leftEar.rotation.x = Math.PI / 2 + 0.3;
        this.rightEar.rotation.x = Math.PI / 2 - 0.3;

        audio.playBleep(520);
        this.say("Processing input data... 🤔", 2400);

        setTimeout(() => {
            this.leftEar.rotation.x = 0;
            this.rightEar.rotation.x = 0;
            this.uncoverEyes();
        }, 2200);
    }

    // Wave
    wave() {
        this.uncoverEyes();
        this.setArmWavePose();
        audio.playBleep(740);
        this.say("Hello there, friend! 👋", 2400);

        let count = 0;
        const interval = setInterval(() => {
            count++;
            this.rightArm.rotation.z = count % 2 === 0 ? -0.6 : -0.1;
            if (count >= 6) {
                clearInterval(interval);
                this.rightArm.rotation.z = 0;
            }
        }, 150);
    }

    setupEvents() {
        window.addEventListener('resize', () => this.onResize());

        const handlePointerMove = (clientX, clientY) => {
            if (this.currentState !== 'IDLE') return;
            const normX = (clientX / window.innerWidth) * 2 - 1;
            const normY = -(clientY / window.innerHeight) * 2 + 1;
            this.targetHeadRot.y = normX * 0.52;
            this.targetHeadRot.x = -normY * 0.38;
            this.targetEyePos.set(normX * 0.038, normY * 0.028);
        };

        window.addEventListener('mousemove', (e) => {
            handlePointerMove(e.clientX, e.clientY);
        });

        window.addEventListener('touchmove', (e) => {
            if (e.touches && e.touches[0]) {
                handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
            }
        });
    }

    onResize() {
        if (!this.renderer || !this.camera) return;
        const width = this.wrapper.clientWidth || 280;
        const height = this.wrapper.clientHeight || 190;
        this.camera.aspect = width / height;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(width, height);
    }

    animate() {
        requestAnimationFrame(() => this.animate());

        const delta = this.clock.getDelta();
        const t = this.clock.getElapsedTime();

        // Idle Breathing floating animation
        if (this.currentState === 'IDLE' || this.currentState === 'PASSWORD_FOCUS') {
            this.robotRoot.position.y = -0.18 + Math.sin(t * 2.2) * 0.015;
            this.leftEar.rotation.y = Math.sin(t * 1.5) * 0.08;
            this.rightEar.rotation.y = -Math.sin(t * 1.5) * 0.08;
        } else if (this.currentState === 'CELEBRATE') {
            this.robotRoot.position.y = -0.18 + Math.abs(Math.sin(t * 8)) * 0.06;
        }

        // Smooth Lerp Body Root Rotation Y (Turns robot back around!)
        const lerpSpeed = 9 * delta;
        this.robotRoot.rotation.y = THREE.MathUtils.lerp(this.robotRoot.rotation.y, this.targetRootRotY, lerpSpeed);

        // Smooth Lerp Head Rotation
        this.headGroup.rotation.x = THREE.MathUtils.lerp(this.headGroup.rotation.x, this.targetHeadRot.x, lerpSpeed);
        this.headGroup.rotation.y = THREE.MathUtils.lerp(this.headGroup.rotation.y, this.targetHeadRot.y, lerpSpeed);
        this.headGroup.rotation.z = THREE.MathUtils.lerp(this.headGroup.rotation.z, this.targetHeadRot.z, lerpSpeed);

        // Smooth Lerp Eye Pupil Positions on Visor
        this.eyeLeft.position.x = THREE.MathUtils.lerp(this.eyeLeft.position.x, -0.18 + this.targetEyePos.x, lerpSpeed);
        this.eyeLeft.position.y = THREE.MathUtils.lerp(this.eyeLeft.position.y, 0.04 + this.targetEyePos.y, lerpSpeed);
        this.eyeRight.position.x = THREE.MathUtils.lerp(this.eyeRight.position.x, 0.18 + this.targetEyePos.x, lerpSpeed);
        this.eyeRight.position.y = THREE.MathUtils.lerp(this.eyeRight.position.y, 0.04 + this.targetEyePos.y, lerpSpeed);

        // Smooth Lerp Eye Scales
        this.eyeLeft.scale.x = THREE.MathUtils.lerp(this.eyeLeft.scale.x, this.targetLeftEyeScale.x, lerpSpeed);
        this.eyeLeft.scale.y = THREE.MathUtils.lerp(this.eyeLeft.scale.y, this.targetLeftEyeScale.y, lerpSpeed);
        this.eyeLeft.scale.z = THREE.MathUtils.lerp(this.eyeLeft.scale.z, this.targetLeftEyeScale.z, lerpSpeed);

        this.eyeRight.scale.x = THREE.MathUtils.lerp(this.eyeRight.scale.x, this.targetRightEyeScale.x, lerpSpeed);
        this.eyeRight.scale.y = THREE.MathUtils.lerp(this.eyeRight.scale.y, this.targetRightEyeScale.y, lerpSpeed);
        this.eyeRight.scale.z = THREE.MathUtils.lerp(this.eyeRight.scale.z, this.targetRightEyeScale.z, lerpSpeed);

        // Smooth Lerp Arms
        this.leftArm.position.x = THREE.MathUtils.lerp(this.leftArm.position.x, this.targetLeftArm.posX, lerpSpeed);
        this.leftArm.position.y = THREE.MathUtils.lerp(this.leftArm.position.y, this.targetLeftArm.posY, lerpSpeed);
        this.leftArm.position.z = THREE.MathUtils.lerp(this.leftArm.position.z, this.targetLeftArm.posZ, lerpSpeed);
        this.leftArm.rotation.x = THREE.MathUtils.lerp(this.leftArm.rotation.x, this.targetLeftArm.rotX, lerpSpeed);
        this.leftArm.rotation.y = THREE.MathUtils.lerp(this.leftArm.rotation.y, this.targetLeftArm.rotY, lerpSpeed);
        this.leftArm.rotation.z = THREE.MathUtils.lerp(this.leftArm.rotation.z, this.targetLeftArm.rotZ, lerpSpeed);

        this.rightArm.position.x = THREE.MathUtils.lerp(this.rightArm.position.x, this.targetRightArm.posX, lerpSpeed);
        this.rightArm.position.y = THREE.MathUtils.lerp(this.rightArm.position.y, this.targetRightArm.posY, lerpSpeed);
        this.rightArm.position.z = THREE.MathUtils.lerp(this.rightArm.position.z, this.targetRightArm.posZ, lerpSpeed);
        this.rightArm.rotation.x = THREE.MathUtils.lerp(this.rightArm.rotation.x, this.targetRightArm.rotX, lerpSpeed);
        this.rightArm.rotation.y = THREE.MathUtils.lerp(this.rightArm.rotation.y, this.targetRightArm.rotY, lerpSpeed);
        this.rightArm.rotation.z = THREE.MathUtils.lerp(this.rightArm.rotation.z, this.targetRightArm.rotZ, lerpSpeed);

        // Smooth Blush Opacity
        this.matBlush.opacity = THREE.MathUtils.lerp(this.matBlush.opacity, this.targetBlushOpacity, lerpSpeed);

        // Blinking Loop
        this.blinkTimer += delta;
        if (this.blinkTimer > 3.4 && this.currentState === 'IDLE') {
            this.eyeLeft.scale.y = 0.1;
            this.eyeRight.scale.y = 0.1;
            setTimeout(() => {
                if (this.currentState === 'IDLE') {
                    this.eyeLeft.scale.y = 1.18;
                    this.eyeRight.scale.y = 1.18;
                }
            }, 110);
            this.blinkTimer = 0;
        }

        this.renderer.render(this.scene, this.camera);
    }
}

// ============================================================================
// UI Application & Form Handling
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
    const bot = new AstroBot3D();

    // Theme & Color Toolbar Elements
    const themePills = document.querySelectorAll('.theme-pill');
    const botColorSwatches = document.querySelectorAll('[data-bot-color]');
    const ledColorSwatches = document.querySelectorAll('[data-led-color]');

    // Theme Switcher
    themePills.forEach(pill => {
        pill.addEventListener('click', () => {
            themePills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');

            const theme = pill.getAttribute('data-theme');
            document.body.className = `theme-${theme}`;
            document.documentElement.setAttribute('data-theme', theme);
            audio.playBleep(650);
        });
    });

    // Bot Body Color Switcher
    botColorSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            botColorSwatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');

            const colorKey = swatch.getAttribute('data-bot-color');
            bot.setBodyColor(colorKey);
        });
    });

    // LED Eye Color Switcher
    ledColorSwatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            ledColorSwatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');

            const colorKey = swatch.getAttribute('data-led-color');
            bot.setLEDColor(colorKey);
        });
    });

    // Form Elements
    const form = document.getElementById('auth-form');
    const tabRegister = document.getElementById('tab-register');
    const tabLogin = document.getElementById('tab-login');
    const formTitle = document.getElementById('form-title');
    const formSubtitle = document.getElementById('form-subtitle');
    const groupName = document.getElementById('group-name');
    const inputName = document.getElementById('input-name');
    const wrapName = document.getElementById('wrap-name');
    const inputEmail = document.getElementById('input-email');
    const wrapEmail = document.getElementById('wrap-email');
    const emailValidIcon = document.getElementById('email-valid-icon');
    const inputPassword = document.getElementById('input-password');
    const wrapPassword = document.getElementById('wrap-password');
    const btnTogglePassword = document.getElementById('btn-toggle-password');
    const iconEyeOpen = btnTogglePassword.querySelector('.icon-eye-open');
    const iconEyeClosed = btnTogglePassword.querySelector('.icon-eye-closed');
    const linkForgot = document.getElementById('link-forgot');
    const btnSubmit = document.getElementById('btn-submit');
    const btnText = document.getElementById('btn-text');
    const footerText = document.getElementById('footer-text');
    const linkSwitchMode = document.getElementById('link-switch-mode');
    const successOverlay = document.getElementById('success-overlay');
    const successTitle = document.getElementById('success-title');
    const successDesc = document.getElementById('success-desc');
    const successEmail = document.getElementById('success-email');
    const btnSuccessReset = document.getElementById('btn-success-reset');

    // Bottom Action Buttons
    const btnActionThink = document.getElementById('btn-action-think');
    const btnActionWave = document.getElementById('btn-action-wave');
    const btnActionShy = document.getElementById('btn-action-shy');
    const btnActionPeek = document.getElementById('btn-action-peek');
    const btnSoundToggle = document.getElementById('btn-sound-toggle');
    const soundLabel = btnSoundToggle.querySelector('.sound-label');

    let currentMode = 'register'; // 'register' | 'login'
    let isPasswordVisible = false;

    // Audio init on first interaction
    window.addEventListener('click', () => audio.init(), { once: true });
    window.addEventListener('keydown', () => audio.init(), { once: true });

    // Mode Switcher (Register vs Sign In)
    function switchMode(mode) {
        currentMode = mode;
        audio.playBleep(620);

        if (mode === 'register') {
            tabRegister.classList.add('active');
            tabLogin.classList.remove('active');
            formTitle.textContent = 'Create Account';
            formSubtitle.textContent = 'Join us today & get access to your dashboard';
            groupName.style.display = 'flex';
            linkForgot.style.display = 'none';
            btnText.textContent = 'Create Account';
            footerText.innerHTML = 'Already have an account? <a href="#" id="link-switch-mode">Sign In</a>';
            bot.say('Beep! Let’s get you registered 📝');
        } else {
            tabLogin.classList.add('active');
            tabRegister.classList.remove('active');
            formTitle.textContent = 'Welcome Back';
            formSubtitle.textContent = 'Sign in to access your account dashboard';
            groupName.style.display = 'none';
            linkForgot.style.display = 'block';
            btnText.textContent = 'Sign In';
            footerText.innerHTML = 'Don’t have an account? <a href="#" id="link-switch-mode">Register</a>';
            bot.say('Welcome back! Good to see you 😊');
        }

        document.getElementById('link-switch-mode').addEventListener('click', (e) => {
            e.preventDefault();
            switchMode(currentMode === 'register' ? 'login' : 'register');
        });
    }

    tabRegister.addEventListener('click', () => switchMode('register'));
    tabLogin.addEventListener('click', () => switchMode('login'));
    linkSwitchMode.addEventListener('click', (e) => {
        e.preventDefault();
        switchMode(currentMode === 'register' ? 'login' : 'register');
    });

    // Name Input Focus & Typing (3D Robot tracks typing!)
    inputName.addEventListener('focus', () => {
        wrapName.classList.add('focused');
        audio.playBleep(540);
        bot.trackInput(inputName);
        bot.say('What is your full name? ✍️', 2000);
    });

    inputName.addEventListener('input', () => {
        hideError('err-name', wrapName);
        bot.trackInput(inputName);
    });

    inputName.addEventListener('blur', () => {
        wrapName.classList.remove('focused');
        bot.resetLook();
    });

    // Email Input Focus & Typing (3D Robot tracks typing + validation)
    inputEmail.addEventListener('focus', () => {
        wrapEmail.classList.add('focused');
        audio.playBleep(580);
        bot.trackInput(inputEmail);
        bot.say('Enter your email address ✉️', 2000);
    });

    inputEmail.addEventListener('input', () => {
        hideError('err-email', wrapEmail);
        bot.trackInput(inputEmail);

        const email = inputEmail.value.trim();
        const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

        if (isValid) {
            emailValidIcon.classList.add('show');
            audio.playBleep(880);
            bot.say('Valid email verified! 👍', 1800);
        } else {
            emailValidIcon.classList.remove('show');
        }
    });

    inputEmail.addEventListener('blur', () => {
        wrapEmail.classList.remove('focused');
        bot.resetLook();
    });

    // Password Field Focus: Robot turns 150° around to show its back!
    inputPassword.addEventListener('focus', () => {
        wrapPassword.classList.add('focused');
        hideError('err-password', wrapPassword);

        if (isPasswordVisible) {
            bot.peek();
        } else {
            bot.coverEyes();
        }
    });

    inputPassword.addEventListener('input', () => {
        hideError('err-password', wrapPassword);
    });

    inputPassword.addEventListener('blur', () => {
        wrapPassword.classList.remove('focused');
        bot.uncoverEyes();
    });

    // Toggle Show/Hide Password Eye Button (3D Robot peeks!)
    btnTogglePassword.addEventListener('click', () => {
        isPasswordVisible = !isPasswordVisible;

        if (isPasswordVisible) {
            inputPassword.type = 'text';
            iconEyeOpen.style.display = 'none';
            iconEyeClosed.style.display = 'block';
            bot.peek();
        } else {
            inputPassword.type = 'password';
            iconEyeOpen.style.display = 'block';
            iconEyeClosed.style.display = 'none';
            bot.coverEyes();
        }
    });

    // Form Submit
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        let hasError = false;

        if (currentMode === 'register') {
            if (!inputName.value.trim()) {
                showError('err-name', wrapName);
                hasError = true;
            }
        }

        const email = inputEmail.value.trim();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showError('err-email', wrapEmail);
            hasError = true;
        }

        const password = inputPassword.value;
        if (!password || password.length < 6) {
            showError('err-password', wrapPassword);
            hasError = true;
        }

        if (hasError) {
            audio.playShy();
            bot.think();
            bot.say('Error detected! Check highlighted fields ⚠️', 3000);
            return;
        }

        btnSubmit.classList.add('loading');

        setTimeout(() => {
            btnSubmit.classList.remove('loading');

            // Celebration Confetti
            if (typeof confetti === 'function') {
                confetti({
                    particleCount: 80,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#4f46e5', '#00f2fe', '#10b981', '#f59e0b', '#ec4899']
                });
                setTimeout(() => {
                    confetti({
                        particleCount: 60,
                        angle: 60,
                        spread: 55,
                        origin: { x: 0 },
                        colors: ['#4f46e5', '#00f2fe', '#10b981']
                    });
                    confetti({
                        particleCount: 60,
                        angle: 120,
                        spread: 55,
                        origin: { x: 1 },
                        colors: ['#4f46e5', '#00f2fe', '#10b981']
                    });
                }, 250);
            }

            bot.celebrate();

            if (currentMode === 'register') {
                successTitle.textContent = 'Account Created! 🎉';
                successDesc.innerHTML = `Welcome aboard, <strong>${inputName.value.trim()}</strong>! Confirmation sent to <strong id="success-email">${email}</strong>`;
            } else {
                successTitle.textContent = 'Welcome Back! 👋';
                successDesc.innerHTML = `You are now signed in as <strong id="success-email">${email}</strong>`;
            }

            successOverlay.classList.add('visible');
        }, 700);
    });

    function showError(errId, wrapEl) {
        document.getElementById(errId).classList.add('show');
        wrapEl.classList.add('error');
    }

    function hideError(errId, wrapEl) {
        document.getElementById(errId).classList.remove('show');
        wrapEl.classList.remove('error');
    }

    // Success Modal Reset
    btnSuccessReset.addEventListener('click', () => {
        successOverlay.classList.remove('visible');
        form.reset();
        emailValidIcon.classList.remove('show');
        bot.uncoverEyes();
        audio.playBleep(520);
    });

    // Quick Action Bar Buttons
    btnActionThink.addEventListener('click', () => bot.think());
    btnActionWave.addEventListener('click', () => bot.wave());
    btnActionShy.addEventListener('click', () => bot.coverEyes());
    btnActionPeek.addEventListener('click', () => bot.peek());

    btnSoundToggle.addEventListener('click', () => {
        const isMuted = audio.toggleMute();
        soundLabel.textContent = isMuted ? '🔇 Sound: OFF' : '🔊 Sound: ON';
        btnSoundToggle.style.background = isMuted ? 'var(--tab-bg)' : 'var(--primary-light)';
        if (!isMuted) audio.playBleep(600);
    });
});
