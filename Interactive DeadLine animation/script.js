(() => {
    "use strict";

    /* =========================================================
       CONFIG
    ========================================================= */

    const CONFIG = {
        duration: 14, // Full animation cycle in seconds
        days: 5,      // Total deadline days

        // Designer writing gets faster as deadline approaches
        armStages: [
            {
                time: 0,
                speed: 1.15
            },
            {
                time: 2.8,
                speed: 0.85
            },
            {
                time: 5.6,
                speed: 0.6
            },
            {
                time: 8.4,
                speed: 0.3
            },
            {
                time: 10.5,
                speed: 0.2
            }
        ]
    };


    /* =========================================================
       DOM
    ========================================================= */

    const page =
        document.querySelector(".page");

    const progress =
        document.querySelector("#progress-time-fill");

    const death =
        document.querySelector("#death-group");

    const designer =
        document.querySelector("#designer-arm-grop");

    const dayElement =
        document.querySelector("#deadline-day");

    const daysElement =
        document.querySelector(".deadline-days .days");


    /* =========================================================
       SAFETY CHECK
    ========================================================= */

    if (
        !page ||
        !progress ||
        !death ||
        !designer ||
        !dayElement ||
        !daysElement
    ) {
        console.warn(
            "Deadline animation: required elements are missing."
        );

        return;
    }


    /* =========================================================
       STATE
    ========================================================= */

    let running = false;

    let rafId = null;

    let startTime = 0;

    let lastDay = CONFIG.days;

    let currentArmSpeed = null;

    let cycleId = 0;


    /* =========================================================
       REDUCED MOTION
    ========================================================= */

    const motionQuery =
        window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        );


    /* =========================================================
       CLAMP
    ========================================================= */

    const clamp = (
        value,
        min,
        max
    ) => {
        return Math.max(
            min,
            Math.min(max, value)
        );
    };


    /* =========================================================
       UPDATE DAY
    ========================================================= */

    function updateDay(value) {

        const day = clamp(
            Math.round(value),
            0,
            CONFIG.days
        );

        if (day === lastDay) {
            return;
        }

        lastDay = day;

        dayElement.textContent = day;

        daysElement.textContent =
            day === 1
                ? "day"
                : "days";


        /* -----------------------------------------
           Number animation
        ----------------------------------------- */

        dayElement.classList.remove(
            "day-change"
        );

        // Force reflow so animation can replay
        void dayElement.offsetWidth;

        dayElement.classList.add(
            "day-change"
        );


        /* -----------------------------------------
           Page states
        ----------------------------------------- */

        page.classList.toggle(
            "deadline-failed",
            day === 0
        );

        page.classList.toggle(
            "deadline-complete",
            day === CONFIG.days
        );
    }


    /* =========================================================
       RESET DAY
    ========================================================= */

    function resetDay() {

        lastDay = CONFIG.days;

        dayElement.textContent =
            CONFIG.days;

        daysElement.textContent =
            CONFIG.days === 1
                ? "day"
                : "days";

        page.classList.remove(
            "deadline-failed",
            "deadline-complete"
        );
    }


    /* =========================================================
       DESIGNER ARM SPEED
    ========================================================= */

    function updateArmSpeed(elapsed) {

        let speed =
            CONFIG.armStages[0].speed;


        for (
            let i = 0;
            i < CONFIG.armStages.length;
            i++
        ) {

            const stage =
                CONFIG.armStages[i];

            if (
                elapsed >= stage.time
            ) {
                speed = stage.speed;
            }
        }


        if (
            currentArmSpeed === speed
        ) {
            return;
        }


        currentArmSpeed = speed;

        designer.style.animationDuration =
            `${speed}s`;
    }


    /* =========================================================
       DAY CALCULATION
    ========================================================= */

    function calculateRemainingDay(
        elapsed
    ) {

        const progressRatio =
            clamp(
                elapsed / CONFIG.duration,
                0,
                1
            );


        /*
         * 14 sec cycle:

         * 0 sec  = Day 5
         * 2.8    = Day 4
         * 5.6    = Day 3
         * 8.4    = Day 2
         * 11.2   = Day 1
         * 14 sec = Day 0
         */

        const remaining =
            Math.ceil(
                CONFIG.days *
                (1 - progressRatio)
            );


        return clamp(
            remaining,
            0,
            CONFIG.days
        );
    }


    /* =========================================================
       TIMER UPDATE
    ========================================================= */

    function updateTimer(elapsed) {

        const remaining =
            calculateRemainingDay(
                elapsed
            );

        updateDay(
            remaining
        );
    }


    /* =========================================================
       CSS ANIMATION RESET
    ========================================================= */

    function resetVisuals() {

        /*
         * Remove current CSS animations.
         */

        progress.style.animation = "none";

        death.style.animation = "none";

        designer.style.animation = "none";


        /*
         * Reset transforms.
         */

        progress.style.x = "-100%";

        death.style.transform =
            "translateX(0)";


        designer.style.transform =
            "translate(0, 0) rotate(0deg) scale(1, 1)";


        /*
         * Force browser reflow.
         */

        void progress.offsetWidth;

        void death.offsetWidth;

        void designer.offsetWidth;


        /*
         * Restore animations.
         */

        progress.style.animation = "";

        death.style.animation = "";

        designer.style.animation =
            `write ${CONFIG.armStages[0].speed}s ease-in-out infinite`;


        currentArmSpeed =
            CONFIG.armStages[0].speed;
    }


    /* =========================================================
       START NEW CYCLE
    ========================================================= */

    function startCycle() {

        cycleId++;

        resetVisuals();

        resetDay();

        startTime =
            performance.now();
    }


    /* =========================================================
       ANIMATION LOOP
    ========================================================= */

    function tick(now) {

        if (!running) {
            return;
        }


        const elapsed =
            (now - startTime) / 1000;


        /*
         * Keep counter synchronized
         * with the visual animation.
         */

        updateTimer(elapsed);

        updateArmSpeed(elapsed);


        /*
         * Finish cycle exactly at duration.
         */

        if (
            elapsed >= CONFIG.duration
        ) {

            /*
             * Show Day 0 for the final moment.
             */

            updateDay(0);


            /*
             * Start next cycle on next frame.
             */

            startCycle();
        }


        rafId =
            requestAnimationFrame(
                tick
            );
    }


    /* =========================================================
       START
    ========================================================= */

    function start() {

        if (running) {
            return;
        }

        running = true;

        startCycle();

        rafId =
            requestAnimationFrame(
                tick
            );
    }


    /* =========================================================
       STOP
    ========================================================= */

    function stop() {

        running = false;

        if (rafId !== null) {

            cancelAnimationFrame(
                rafId
            );

            rafId = null;
        }
    }


    /* =========================================================
       REDUCED MOTION
    ========================================================= */

    function applyReducedMotion() {

        if (
            motionQuery.matches
        ) {

            stop();


            /*
             * Freeze visual state
             * at completed position.
             */

            progress.style.animation =
                "none";

            death.style.animation =
                "none";

            designer.style.animation =
                "none";


            progress.style.x =
                "-3%";

            death.style.transform =
                "translateX(520px)";

            designer.style.transform =
                "translate(0, 0) rotate(0deg) scale(1, 1)";


            dayElement.textContent =
                CONFIG.days;

            daysElement.textContent =
                CONFIG.days === 1
                    ? "day"
                    : "days";

        } else {

            /*
             * Restore normal animation.
             */

            progress.style.x = "";

            death.style.transform = "";

            designer.style.transform = "";

            start();
        }
    }


    /* =========================================================
       VISIBILITY HANDLING
    ========================================================= */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.hidden
            ) {

                /*
                 * Stop while tab is hidden.
                 */

                stop();

            } else if (
                !motionQuery.matches
            ) {

                /*
                 * Restart cleanly when
                 * user returns.
                 */

                start();
            }
        }
    );


    /* =========================================================
       REDUCED MOTION CHANGE
    ========================================================= */

    if (
        typeof motionQuery.addEventListener ===
        "function"
    ) {

        motionQuery.addEventListener(
            "change",
            applyReducedMotion
        );

    } else if (
        typeof motionQuery.addListener ===
        "function"
    ) {

        /*
         * Safari fallback.
         */

        motionQuery.addListener(
            applyReducedMotion
        );
    }


    /* =========================================================
       INITIALIZE
    ========================================================= */

    resetDay();

    applyReducedMotion();

})();