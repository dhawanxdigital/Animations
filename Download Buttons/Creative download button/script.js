(() => {

    "use strict";


    /* =====================================================
       ELEMENTS
    ===================================================== */

    const button =
        document.getElementById(
            "downloadButton"
        );


    const percentage =
        document.getElementById(
            "percentage"
        );


    const ring =
        document.getElementById(
            "progressRing"
        );


    if (
        !button ||
        !percentage ||
        !ring
    ) {

        console.error(
            "Download animation: elements missing."
        );

        return;

    }


    /* =====================================================
       CONFIG
    ===================================================== */

    const CONFIG = {

        /*
         * Download duration.
         *
         * 4 seconds gives enough time
         * for 1 → 100 to actually be visible.
         */
        duration: 4000,


        /*
         * Time after 100%
         * before returning to idle.
         */
        completeDelay: 1400,


        /*
         * Circle circumference.
         */
        circumference:
            2 * Math.PI * 88

    };


    /* =====================================================
       STATE
    ===================================================== */

    let state = "idle";

    let animationFrame = null;

    let completeTimer = null;

    let startTime = 0;


    /* =====================================================
       INITIAL RING
    ===================================================== */

    ring.style.strokeDasharray =
        CONFIG.circumference;


    ring.style.strokeDashoffset =
        CONFIG.circumference;


    /* =====================================================
       EASING
    ===================================================== */

    function easeOutCubic(t) {

        return 1 -
            Math.pow(
                1 - t,
                3
            );

    }


    /*
     * Custom progress easing.
     *
     * This gives:
     *
     * 1 → fast movement
     * 50 → smooth middle
     * 90 → slightly slower
     * 100 → exact finish
     */
    function progressEase(t) {

        t =
            Math.max(
                0,
                Math.min(
                    1,
                    t
                )
            );


        /*
         * Never use an easing that
         * mathematically stops below 1.
         */
        return easeOutCubic(t);

    }


    /* =====================================================
       UPDATE UI
    ===================================================== */

    function update(progress) {

        progress =
            Math.max(
                0,
                Math.min(
                    1,
                    progress
                )
            );


        /*
         * Convert progress to 1–100.
         *
         * We intentionally NEVER render 0.
         */
        const value =
            Math.max(
                1,
                Math.min(
                    100,
                    Math.round(
                        progress * 100
                    )
                )
            );


        percentage.textContent =
            `${value}%`;


        /*
         * SVG ring.
         *
         * 0 progress:
         * full dashoffset
         *
         * 100 progress:
         * ZERO dashoffset
         */
        const offset =
            CONFIG.circumference *
            (1 - progress);


        ring.style.strokeDashoffset =
            offset;

    }


    /* =====================================================
       START
    ===================================================== */

    function startDownload() {

        if (
            state !== "idle"
        ) {
            return;
        }


        state =
            "downloading";


        /*
         * Start from a completely
         * empty ring.
         */
        ring.style.strokeDashoffset =
            CONFIG.circumference;


        /*
         * Add active class.
         */
        button.classList.add(
            "is-downloading"
        );


        button.classList.remove(
            "is-complete"
        );


        /*
         * IMPORTANT:
         *
         * First visible number = 1%
         *
         * No 0%.
         */
        update(
            0.001
        );


        startTime =
            performance.now();


        animationFrame =
            requestAnimationFrame(
                animate
            );

    }


    /* =====================================================
       ANIMATION
    ===================================================== */

    function animate(now) {

        if (
            state !== "downloading"
        ) {
            return;
        }


        const elapsed =
            now - startTime;


        /*
         * Raw progress:
         *
         * 0 → 1
         */
        let raw =
            elapsed /
            CONFIG.duration;


        raw =
            Math.max(
                0,
                Math.min(
                    1,
                    raw
                )
            );


        /*
         * Smooth progress.
         */
        const progress =
            progressEase(
                raw
            );


        /*
         * Update percentage
         * and ring.
         */
        update(progress);


        /*
         * EXACT 100%.
         */
        if (
            raw >= 1
        ) {

            complete();

            return;

        }


        animationFrame =
            requestAnimationFrame(
                animate
            );

    }


    /* =====================================================
       COMPLETE
    ===================================================== */

    function complete() {

        state =
            "complete";


        /*
         * Cancel previous frame.
         */
        if (
            animationFrame !== null
        ) {

            cancelAnimationFrame(
                animationFrame
            );

            animationFrame =
                null;

        }


        /*
         * FORCE EXACT 100%.
         *
         * This is the important part
         * that prevents the old 76% problem.
         */
        percentage.textContent =
            "100%";


        ring.style.strokeDashoffset =
            "0";


        /*
         * Switch to success state.
         */
        button.classList.remove(
            "is-downloading"
        );


        button.classList.add(
            "is-complete"
        );


        button.setAttribute(
            "aria-label",
            "Download complete"
        );


        /*
         * Reset after success.
         */
        completeTimer =
            setTimeout(
                reset,
                CONFIG.completeDelay
            );

    }


    /* =====================================================
       RESET
    ===================================================== */

    function reset() {

        if (
            animationFrame !== null
        ) {

            cancelAnimationFrame(
                animationFrame
            );

            animationFrame =
                null;

        }


        if (
            completeTimer !== null
        ) {

            clearTimeout(
                completeTimer
            );

            completeTimer =
                null;

        }


        state =
            "idle";


        /*
         * Remove states.
         */
        button.classList.remove(
            "is-downloading",
            "is-complete"
        );


        /*
         * EMPTY RING.
         */
        ring.style.strokeDashoffset =
            CONFIG.circumference;


        /*
         * No percentage text
         * in idle state.
         */
        percentage.textContent =
            "";


        button.setAttribute(
            "aria-label",
            "Download"
        );

    }


    /* =====================================================
       CLICK
    ===================================================== */

    button.addEventListener(
        "click",
        () => {

            if (
                state === "idle"
            ) {

                startDownload();

            }

        }
    );


    /* =====================================================
       KEYBOARD
    ===================================================== */

    button.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Enter" ||
                event.key === " "
            ) {

                event.preventDefault();


                if (
                    state === "idle"
                ) {

                    startDownload();

                }

            }

        }
    );


    /* =====================================================
       INITIAL STATE
    ===================================================== */

    reset();


})();