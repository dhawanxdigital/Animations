/* =========================================================
   RADHA ASHTAMI — DIVINE REVEAL
   FINAL SYNCHRONIZED VERSION

   Bhajan:
   assets/bhajan.mp3

   Selected audio:
   00:10 → 00:45

   Experience:
   35 seconds
========================================================= */


/* =========================================================
   CONFIG
========================================================= */

const EXPERIENCE_DURATION = 35;

const BHAJAN_START = 10;
const BHAJAN_END = 45;

const BHAJAN_VOLUME = 0.42;


/* =========================================================
   DOM
========================================================= */

const canvas =
    document.getElementById("canvas");

const ctx =
    canvas.getContext("2d");

const scene =
    document.getElementById("scene");


const lightBloom =
    document.querySelector(".light-bloom");


const divineCore =
    document.querySelector(".divine-core");

const coreGlow =
    document.querySelector(".core-glow");


const radhaStage =
    document.querySelector(".radha-stage");

const radhaImageWrap =
    document.querySelector(".radha-image-wrap");

const radhaImage =
    document.getElementById("radhaImage");

const imageShine =
    document.querySelector(".image-shine");


const auraOne =
    document.querySelector(".aura-one");

const auraTwo =
    document.querySelector(".aura-two");


const mandala =
    document.querySelector(".radha-mandala");


const rings = [
    document.querySelector(".ring-one"),
    document.querySelector(".ring-two"),
    document.querySelector(".ring-three")
];


const orbit =
    document.querySelector(".radha-orbit");


const smallText =
    document.querySelector(".small-text");

const spark =
    document.querySelector(".spark");

const mainTitle =
    document.getElementById("mainTitle");

const englishTitle =
    document.querySelector(".english-title");

const mantra =
    document.querySelector(".mantra");


const finalMessage =
    document.querySelector(".final-message");

const finalSub =
    document.querySelector(".final-sub");

const finalMantra =
    document.querySelector(".final-mantra");


const floatingFlowers =
    document.getElementById("floatingFlowers");


const replay =
    document.getElementById("replay");


const bhajan =
    document.getElementById("bhajan");


const musicControl =
    document.getElementById("musicControl");


/* =========================================================
   CANVAS
========================================================= */

let width = 0;
let height = 0;
let dpr = 1;


function resizeCanvas() {

    dpr =
        Math.min(
            window.devicePixelRatio || 1,
            2
        );


    width =
        window.innerWidth;

    height =
        window.innerHeight;


    canvas.width =
        Math.floor(
            width * dpr
        );


    canvas.height =
        Math.floor(
            height * dpr
        );


    canvas.style.width =
        `${width}px`;


    canvas.style.height =
        `${height}px`;


    ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
    );
}


window.addEventListener(
    "resize",
    resizeCanvas
);


resizeCanvas();


/* =========================================================
   HELPERS
========================================================= */

function clamp(
    value,
    min = 0,
    max = 1
) {

    return Math.max(
        min,
        Math.min(
            max,
            value
        )
    );

}


function smooth(
    value
) {

    value =
        clamp(value);

    return (
        value *
        value *
        (3 - 2 * value)
    );

}


function easeOut(
    value
) {

    value =
        clamp(value);

    return 1 -
        Math.pow(
            1 - value,
            3
        );

}


function strongEase(
    value
) {

    value =
        clamp(value);

    return 1 -
        Math.pow(
            1 - value,
            4
        );

}


function lerp(
    a,
    b,
    amount
) {

    return (
        a +
        (b - a) *
        amount
    );

}


function rgba(
    r,
    g,
    b,
    a
) {

    return `
        rgba(
            ${r},
            ${g},
            ${b},
            ${a}
        )
    `;

}


/* =========================================================
   PARTICLES
========================================================= */

const particles = [];
const goldDust = [];


for (
    let i = 0;
    i < 300;
    i++
) {

    particles.push({

        angle:
            Math.random() *
            Math.PI *
            2,

        distance:
            40 +
            Math.random() *
            Math.max(
                width,
                height
            ) *
            .65,

        size:
            .4 +
            Math.random() *
            1.8,

        speed:
            .00015 +
            Math.random() *
            .00065,

        alpha:
            .15 +
            Math.random() *
            .65,

        offset:
            Math.random() *
            100,

        pink:
            Math.random() > .35

    });

}


for (
    let i = 0;
    i < 130;
    i++
) {

    goldDust.push({

        angle:
            Math.random() *
            Math.PI *
            2,

        distance:
            80 +
            Math.random() *
            Math.min(
                width,
                height
            ) *
            .48,

        size:
            .5 +
            Math.random() *
            1.8,

        speed:
            .00015 +
            Math.random() *
            .0004,

        alpha:
            .25 +
            Math.random() *
            .7,

        offset:
            Math.random() *
            100

    });

}


/* =========================================================
   CANVAS EFFECTS
========================================================= */

function clearCanvas() {

    ctx.clearRect(
        0,
        0,
        width,
        height
    );

}


function drawParticles(
    time,
    intensity
) {

    if (
        intensity <= 0
    )
        return;


    const cx =
        width / 2;

    const cy =
        height / 2;


    particles.forEach(
        particle => {

            const angle =
                particle.angle +
                time *
                particle.speed;


            const distance =
                particle.distance *
                (
                    .72 +
                    intensity *
                    .28
                );


            const x =
                cx +
                Math.cos(angle) *
                distance;


            const y =
                cy +
                Math.sin(angle) *
                distance;


            const twinkle =
                .45 +
                .55 *
                Math.sin(
                    time * .003 +
                    particle.offset
                );


            const alpha =
                particle.alpha *
                twinkle *
                intensity;


            ctx.beginPath();


            ctx.arc(
                x,
                y,
                particle.size,
                0,
                Math.PI * 2
            );


            ctx.fillStyle =
                particle.pink
                    ? rgba(
                        255,
                        91,
                        174,
                        alpha
                    )
                    : rgba(
                        255,
                        210,
                        125,
                        alpha
                    );


            ctx.fill();

        }
    );

}


function drawGoldDust(
    time,
    intensity
) {

    if (
        intensity <= 0
    )
        return;


    const cx =
        width / 2;

    const cy =
        height / 2;


    goldDust.forEach(
        particle => {

            const angle =
                particle.angle +
                time *
                particle.speed;


            const pulse =
                1 +
                Math.sin(
                    time * .002 +
                    particle.offset
                ) *
                .08;


            const distance =
                particle.distance *
                pulse;


            const x =
                cx +
                Math.cos(angle) *
                distance;


            const y =
                cy +
                Math.sin(angle) *
                distance;


            const alpha =
                particle.alpha *
                intensity;


            ctx.beginPath();


            ctx.arc(
                x,
                y,
                particle.size,
                0,
                Math.PI * 2
            );


            ctx.fillStyle =
                rgba(
                    255,
                    215,
                    130,
                    alpha
                );


            ctx.shadowBlur =
                10;


            ctx.shadowColor =
                "rgba(255,190,100,.7)";


            ctx.fill();


            ctx.shadowBlur =
                0;

        }
    );

}


function drawGlow(
    time,
    intensity
) {

    if (
        intensity <= 0
    )
        return;


    const cx =
        width / 2;

    const cy =
        height / 2;


    const pulse =
        1 +
        Math.sin(
            time * .003
        ) *
        .06;


    const radius =
        Math.min(
            width,
            height
        ) *
        .24 *
        pulse;


    const gradient =
        ctx.createRadialGradient(
            cx,
            cy,
            0,
            cx,
            cy,
            radius
        );


    gradient.addColorStop(
        0,
        rgba(
            255,
            238,
            185,
            .32 *
            intensity
        )
    );


    gradient.addColorStop(
        .25,
        rgba(
            255,
            90,
            175,
            .18 *
            intensity
        )
    );


    gradient.addColorStop(
        .55,
        rgba(
            255,
            30,
            140,
            .06 *
            intensity
        )
    );


    gradient.addColorStop(
        1,
        "rgba(255,0,100,0)"
    );


    ctx.fillStyle =
        gradient;


    ctx.beginPath();


    ctx.arc(
        cx,
        cy,
        radius,
        0,
        Math.PI * 2
    );


    ctx.fill();

}


function drawEnergySpiral(
    time,
    intensity
) {

    if (
        intensity <= 0
    )
        return;


    const cx =
        width / 2;

    const cy =
        height / 2;


    const maxRadius =
        Math.min(
            width,
            height
        ) *
        .34;


    ctx.save();


    ctx.translate(
        cx,
        cy
    );


    ctx.rotate(
        time * .0003
    );


    ctx.globalCompositeOperation =
        "lighter";


    for (
        let spiral = 0;
        spiral < 3;
        spiral++
    ) {

        ctx.beginPath();


        for (
            let i = 0;
            i <= 180;
            i++
        ) {

            const progress =
                i / 180;


            const angle =
                progress *
                Math.PI *
                5.5 +
                spiral *
                Math.PI *
                .66;


            const radius =
                progress *
                maxRadius *
                intensity;


            const x =
                Math.cos(angle) *
                radius;


            const y =
                Math.sin(angle) *
                radius;


            if (
                i === 0
            ) {

                ctx.moveTo(
                    x,
                    y
                );

            } else {

                ctx.lineTo(
                    x,
                    y
                );

            }

        }


        ctx.strokeStyle =
            spiral === 1
                ? rgba(
                    255,
                    211,
                    120,
                    .34 *
                    intensity
                )
                : rgba(
                    255,
                    70,
                    165,
                    .20 *
                    intensity
                );


        ctx.lineWidth =
            spiral === 1
                ? 1.5
                : 1;


        ctx.shadowBlur =
            15;


        ctx.shadowColor =
            spiral === 1
                ? "rgba(255,210,120,.7)"
                : "rgba(255,40,150,.5)";


        ctx.stroke();

    }


    ctx.restore();

}


function drawPetal(
    x,
    y,
    radius,
    angle,
    alpha,
    scale = 1
) {

    ctx.save();


    ctx.translate(
        x,
        y
    );


    ctx.rotate(
        angle
    );


    ctx.globalAlpha =
        alpha;


    const widthPetal =
        radius *
        .13 *
        scale;


    const heightPetal =
        radius *
        .48 *
        scale;


    const gradient =
        ctx.createLinearGradient(
            0,
            0,
            0,
            heightPetal
        );


    gradient.addColorStop(
        0,
        "rgba(255,225,145,.85)"
    );


    gradient.addColorStop(
        .45,
        "rgba(255,105,175,.48)"
    );


    gradient.addColorStop(
        1,
        "rgba(255,30,130,0)"
    );


    ctx.fillStyle =
        gradient;


    ctx.beginPath();


    ctx.moveTo(
        0,
        0
    );


    ctx.bezierCurveTo(
        widthPetal,
        heightPetal * .25,
        widthPetal,
        heightPetal * .75,
        0,
        heightPetal
    );


    ctx.bezierCurveTo(
        -widthPetal,
        heightPetal * .75,
        -widthPetal,
        heightPetal * .25,
        0,
        0
    );


    ctx.fill();


    ctx.restore();

}


function flowerLayer(
    progress,
    petals = 24,
    radiusMultiplier = 1
) {

    if (
        progress <= 0
    )
        return;


    const cx =
        width / 2;

    const cy =
        height / 2;


    const maxRadius =
        Math.min(
            width,
            height
        ) *
        .39 *
        radiusMultiplier;


    const reveal =
        easeOut(progress);


    for (
        let i = 0;
        i < petals;
        i++
    ) {

        const angle =
            (
                Math.PI *
                2 /
                petals
            ) *
            i;


        const radius =
            maxRadius *
            reveal;


        const x =
            cx +
            Math.cos(angle) *
            radius;


        const y =
            cy +
            Math.sin(angle) *
            radius;


        drawPetal(
            x,
            y,
            maxRadius,
            angle,
            .55 *
            reveal,
            .9
        );

    }

}


function drawGoldenOrbit(
    time,
    intensity
) {

    if (
        intensity <= 0
    )
        return;


    const cx =
        width / 2;

    const cy =
        height / 2;


    const baseRadius =
        Math.min(
            width,
            height
        ) *
        .34;


    ctx.save();


    ctx.translate(
        cx,
        cy
    );


    ctx.rotate(
        time * .00025
    );


    ctx.globalCompositeOperation =
        "lighter";


    for (
        let ring = 0;
        ring < 3;
        ring++
    ) {

        const radius =
            baseRadius *
            (
                1 +
                ring *
                .13
            );


        ctx.beginPath();


        ctx.ellipse(
            0,
            0,
            radius,
            radius *
            (
                .72 +
                ring *
                .04
            ),
            ring *
            .45,
            0,
            Math.PI * 2
        );


        ctx.strokeStyle =
            ring === 1
                ? rgba(
                    255,
                    215,
                    130,
                    .28 *
                    intensity
                )
                : rgba(
                    255,
                    120,
                    180,
                    .13 *
                    intensity
                );


        ctx.lineWidth =
            1;


        ctx.stroke();

    }


    ctx.restore();

}


/* =========================================================
   CANVAS RENDER
========================================================= */

function renderCanvas(
    time
) {

    clearCanvas();


    drawParticles(
        time,
        smooth(
            clamp(
                time / 4
            )
        )
    );


    drawGlow(
        time,
        smooth(
            clamp(
                (time - 1) / 4
            )
        )
    );


    drawEnergySpiral(
        time,
        smooth(
            clamp(
                (time - 2) / 6
            )
        )
    );


    flowerLayer(
        smooth(
            clamp(
                (time - 3) / 5
            )
        ),
        18,
        .68
    );


    flowerLayer(
        smooth(
            clamp(
                (time - 6) / 5
            )
        ),
        24,
        .82
    );


    flowerLayer(
        smooth(
            clamp(
                (time - 9) / 5
            )
        ),
        32,
        1
    );


    drawGoldenOrbit(
        time,
        smooth(
            clamp(
                (time - 11) / 5
            )
        )
    );


    drawGoldDust(
        time,
        smooth(
            clamp(
                (time - 10) / 7
            )
        )
    );

}


/* =========================================================
   FLOATING FLOWERS
========================================================= */

function createFloatingFlowers() {

    if (
        !floatingFlowers
    )
        return;


    floatingFlowers.innerHTML =
        "";


    const count =
        window.innerWidth < 700
            ? 14
            : 22;


    for (
        let i = 0;
        i < count;
        i++
    ) {

        const flower =
            document.createElement(
                "span"
            );


        flower.className =
            "floating-flower";


        flower.style.left =
            `${Math.random() * 100}%`;


        flower.style.bottom =
            `${-10 - Math.random() * 20}%`;


        flower.style.animationDuration =
            `${8 + Math.random() * 7}s`;


        flower.style.animationDelay =
            `${Math.random() * 8}s`;


        floatingFlowers.appendChild(
            flower
        );

    }

}


createFloatingFlowers();


window.addEventListener(
    "resize",
    createFloatingFlowers
);


/* =========================================================
   MUSIC
========================================================= */

let musicStarted =
    false;

let musicPlaying =
    false;

let experienceStarted =
    false;

let experienceFinished =
    false;


if (
    bhajan
) {

    bhajan.volume =
        0;

    bhajan.loop =
        false;

}


/* =========================================================
   START OVERLAY
========================================================= */

let startOverlay =
    null;


function injectStartStyles() {

    if (
        document.getElementById(
            "experienceStartStyles"
        )
    )
        return;


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "experienceStartStyles";


    style.textContent = `

        #experienceStart {

            position: fixed;
            inset: 0;

            z-index: 9999;

            display: flex;

            align-items: center;
            justify-content: center;

            text-align: center;

            background:
                radial-gradient(
                    circle at center,
                    rgba(55,0,30,.96),
                    rgba(2,0,2,.99) 70%
                );

            opacity: 1;

            transition:
                opacity 1.2s ease;

        }


        #experienceStart.hide {

            opacity: 0;

            pointer-events: none;

        }


        .experience-start-inner {

            display: flex;

            flex-direction: column;

            align-items: center;

        }


        .experience-start-symbol {

            font-size: 26px;

            color: #f5d27f;

            margin-bottom: 24px;

            animation:
                experienceSymbol
                2.5s
                ease-in-out
                infinite;

            text-shadow:
                0 0 20px
                rgba(255,200,110,.8);

        }


        .experience-start-small {

            font-family:
                "Playfair Display",
                serif;

            font-size: 11px;

            letter-spacing: .55em;

            padding-left: .55em;

            color:
                rgba(255,220,235,.72);

            margin-bottom: 12px;

        }


        .experience-start-title {

            font-family:
                "Cormorant Garamond",
                serif;

            font-size:
                clamp(58px, 12vw, 120px);

            line-height: .8;

            font-weight: 500;

            color: #fff1df;

            text-shadow:
                0 0 18px
                rgba(255,70,165,.9),

                0 0 60px
                rgba(255,20,130,.35);

        }


        .experience-start-sub {

            margin-top: 26px;

            font-family:
                "Playfair Display",
                serif;

            font-size: 10px;

            letter-spacing: .55em;

            padding-left: .55em;

            color: #f5d180;

        }


        #beginExperience {

            margin-top: 48px;

            min-width: 170px;

            padding: 13px 25px;

            border:
                1px solid
                rgba(245,210,125,.45);

            border-radius: 999px;

            background:
                rgba(255,255,255,.025);

            color: #f7dfb0;

            cursor: pointer;

            backdrop-filter:
                blur(12px);

            transition:
                .4s ease;

        }


        #beginExperience:hover {

            transform:
                scale(1.06);

            border-color:
                rgba(255,210,125,.9);

            box-shadow:
                0 0 35px
                rgba(255,100,165,.25);

        }


        #beginExperience span {

            display: block;

            font-family:
                "Cormorant Garamond",
                serif;

            font-size: 20px;

            letter-spacing: .18em;

        }


        #beginExperience small {

            display: block;

            margin-top: 5px;

            font-family:
                "Playfair Display",
                serif;

            font-size: 7px;

            letter-spacing: .28em;

            opacity: .6;

        }


        @keyframes experienceSymbol {

            0%,
            100% {

                transform:
                    scale(.85)
                    rotate(0deg);

                opacity: .55;

            }

            50% {

                transform:
                    scale(1.15)
                    rotate(45deg);

                opacity: 1;

            }

        }

    `;


    document.head.appendChild(
        style
    );

}


function createStartOverlay() {

    if (
        startOverlay
    )
        return;


    startOverlay =
        document.createElement(
            "div"
        );


    startOverlay.id =
        "experienceStart";


    startOverlay.innerHTML = `

        <div class="experience-start-inner">

            <div class="experience-start-symbol">
                ✦
            </div>

            <div class="experience-start-small">
                श्री राधा
            </div>

            <div class="experience-start-title">
                राधाष्टमी
            </div>

            <div class="experience-start-sub">
                RADHA ASHTAMI
            </div>

            <button
                type="button"
                id="beginExperience"
            >
                <span>श्री राधे</span>
                <small>BEGIN EXPERIENCE</small>
            </button>

        </div>

    `;


    document.body.appendChild(
        startOverlay
    );


    document
        .getElementById(
            "beginExperience"
        )
        ?.addEventListener(
            "click",
            event => {

                event.stopPropagation();

                startExperience();

            }
        );

}


/* =========================================================
   AUDIO START
========================================================= */

async function startAudio() {

    if (
        !bhajan
    )
        return false;


    try {

        bhajan.currentTime =
            BHAJAN_START;


        bhajan.volume =
            0;


        await bhajan.play();


        musicStarted =
            true;

        musicPlaying =
            true;


        musicControl?.classList.add(
            "playing"
        );


        let volume =
            0;


        const fade =
            setInterval(
                () => {

                    if (
                        !musicPlaying
                    ) {

                        clearInterval(
                            fade
                        );

                        return;

                    }


                    volume +=
                        .025;


                    if (
                        volume >=
                        BHAJAN_VOLUME
                    ) {

                        volume =
                            BHAJAN_VOLUME;


                        clearInterval(
                            fade
                        );

                    }


                    bhajan.volume =
                        volume;

                },
                70
            );


        return true;

    } catch (
        error
    ) {

        musicStarted =
            false;

        musicPlaying =
            false;


        return false;

    }

}


/* =========================================================
   EXPERIENCE START
========================================================= */

async function startExperience() {

    if (
        experienceStarted
    )
        return;


    const audioReady =
        await startAudio();


    if (
        !audioReady
    )
        return;


    experienceStarted =
        true;

    experienceFinished =
        false;


    if (
        startOverlay
    ) {

        startOverlay.classList.add(
            "hide"
        );


        setTimeout(
            () => {

                startOverlay?.remove();

                startOverlay =
                    null;

            },
            1200
        );

    }

}


/* =========================================================
   MASTER CLOCK
========================================================= */

function getExperienceTime() {

    if (
        !bhajan ||
        !musicPlaying
    )
        return 0;


    return clamp(
        bhajan.currentTime -
        BHAJAN_START,
        0,
        EXPERIENCE_DURATION
    );

}


/* =========================================================
   END EXPERIENCE
========================================================= */

function finishExperience() {

    if (
        experienceFinished
    )
        return;


    experienceFinished =
        true;


    musicPlaying =
        false;


    if (
        bhajan
    ) {

        bhajan.pause();

        bhajan.currentTime =
            BHAJAN_START;

        bhajan.volume =
            0;

    }


    musicControl?.classList.remove(
        "playing"
    );


    /*
       Give the final blessing
       a short hold.
    */

    setTimeout(
        () => {

            resetScene();

        },
        1800
    );

}


/* =========================================================
   RESET
========================================================= */

function resetScene() {

    experienceStarted =
        false;

    experienceFinished =
        false;


    if (
        bhajan
    ) {

        bhajan.pause();

        bhajan.currentTime =
            BHAJAN_START;

        bhajan.volume =
            0;

    }


    musicPlaying =
        false;

    musicStarted =
        false;


    musicControl?.classList.remove(
        "playing"
    );


    /* Core */

    divineCore.style.opacity =
        "0";


    divineCore.style.transform =
        `
        translate(-50%, -50%)
        scale(0)
        `;


    /* Radha */

    radhaStage.style.opacity =
        "0";


    radhaStage.style.transform =
        `
        translate(-50%, -50%)
        scale(.72)
        `;


    radhaImage.style.opacity =
        "0";


    radhaImage.style.transform =
        `
        scale(1.14)
        translateY(45px)
        `;


    radhaImageWrap.style.clipPath =
        "circle(0% at 50% 50%)";


    /* Aura */

    auraOne.style.opacity =
        "0";


    auraOne.style.transform =
        `
        translate(-50%, -50%)
        scale(.3)
        `;


    auraTwo.style.opacity =
        "0";


    auraTwo.style.transform =
        `
        translate(-50%, -50%)
        scale(.3)
        `;


    /* Mandala */

    mandala.style.opacity =
        "0";


    mandala.style.transform =
        `
        translate(-50%, -50%)
        scale(.55)
        rotate(0deg)
        `;


    /* Rings */

    rings.forEach(
        ring => {

            if (!ring)
                return;


            ring.style.opacity =
                "0";


            ring.style.transform =
                `
                translate(-50%, -50%)
                scale(.1)
                `;

        }
    );


    /* Orbit */

    orbit.style.opacity =
        "0";


    orbit.style.transform =
        `
        translate(-50%, -50%)
        rotate(0deg)
        `;


    /* Shine */

    imageShine.style.opacity =
        "0";


    imageShine.style.transform =
        `
        rotate(12deg)
        translateX(-100%)
        `;


    /* =====================================================
       TEXT RESET
    ===================================================== */

    smallText.style.opacity =
        "0";


    smallText.style.transform =
        `
        translate(-50%, 20px)
        `;


    spark.style.opacity =
        "0";


    spark.style.transform =
        `
        translateX(-50%)
        scale(.5)
        `;


    /*
       IMPORTANT:
       Main title reset includes translateX(-50%)
       because CSS now positions it absolutely.
    */

    mainTitle.style.opacity =
        "0";


    mainTitle.style.transform =
        `
        translate(-50%, 35px)
        scale(.88)
        `;


    englishTitle.style.opacity =
        "0";


    englishTitle.style.transform =
        `
        translate(-50%, 22px)
        `;


    mantra.style.opacity =
        "0";


    mantra.style.transform =
        `
        translate(-50%, 20px)
        `;


    /*
       FINAL MESSAGE RESET

       Explicitly uses translateX(-50%)
       so it never jumps horizontally.
    */

    finalMessage.style.opacity =
        "0";


    finalMessage.style.transform =
        `
        translate(-50%, 45px)
        `;


    if (
        lightBloom
    ) {

        lightBloom.style.opacity =
            ".35";

    }


    createFloatingFlowers();


    /*
       Show start screen again
       after replay/reset.
    */

    injectStartStyles();

    createStartOverlay();

}


/* =========================================================
   ANIMATION
========================================================= */

function animateScene(
    time
) {

    /* =====================================================
       0 — 4
       Ambient
    ===================================================== */

    const ambient =
        smooth(
            clamp(
                time / 4
            )
        );


    lightBloom.style.opacity =
        `${.25 + ambient * .25}`;


    /* =====================================================
       1.5 — 5
       CORE
    ===================================================== */

    if (
        time >= 1.5 &&
        time < 5
    ) {

        const p =
            strongEase(
                clamp(
                    (time - 1.5) /
                    2
                )
            );


        divineCore.style.opacity =
            p;


        divineCore.style.transform =
            `
            translate(-50%, -50%)
            scale(${p})
            `;

    }


    /* =====================================================
       3 — 10
       CORE GLOW
    ===================================================== */

    if (
        time >= 3 &&
        time < 10
    ) {

        const p =
            smooth(
                clamp(
                    (time - 3) /
                    3
                )
            );


        coreGlow.style.transform =
            `
            translate(-50%, -50%)
            scale(${lerp(
                .6,
                1.2,
                p
            )})
            `;

    }


    /* =====================================================
       6 — 14
       RADHA STAGE
    ===================================================== */

    if (
        time >= 6 &&
        time < 14
    ) {

        const p =
            smooth(
                clamp(
                    (time - 6) /
                    3.5
                )
            );


        radhaStage.style.opacity =
            p;


        radhaStage.style.transform =
            `
            translate(-50%, -50%)
            scale(${lerp(
                .72,
                1,
                p
            )})
            `;


        auraOne.style.opacity =
            .45 * p;


        auraOne.style.transform =
            `
            translate(-50%, -50%)
            scale(${lerp(
                .3,
                1,
                p
            )})
            `;


        auraTwo.style.opacity =
            .5 * p;


        auraTwo.style.transform =
            `
            translate(-50%, -50%)
            scale(${lerp(
                .3,
                1,
                p
            )})
            `;

    }


    /* =====================================================
       7 — 20
       MANDALA
    ===================================================== */

    if (
        time >= 7 &&
        time < 20
    ) {

        const p =
            smooth(
                clamp(
                    (time - 7) /
                    3
                )
            );


        const rotation =
            (
                time -
                7
            ) *
            13;


        mandala.style.opacity =
            p *
            .72;


        mandala.style.transform =
            `
            translate(-50%, -50%)
            scale(${lerp(
                .55,
                1,
                p
            )})
            rotate(${rotation}deg)
            `;

    }


    /* =====================================================
       GOLDEN RINGS
    ===================================================== */

    rings.forEach(
        (
            ring,
            index
        ) => {

            if (
                !ring
            )
                return;


            const start =
                8 +
                index *
                .55;


            if (
                time >= start &&
                time < 20
            ) {

                const p =
                    smooth(
                        clamp(
                            (
                                time -
                                start
                            ) /
                            3
                        )
                    );


                ring.style.opacity =
                    p *
                    (
                        .72 -
                        index *
                        .13
                    );


                ring.style.transform =
                    `
                    translate(-50%, -50%)
                    scale(${lerp(
                        .1,
                        1,
                        p
                    )})
                    `;

            }

        }
    );


    /* =====================================================
       ORBIT
    ===================================================== */

    if (
        time >= 10 &&
        time < 28
    ) {

        const p =
            smooth(
                clamp(
                    (time - 10) /
                    3
                )
            );


        const rotation =
            (
                time -
                10
            ) *
            23;


        orbit.style.opacity =
            p *
            .85;


        orbit.style.transform =
            `
            translate(-50%, -50%)
            rotate(${rotation}deg)
            `;

    }


    /* =====================================================
       11 — 18
       RADHA REVEAL
    ===================================================== */

    if (
        time >= 11 &&
        time < 18
    ) {

        const p =
            strongEase(
                clamp(
                    (time - 11) /
                    3.5
                )
            );


        const reveal =
            p *
            68;


        radhaImageWrap.style.clipPath =
            `
            circle(
                ${reveal}%
                at 50% 50%
            )
            `;


        radhaImage.style.opacity =
            p;


        radhaImage.style.transform =
            `
            scale(${lerp(
                1.14,
                1,
                p
            )})
            translateY(${lerp(
                45,
                0,
                p
            )}px)
            `;

    }


    /* =====================================================
       14 — 20
       IMAGE SHINE
    ===================================================== */

    if (
        time >= 14 &&
        time < 20
    ) {

        const p =
            smooth(
                clamp(
                    (time - 14) /
                    2.5
                )
            );


        imageShine.style.opacity =
            p;


        imageShine.style.transform =
            `
            rotate(12deg)
            translateX(${lerp(
                -100,
                430,
                p
            )}%)
            `;

    }


    /* =====================================================
       17 — 22
       TOP SMALL TEXT
    ===================================================== */

    if (
        time >= 17 &&
        time < 22
    ) {

        const p =
            easeOut(
                clamp(
                    (time - 17) /
                    1.5
                )
            );


        smallText.style.opacity =
            p;


        smallText.style.transform =
            `
            translate(-50%, ${lerp(
                20,
                0,
                p
            )}px)
            `;

    }


    /* =====================================================
       17.5 — 22
       SPARK
    ===================================================== */

    if (
        time >= 17.5 &&
        time < 22
    ) {

        const p =
            easeOut(
                clamp(
                    (time - 17.5) /
                    1.2
                )
            );


        spark.style.opacity =
            p;


        spark.style.transform =
            `
            translateX(-50%)
            scale(${lerp(
                .5,
                1,
                p
            )})
            rotate(${p * 45}deg)
            `;

    }


    /* =====================================================
       18 — 24
       RADHA TITLE

       IMPORTANT:
       It now appears at the TOP of the
       Radha artwork instead of the center.
    ===================================================== */

    if (
        time >= 18 &&
        time < 24
    ) {

        const p =
            strongEase(
                clamp(
                    (time - 18) /
                    1.6
                )
            );


        mainTitle.style.opacity =
            p;


        mainTitle.style.transform =
            `
            translate(-50%, ${lerp(
                35,
                0,
                p
            )}px)
            scale(${lerp(
                .88,
                1,
                p
            )})
            `;

    }


    /* =====================================================
       20 — 26
       RADHA ASHTAMI
    ===================================================== */

    if (
        time >= 20 &&
        time < 26
    ) {

        const p =
            easeOut(
                clamp(
                    (time - 20) /
                    1.5
                )
            );


        englishTitle.style.opacity =
            p;


        englishTitle.style.transform =
            `
            translate(-50%, ${lerp(
                22,
                0,
                p
            )}px)
            `;

    }


    /* =====================================================
       22 — 28
       RADHE RADHE
    ===================================================== */

    if (
        time >= 22 &&
        time < 28
    ) {

        const p =
            easeOut(
                clamp(
                    (time - 22) /
                    1.5
                )
            );


        mantra.style.opacity =
            p;


        mantra.style.transform =
            `
            translate(-50%, ${lerp(
                20,
                0,
                p
            )}px)
            `;

    }


    /* =====================================================
       27 — 35
       FINAL BLESSING

       Bottom zone only.
       Properly separated lines.
    ===================================================== */

    if (
        time >= 27 &&
        time < 35
    ) {

        const p =
            strongEase(
                clamp(
                    (time - 27) /
                    2
                )
            );


        finalMessage.style.opacity =
            p;


        finalMessage.style.transform =
            `
            translate(
                -50%,
                ${lerp(
                    45,
                    0,
                    p
                )}px
            )
            `;

    }


    /* =====================================================
       29 — 35
       FINAL GOLD GLOW
    ===================================================== */

    if (
        time >= 29
    ) {

        const pulse =
            .5 +
            Math.sin(
                time * 2.5
            ) *
            .5;


        finalSub.style.textShadow =
            `
            0 0 ${20 + pulse * 8}px
            rgba(255,195,100,.5),

            0 0 ${40 + pulse * 15}px
            rgba(255,100,160,.16)
            `;


        finalMantra.style.textShadow =
            `
            0 0 ${15 + pulse * 8}px
            rgba(255,40,140,.5)
            `;

    }

}


/* =========================================================
   ANIMATION LOOP
========================================================= */

let animationFrame =
    null;


function animationLoop() {

    if (
        !experienceStarted
    ) {

        animationFrame =
            requestAnimationFrame(
                animationLoop
            );

        return;

    }


    /*
       AUDIO IS THE MASTER CLOCK.
    */

    const time =
        getExperienceTime();


    renderCanvas(
        time
    );


    animateScene(
        time
    );


    animationFrame =
        requestAnimationFrame(
            animationLoop
        );

}


animationFrame =
    requestAnimationFrame(
        animationLoop
    );


/* =========================================================
   AUDIO END MONITOR
========================================================= */

bhajan?.addEventListener(
    "timeupdate",
    () => {

        if (
            musicPlaying &&
            bhajan.currentTime >=
            BHAJAN_END
        ) {

            finishExperience();

        }

    }
);


/* =========================================================
   REPLAY
========================================================= */

replay?.addEventListener(
    "click",
    async event => {

        event.stopPropagation();


        stopAudio();


        experienceStarted =
            false;


        experienceFinished =
            false;


        resetScene();


        await startExperience();

    }
);


/* =========================================================
   MUSIC CONTROL
========================================================= */

musicControl?.addEventListener(
    "click",
    async event => {

        event.stopPropagation();


        if (
            !bhajan
        )
            return;


        if (
            musicPlaying
        ) {

            musicPlaying =
                false;


            bhajan.pause();


            musicControl.classList.remove(
                "playing"
            );


            return;

        }


        try {

            await bhajan.play();


            musicPlaying =
                true;


            musicStarted =
                true;


            musicControl.classList.add(
                "playing"
            );

        } catch (
            error
        ) {

            console.warn(
                "Could not resume bhajan."
            );

        }

    }
);


/* =========================================================
   IMAGE
========================================================= */

radhaImage?.addEventListener(
    "dragstart",
    event => {

        event.preventDefault();

    }
);


/* =========================================================
   INITIAL START SCREEN
========================================================= */

injectStartStyles();

resetScene();


/* =========================================================
   AUTOPLAY ATTEMPT
========================================================= */

window.addEventListener(
    "load",
    async () => {

        setTimeout(
            async () => {

                if (
                    experienceStarted
                )
                    return;


                const success =
                    await startAudio();


                if (
                    success
                ) {

                    experienceStarted =
                        true;


                    if (
                        startOverlay
                    ) {

                        startOverlay.classList.add(
                            "hide"
                        );


                        setTimeout(
                            () => {

                                startOverlay?.remove();

                                startOverlay =
                                    null;

                            },
                            1200
                        );

                    }

                }

            },
            500
        );

    }
);