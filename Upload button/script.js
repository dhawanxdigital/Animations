/* =========================================
   UNIQUE FILE UPLOAD ANIMATION
   FULL UPDATED JAVASCRIPT
   GSAP POWERED
   ========================================= */


/* =========================================
   GSAP HELPERS
   ========================================= */

const {
    set,
    to,
    fromTo,
    timeline
} = gsap;


/* =========================================
   SETTINGS
   ========================================= */

const LOADING_TIME = 5000;
const RESET_TIME = 4500;

const PARTICLE_INTERVAL = 260;


/* =========================================
   INITIALIZE ALL UPLOAD BUTTONS
   ========================================= */

document
    .querySelectorAll(".publish-button")
    .forEach(initUploadButton);


/* =========================================
   BUTTON INITIALIZATION
   ========================================= */

function initUploadButton(button) {

    const card =
        button.closest(".upload-card");

    if (!card) {
        return;
    }


    const statusText =
        card.querySelector(".status-text");

    const text =
        button.querySelector(".text");

    const normal =
        text?.querySelector(".normal");

    if (!statusText || !text || !normal) {
        return;
    }


    let hoverTween =
        createHoverAnimation(button);

    let hoverInterval = null;

    let uploadTimer = null;

    let particleInterval = null;

    let currentUploadTimeline = null;


    /* =====================================
       INITIAL STATE
       ===================================== */

    setInitialState(
        button,
        card,
        statusText
    );


    /* =====================================
       HOVER ENTER
       ===================================== */

    button.addEventListener(
        "pointerenter",
        () => {

            if (
                button.classList.contains(
                    "animated"
                )
            ) {
                return;
            }

            if (
                card.classList.contains(
                    "is-uploaded"
                )
            ) {
                return;
            }

            hoverTween.restart();

            clearInterval(
                hoverInterval
            );

            hoverInterval =
                window.setInterval(() => {

                    if (
                        !button.classList.contains(
                            "animated"
                        ) &&
                        !card.classList.contains(
                            "is-uploaded"
                        )
                    ) {

                        hoverTween.restart();

                    }

                }, 1000);

        }
    );


    /* =====================================
       HOVER LEAVE
       ===================================== */

    button.addEventListener(
        "pointerleave",
        () => {

            clearInterval(
                hoverInterval
            );

            hoverInterval = null;

        }
    );


    /* =====================================
       CLICK
       ===================================== */

    button.addEventListener(
        "click",
        (event) => {

            event.preventDefault();


            /* -----------------------------
               BLOCK DOUBLE CLICK
               ----------------------------- */

            if (
                button.classList.contains(
                    "animated"
                )
            ) {
                return;
            }


            /* -----------------------------
               BLOCK DURING SUCCESS
               ----------------------------- */

            if (
                card.classList.contains(
                    "is-uploaded"
                )
            ) {
                return;
            }


            /* -----------------------------
               STOP HOVER
               ----------------------------- */

            clearInterval(
                hoverInterval
            );

            hoverInterval = null;

            hoverTween.pause();


            /* -----------------------------
               START STATE
               ----------------------------- */

            button.classList.add(
                "animated"
            );

            card.classList.remove(
                "is-uploaded"
            );

            card.classList.add(
                "is-uploading"
            );

            statusText.textContent =
                "Uploading your file...";


            /* -----------------------------
               START UPLOAD
               ----------------------------- */

            currentUploadTimeline =
                startUpload(
                    button,
                    card,
                    statusText
                );

        }
    );


    /* =====================================
       CLEANUP ON PAGE UNLOAD
       ===================================== */

    window.addEventListener(
        "beforeunload",
        () => {

            clearInterval(
                hoverInterval
            );

            clearInterval(
                particleInterval
            );

            clearTimeout(
                uploadTimer
            );

            if (
                currentUploadTimeline
            ) {
                currentUploadTimeline.kill();
            }

        }
    );

}


/* =========================================
   INITIAL STATE
   ========================================= */

function setInitialState(
    button,
    card,
    statusText
) {

    card.classList.remove(
        "is-uploading",
        "is-uploaded"
    );

    button.classList.remove(
        "animated"
    );


    set(button, {

        "--icon-arrow-y": "0px",

        "--icon-line-offset": "21px",

        "--icon-cloud-y": "0px",

        "--icon-arrow-offset": "0px",

        "--icon-tick-offset": "11px",

        "--icon-circle-scale": 0,

        "--text-normal-o": 1,

        "--text-normal-y": "0px",

        "--text-progress-o": 0,

        "--text-progress-y": "14px",

        "--text-done-o": 0,

        "--text-done-y": "14px"

    });


    statusText.textContent =
        "Click to start";

}


/* =========================================
   HOVER ANIMATION
   ========================================= */

function createHoverAnimation(button) {

    return to(button, {

        paused: true,

        keyframes: [

            {
                "--icon-arrow-y": "-3px",

                "--icon-line-offset": "23px",

                duration: 0.14,

                ease: "power2.out"
            },

            {
                "--icon-arrow-y": "0px",

                "--icon-line-offset": "21px",

                duration: 0.28,

                ease: "power2.out"
            }

        ]

    });

}


/* =========================================
   START UPLOAD
   ========================================= */

function startUpload(
    button,
    card,
    statusText
) {

    const text =
        button.querySelector(".text");

    const normal =
        text.querySelector(".normal");

    const progress =
        text.querySelector(".progress");

    const done =
        text.querySelector(".done");

    const cloud =
        button.querySelector(".cloud");

    const icon =
        button.querySelector(".icon");


    /* =====================================
       MEASURE TEXT
       ===================================== */

    const normalWidth =
        normal.offsetWidth;

    const progressWidth =
        progress.offsetWidth;

    const doneWidth =
        done.offsetWidth;


    /* =====================================
       RESET GSAP
       ===================================== */

    gsap.killTweensOf(
        button
    );

    gsap.killTweensOf(
        text
    );

    gsap.killTweensOf(
        icon
    );


    /* =====================================
       CLEAN PARTICLES
       ===================================== */

    removeParticles(
        icon
    );


    /* =====================================
       INITIAL ANIMATION VALUES
       ===================================== */

    set(button, {

        "--icon-arrow-y": "0px",

        "--icon-line-offset": "21px",

        "--icon-cloud-y": "0px",

        "--icon-arrow-offset": "0px",

        "--icon-tick-offset": "11px",

        "--icon-circle-scale": 0,

        "--text-normal-o": 1,

        "--text-normal-y": "0px",

        "--text-progress-o": 0,

        "--text-progress-y": "14px",

        "--text-done-o": 0,

        "--text-done-y": "14px"

    });


    /* =====================================
       MASTER TIMELINE
       ===================================== */

    const uploadTimeline =
        timeline({

            defaults: {
                overwrite: "auto"
            }

        });


    /* =====================================
       PHASE 1
       CLOUD MOVES INTO BUTTON
       ===================================== */

    uploadTimeline.to(
        button,
        {

            "--icon-cloud-y": 27,

            duration: 0.22,

            ease: "power3.in"

        }
    );


    /* =====================================
       PHASE 2
       TEXT → SENDING FILE
       ===================================== */

    uploadTimeline.to(
        button,
        {

            onStart() {

                to(text, {

                    width:
                        progressWidth,

                    duration: 0.22,

                    ease: "power2.out"

                });

            },

            "--text-normal-o": 0,

            "--text-normal-y": -13,

            duration: 0.25,

            ease: "power3.inOut"

        },
        "-=0.05"
    );


    uploadTimeline.to(
        button,
        {

            "--text-progress-o": 1,

            "--text-progress-y": 0,

            duration: 0.35,

            ease: "back.out(1.2)"

        },
        "-=0.08"
    );


    /* =====================================
       START PARTICLES
       ===================================== */

    startUploadParticles(
        cloud,
        icon
    );


    /* =====================================
       PHASE 3
       ARROW CONTINUOUSLY MOVES UP
       ===================================== */

    const arrowLoop =
        fromTo(

            button,

            {

                "--icon-arrow-y": 0,

                "--icon-line-offset": 21

            },

            {

                repeat: -1,

                keyframes: [

                    {

                        "--icon-arrow-y": -7,

                        "--icon-line-offset": 25,

                        duration: 0.42,

                        ease: "power2.in"

                    },

                    {

                        "--icon-arrow-y": 1,

                        "--icon-line-offset": 20,

                        duration: 0.52,

                        ease: "power2.out"

                    }

                ]

            }

        );


    /* =====================================
       WAIT FOR UPLOAD
       ===================================== */

    const uploadTimer =
        window.setTimeout(() => {

            arrowLoop.pause();

            finishUpload(
                button,
                card,
                statusText,
                text,
                doneWidth,
                normalWidth
            );

        }, LOADING_TIME);


    /* =====================================
       RETURN TIMELINE
       ===================================== */

    return {

        kill() {

            clearTimeout(
                uploadTimer
            );

            arrowLoop.kill();

            uploadTimeline.kill();

            removeParticles(
                icon
            );

        }

    };

}


/* =========================================
   START UPLOAD PARTICLES
   ========================================= */

function startUploadParticles(
    cloud,
    parent
) {

    if (!cloud || !parent) {
        return;
    }


    const particleSource =
        cloud.cloneNode(true);


    const interval =
        window.setInterval(() => {

            if (
                !document.body.contains(
                    parent
                )
            ) {

                clearInterval(
                    interval
                );

                return;

            }


            createUploadParticle(
                particleSource,
                parent
            );

        }, PARTICLE_INTERVAL);


    parent._uploadParticleInterval =
        interval;

}


/* =========================================
   CREATE UPLOAD PARTICLE
   ========================================= */

function createUploadParticle(
    node,
    parent
) {

    if (!node || !parent) {
        return;
    }


    const particle =
        node.cloneNode(true);


    particle.classList.add(
        "upload-particle"
    );


    parent.appendChild(
        particle
    );


    const startX =
        gsap.utils.random(
            -8,
            8
        );

    const endX =
        gsap.utils.random(
            -18,
            18
        );

    const endY =
        gsap.utils.random(
            -28,
            -52
        );

    const duration =
        gsap.utils.random(
            0.55,
            1.05
        );


    set(
        particle,
        {

            x: startX,

            y: 22,

            scale:
                gsap.utils.random(
                    0.30,
                    0.62
                ),

            opacity:
                gsap.utils.random(
                    0.35,
                    0.75
                )

        }
    );


    to(
        particle,
        {

            x: endX,

            y: endY,

            scale: 0,

            opacity: 0,

            duration,

            ease: "power2.out",

            onComplete() {

                particle.remove();

            }

        }
    );

}


/* =========================================
   FINISH UPLOAD
   ========================================= */

function finishUpload(
    button,
    card,
    statusText,
    text,
    doneWidth,
    normalWidth
) {

    const icon =
        button.querySelector(".icon");


    /* =====================================
       STOP PARTICLES
       ===================================== */

    stopUploadParticles(
        icon
    );


    /* =====================================
       SUCCESS BURST
       ===================================== */

    createCompletionBurst(
        icon
    );


    /* =====================================
       TEXT → COMPLETE
       ===================================== */

    to(
        button,
        {

            onStart() {

                to(text, {

                    width:
                        doneWidth,

                    duration: 0.20,

                    ease: "power3.out"

                });

            },

            "--text-progress-o": 0,

            "--text-progress-y": -14,

            duration: 0.24,

            ease: "power3.inOut"

        }
    );


    /* =====================================
       COLLAPSE UPLOAD LINE
       ===================================== */

    to(
        button,
        {

            "--icon-line-offset": 12,

            duration: 0.18,

            ease: "power2.out"

        }
    );


    /* =====================================
       HIDE ARROW
       ===================================== */

    to(
        button,
        {

            "--icon-arrow-offset": 4,

            duration: 0.18,

            delay: 0.10,

            ease: "power2.in"

        }
    );


    /* =====================================
       COMPLETE TEXT
       ===================================== */

    to(
        button,
        {

            "--text-done-o": 1,

            "--text-done-y": 0,

            duration: 0.34,

            delay: 0.08,

            ease: "back.out(1.5)"

        }
    );


    /* =====================================
       SUCCESS CIRCLE
       ===================================== */

    to(
        button,
        {

            "--icon-circle-scale": 1,

            duration: 0.55,

            delay: 0.15,

            ease: "back.out(1.8)"

        }
    );


    /* =====================================
       CHECKMARK
       ===================================== */

    to(
        button,
        {

            "--icon-tick-offset": 0,

            duration: 0.38,

            delay: 0.24,

            ease: "power3.out"

        }
    );


    /* =====================================
       CARD SUCCESS STATE
       ===================================== */

    window.setTimeout(() => {

        card.classList.remove(
            "is-uploading"
        );

        card.classList.add(
            "is-uploaded"
        );

        statusText.textContent =
            "File uploaded successfully";


        /* -------------------------------
           SUCCESS MICRO BOUNCE
           ------------------------------- */

        gsap.fromTo(
            button,

            {
                scale: 0.96
            },

            {
                scale: 1,

                duration: 0.45,

                ease: "elastic.out(1, .65)",

                clearProps: "scale"
            }
        );


        /* -------------------------------
           RESET
           ------------------------------- */

        window.setTimeout(() => {

            resetButton(
                button,
                card,
                statusText,
                normalWidth,
                text
            );

        }, RESET_TIME);

    }, 480);

}


/* =========================================
   COMPLETION BURST
   ========================================= */

function createCompletionBurst(
    parent
) {

    if (!parent) {
        return;
    }


    const particleCount = 10;


    for (
        let i = 0;
        i < particleCount;
        i++
    ) {

        const particle =
            document.createElement(
                "span"
            );


        particle.className =
            "upload-burst";


        parent.appendChild(
            particle
        );


        const angle =
            (Math.PI * 2 / particleCount) *
            i;


        const distance =
            gsap.utils.random(
                20,
                36
            );


        const duration =
            gsap.utils.random(
                0.45,
                0.70
            );


        set(
            particle,
            {

                x: 0,

                y: 0,

                scale:
                    gsap.utils.random(
                        0.45,
                        0.85
                    ),

                opacity: 1

            }
        );


        to(
            particle,
            {

                x:
                    Math.cos(angle) *
                    distance,

                y:
                    Math.sin(angle) *
                    distance,

                scale: 0,

                opacity: 0,

                duration,

                ease: "power2.out",

                onComplete() {

                    particle.remove();

                }

            }
        );

    }

}


/* =========================================
   STOP PARTICLES
   ========================================= */

function stopUploadParticles(
    parent
) {

    if (!parent) {
        return;
    }


    if (
        parent._uploadParticleInterval
    ) {

        clearInterval(
            parent._uploadParticleInterval
        );

        parent._uploadParticleInterval =
            null;

    }

}


/* =========================================
   REMOVE PARTICLES
   ========================================= */

function removeParticles(
    parent
) {

    if (!parent) {
        return;
    }


    stopUploadParticles(
        parent
    );


    parent
        .querySelectorAll(
            ".upload-particle, .upload-burst"
        )
        .forEach(
            particle => particle.remove()
        );

}


/* =========================================
   RESET BUTTON
   ========================================= */

function resetButton(
    button,
    card,
    statusText,
    normalWidth,
    text
) {

    if (!button || !card) {
        return;
    }


    const icon =
        button.querySelector(".icon");


    /* =====================================
       REMOVE SUCCESS STATE
       ===================================== */

    card.classList.remove(
        "is-uploaded",
        "is-uploading"
    );


    /* =====================================
       STATUS RESET
       ===================================== */

    statusText.textContent =
        "Click to start";


    /* =====================================
       TEXT COMPLETE → NORMAL
       ===================================== */

    to(
        button,
        {

            "--text-done-o": 0,

            "--text-done-y": 14,

            duration: 0.24,

            ease: "power3.in",

            onStart() {

                to(text, {

                    width:
                        normalWidth,

                    duration: 0.20,

                    ease: "power2.out"

                });

            }

        }
    );


    /* =====================================
       NORMAL TEXT APPEARS
       ===================================== */

    fromTo(

        button,

        {

            "--text-normal-o": 0,

            "--text-normal-y": -14

        },

        {

            "--text-normal-o": 1,

            "--text-normal-y": 0,

            duration: 0.34,

            delay: 0.08,

            ease: "back.out(1.3)"

        }

    );


    /* =====================================
       ICON RESET
       ===================================== */

    to(
        button,
        {

            "--icon-tick-offset": 11,

            "--icon-circle-scale": 0,

            "--icon-arrow-offset": 0,

            "--icon-arrow-y": 0,

            "--icon-line-offset": 21,

            "--icon-cloud-y": 0,

            duration: 0.55,

            delay: 0.05,

            ease: "power3.out",

            onComplete() {

                button.classList.remove(
                    "animated"
                );

                set(
                    button,
                    {
                        clearProps:
                            "transform"
                    }
                );

            }

        }
    );


    /* =====================================
       CLEAN PARTICLES
       ===================================== */

    removeParticles(
        icon
    );

}


/* =========================================
   HANDLE PAGE VISIBILITY
   ========================================= */

document.addEventListener(
    "visibilitychange",
    () => {

        if (
            document.hidden
        ) {
            return;
        }

        /* GSAP automatically resumes
           when page becomes visible. */

    }
);