const page =
    document.querySelector(".product-page");

const imageItems =
    document.querySelectorAll(".image-item");

const infoItems =
    document.querySelectorAll(".info-item");

const pagination =
    document.querySelectorAll(".pagination span");

const currentNumber =
    document.querySelector(".current-number");

const visualNumber =
    document.querySelector(".visual-number");

const cursorGlow =
    document.querySelector(".cursor-glow");

const productVisual =
    document.querySelector(".product-visual");

const colors =
    document.querySelectorAll(".color");

const root =
    document.documentElement;


/* ========================================
   PRODUCT COLORS
======================================== */

const productColors = [
    "#3674be",
    "#d26181",
    "#ceb13d",
    "#c6414c",
    "#171f2b",
    "#50aa61"
];


/* ========================================
   STATE
======================================== */

let current = 0;

let locked = false;

let unlockTimer = null;

let touchStartY = 0;


/* ========================================
   COLOR RGB
======================================== */

function hexToRgb(hex) {

    const value =
        hex.replace("#", "");

    const number =
        parseInt(value, 16);

    return {
        r: (number >> 16) & 255,
        g: (number >> 8) & 255,
        b: number & 255
    };

}


/* ========================================
   THEME
======================================== */

function updateTheme(index) {

    const color =
        productColors[index];

    const rgb =
        hexToRgb(color);

    root.style.setProperty(
        "--accent",
        color
    );

    root.style.setProperty(
        "--accent-rgb",
        `${rgb.r},${rgb.g},${rgb.b}`
    );

}


/* ========================================
   SLIDE
======================================== */

function goToSlide(index, direction = 1) {

    if (locked) return;

    locked = true;


    if (index >= imageItems.length) {
        index = 0;
    }

    if (index < 0) {
        index =
            imageItems.length - 1;
    }


    const oldIndex =
        current;


    current =
        index;


    /* ====================================
       CHANGE STATE
    ==================================== */

    page.classList.add(
        "is-changing"
    );


    /* ====================================
       REMOVE OLD
    ==================================== */

    imageItems[oldIndex]
        .classList
        .remove("active");

    infoItems[oldIndex]
        .classList
        .remove("active");


    pagination[oldIndex]
        .classList
        .remove("active");


    /* ====================================
       NEW
    ==================================== */

    imageItems[current]
        .classList
        .add("active");

    infoItems[current]
        .classList
        .add("active");

    pagination[current]
        .classList
        .add("active");


    /* ====================================
       COUNTER
    ==================================== */

    const number =
        String(current + 1)
            .padStart(2, "0");

    currentNumber.textContent =
        number;

    visualNumber.textContent =
        number;


    /* ====================================
       THEME
    ==================================== */

    updateTheme(current);


    /* ====================================
       COLOR DOT
    ==================================== */

    updateColorSelection(current);


    /* ====================================
       UNLOCK
    ==================================== */

    clearTimeout(
        unlockTimer
    );

    unlockTimer =
        setTimeout(() => {

            page.classList.remove(
                "is-changing"
            );

            locked = false;

        }, 850);

}


/* ========================================
   NEXT / PREVIOUS
======================================== */

function next() {

    goToSlide(
        current + 1,
        1
    );

}


function previous() {

    goToSlide(
        current - 1,
        -1
    );

}


/* ========================================
   MOUSE WHEEL
======================================== */

window.addEventListener(
    "wheel",
    event => {

        /*
         * Desktop:
         * wheel controls product.
         */

        if (
            window.innerWidth <= 1000
        ) {
            return;
        }


        event.preventDefault();


        if (locked) return;


        /*
         * Ignore tiny trackpad movement.
         */

        if (
            Math.abs(event.deltaY) < 12
        ) {
            return;
        }


        if (event.deltaY > 0) {
            next();
        } else {
            previous();
        }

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
    event => {

        if (
            event.key ===
            "ArrowDown"
        ) {

            next();

        }

        if (
            event.key ===
            "ArrowUp"
        ) {

            previous();

        }

        if (
            event.key ===
            "ArrowRight"
        ) {

            next();

        }

        if (
            event.key ===
            "ArrowLeft"
        ) {

            previous();

        }

    }
);


/* ========================================
   TOUCH SWIPE
======================================== */

window.addEventListener(
    "touchstart",
    event => {

        touchStartY =
            event.touches[0].clientY;

    },
    {
        passive: true
    }
);


window.addEventListener(
    "touchend",
    event => {

        const endY =
            event.changedTouches[0].clientY;

        const distance =
            touchStartY - endY;


        if (
            Math.abs(distance) < 50
        ) {
            return;
        }


        if (distance > 0) {
            next();
        } else {
            previous();
        }

    },
    {
        passive: true
    }
);


/* ========================================
   MOUSE PARALLAX
======================================== */

let mouseX = 0;
let mouseY = 0;

let currentX = 0;
let currentY = 0;


window.addEventListener(
    "mousemove",
    event => {

        mouseX =
            (
                event.clientX /
                window.innerWidth
                - .5
            );

        mouseY =
            (
                event.clientY /
                window.innerHeight
                - .5
            );


        /* Cursor glow */

        cursorGlow.style.left =
            `${event.clientX}px`;

        cursorGlow.style.top =
            `${event.clientY}px`;

    }
);


function animateParallax() {

    currentX +=
        (
            mouseX -
            currentX
        ) * .045;

    currentY +=
        (
            mouseY -
            currentY
        ) * .045;


    /*
     * Product visual tilt
     */

    productVisual.style.transform =
        `
        rotateY(${currentX * 5}deg)
        rotateX(${currentY * -4}deg)
        `;


    /*
     * Image depth
     */

    const activeImage =
        document.querySelector(
            ".image-item.active img"
        );


    if (activeImage) {

        activeImage.style.transform =
            `
            translate(
                ${currentX * 10}px,
                ${currentY * 8}px
            )
            translateZ(30px)
            scale(1.04)
            `;

    }


    requestAnimationFrame(
        animateParallax
    );

}

animateParallax();


/* ========================================
   COLOR SELECTION
======================================== */

function updateColorSelection(index) {

    const activeInfo =
        infoItems[index];

    if (!activeInfo) return;


    const dots =
        activeInfo.querySelectorAll(
            ".color"
        );


    dots.forEach(
        (dot, i) => {

            dot.classList.toggle(
                "active",
                i === index
            );

        }
    );

}


/* ========================================
   COLOR HOVER / CLICK
======================================== */

colors.forEach(
    button => {

        button.addEventListener(
            "click",
            event => {

                event.preventDefault();


                const color =
                    button.dataset.color;


                if (!color) return;


                const rgb =
                    hexToRgb(color);


                root.style.setProperty(
                    "--accent",
                    color
                );


                root.style.setProperty(
                    "--accent-rgb",
                    `${rgb.r},${rgb.g},${rgb.b}`
                );

            }
        );

    }
);


/* ========================================
   BUY BUTTON
======================================== */

document
    .querySelectorAll(".buy-button")
    .forEach(button => {

        button.addEventListener(
            "click",
            event => {

                event.preventDefault();

                button.classList.add(
                    "clicked"
                );


                setTimeout(() => {

                    button.classList.remove(
                        "clicked"
                    );

                }, 700);

            }
        );

    });


/* ========================================
   INITIAL
======================================== */

updateTheme(0);

updateColorSelection(0);