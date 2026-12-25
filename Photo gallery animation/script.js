const scene =
    document.querySelector("#scene");

const stage =
    document.querySelector("#stage");

const cards =
    [...document.querySelectorAll(".gallery-card")];

const currentNumber =
    document.querySelector("#currentNumber");

const progressText =
    document.querySelector("#progressText");

const progressBar =
    document.querySelector("#progressBar");

const cursorLight =
    document.querySelector(".cursor-light");


const total =
    cards.length;


let current =
    0;


let targetRotateX =
    0;

let targetRotateY =
    0;

let rotateX =
    0;

let rotateY =
    0;


let isAnimating =
    false;

let wheelLock =
    false;


/* ========================================
   POSITION SLIDES
======================================== */

function updateSlides(direction = 1) {

    cards.forEach((card, i) => {

        let offset =
            i - current;


        /*
         * Infinite carousel
         */

        if (offset > total / 2) {
            offset -= total;
        }

        if (offset < -total / 2) {
            offset += total;
        }


        let x = 0;
        let y = 0;
        let z = 0;

        let scale = .65;
        let opacity = .15;

        let rotate = 0;
        let tilt = 0;


        /* CENTER */

        if (offset === 0) {

            x = 0;
            y = 0;

            z = 240;

            scale = 1;

            opacity = 1;

            rotate = 0;
            tilt = 0;

        }


        /* LEFT */

        else if (offset === -1) {

            x = -245;
            y = 55;

            z = 50;

            scale = .82;

            opacity = .7;

            rotate = 9;
            tilt = -3;

        }


        /* RIGHT */

        else if (offset === 1) {

            x = 245;
            y = 55;

            z = 50;

            scale = .82;

            opacity = .7;

            rotate = -9;
            tilt = 3;

        }


        /* FAR LEFT */

        else if (offset === -2) {

            x = -430;
            y = -25;

            z = -100;

            scale = .67;

            opacity = .42;

            rotate = 14;
            tilt = -5;

        }


        /* FAR RIGHT */

        else if (offset === 2) {

            x = 430;
            y = -25;

            z = -100;

            scale = .67;

            opacity = .42;

            rotate = -14;
            tilt = 5;

        }


        /* BACK */

        else {

            x = 0;
            y = 260;

            z = -150;

            scale = .52;

            opacity = .12;

            rotate = 0;
            tilt = 0;

        }


        card.style.setProperty(
            "--x",
            `${x}px`
        );

        card.style.setProperty(
            "--y",
            `${y}px`
        );

        card.style.setProperty(
            "--z",
            `${z}px`
        );

        card.style.setProperty(
            "--scale",
            scale
        );

        card.style.setProperty(
            "--opacity",
            opacity
        );

        card.style.setProperty(
            "--rotate",
            `${rotate}deg`
        );

        card.style.setProperty(
            "--tilt",
            `${tilt}deg`
        );

        card.style.setProperty(
            "--z-index",
            50 - Math.abs(offset)
        );


        card.classList.remove("active");

        if (offset === 0) {
            card.classList.add("active");
        }

    });


    updateCounter();
}


/* ========================================
   COUNTER
======================================== */

function updateCounter() {

    const number =
        String(current + 1)
            .padStart(2, "0");


    currentNumber.textContent =
        number;


    progressText.textContent =
        `${number} / ${String(total).padStart(2, "0")}`;


    progressBar.style.width =
        `${((current + 1) / total) * 100}%`;
}


/* ========================================
   NEXT
======================================== */

function next() {

    if (isAnimating) return;

    isAnimating = true;

    scene.classList.add("is-changing");


    current++;

    if (current >= total) {
        current = 0;
    }


    updateSlides(1);


    setTimeout(() => {

        scene.classList.remove(
            "is-changing"
        );

        isAnimating = false;

    }, 750);
}


/* ========================================
   PREVIOUS
======================================== */

function previous() {

    if (isAnimating) return;

    isAnimating = true;

    scene.classList.add("is-changing");


    current--;

    if (current < 0) {
        current = total - 1;
    }


    updateSlides(-1);


    setTimeout(() => {

        scene.classList.remove(
            "is-changing"
        );

        isAnimating = false;

    }, 750);
}


/* ========================================
   MOUSE PARALLAX
======================================== */

window.addEventListener(
    "mousemove",
    (event) => {

        const x =
            event.clientX /
            window.innerWidth -
            .5;

        const y =
            event.clientY /
            window.innerHeight -
            .5;


        targetRotateY =
            x * 8;

        targetRotateX =
            y * -6;


        cursorLight.style.left =
            `${event.clientX}px`;

        cursorLight.style.top =
            `${event.clientY}px`;


        /*
         * Individual image movement
         */

        cards.forEach((card, index) => {

            const depth =
                1 +
                Math.abs(
                    index - current
                ) * .18;


            card.style.setProperty(
                "--mouse-x",
                `${x * 18 * depth}px`
            );

            card.style.setProperty(
                "--mouse-y",
                `${y * 12 * depth}px`
            );

        });

    }
);


/* ========================================
   SMOOTH PARALLAX
======================================== */

function animateParallax() {

    rotateX +=
        (
            targetRotateX -
            rotateX
        ) * .06;


    rotateY +=
        (
            targetRotateY -
            rotateY
        ) * .06;


    scene.style.transform =
        `
        rotateX(${rotateX}deg)
        rotateY(${rotateY}deg)
        `;


    requestAnimationFrame(
        animateParallax
    );
}


animateParallax();


/* ========================================
   MOUSE LEAVE
======================================== */

stage.addEventListener(
    "mouseleave",
    () => {

        targetRotateX = 0;
        targetRotateY = 0;

    }
);


/* ========================================
   SCROLL WHEEL
======================================== */

window.addEventListener(
    "wheel",
    (event) => {

        if (
            Math.abs(event.deltaY) < 5
        ) {
            return;
        }


        event.preventDefault();


        if (wheelLock) {
            return;
        }


        wheelLock = true;


        if (event.deltaY > 0) {
            next();
        } else {
            previous();
        }


        setTimeout(() => {

            wheelLock = false;

        }, 650);

    },
    {
        passive: false
    }
);


/* ========================================
   KEYBOARD
======================================== */

window.addEventListener(
    "keydown",
    (event) => {

        if (event.key === "ArrowRight") {
            next();
        }

        if (event.key === "ArrowLeft") {
            previous();
        }

    }
);


/* ========================================
   TOUCH SWIPE
======================================== */

let touchStartX = 0;

let touchStartY = 0;


window.addEventListener(
    "touchstart",
    (event) => {

        touchStartX =
            event.touches[0].clientX;

        touchStartY =
            event.touches[0].clientY;

    },
    {
        passive: true
    }
);


window.addEventListener(
    "touchend",
    (event) => {

        const endX =
            event.changedTouches[0].clientX;

        const endY =
            event.changedTouches[0].clientY;


        const diffX =
            endX - touchStartX;

        const diffY =
            endY - touchStartY;


        if (
            Math.abs(diffX) >
            Math.abs(diffY) &&
            Math.abs(diffX) > 50
        ) {

            if (diffX < 0) {
                next();
            } else {
                previous();
            }

        }

    },
    {
        passive: true
    }
);


/* ========================================
   CARD HOVER DEPTH
======================================== */

cards.forEach((card) => {

    card.addEventListener(
        "mousemove",
        (event) => {

            const rect =
                card.getBoundingClientRect();


            const x =
                (
                    event.clientX -
                    rect.left
                ) /
                rect.width -
                .5;


            const y =
                (
                    event.clientY -
                    rect.top
                ) /
                rect.height -
                .5;


            const offset =
                Math.abs(
                    Number(
                        card.dataset.index
                    ) - current
                );


            const strength =
                offset === 0
                    ? 8
                    : 4;


            card.style.setProperty(
                "--hover-x",
                `${x * strength}deg`
            );

            card.style.setProperty(
                "--hover-y",
                `${y * -strength}deg`
            );

        }
    );


    card.addEventListener(
        "mouseleave",
        () => {

            card.style.setProperty(
                "--hover-x",
                "0deg"
            );

            card.style.setProperty(
                "--hover-y",
                "0deg"
            );

        }
    );

});


/* ========================================
   INITIAL
======================================== */

updateSlides();