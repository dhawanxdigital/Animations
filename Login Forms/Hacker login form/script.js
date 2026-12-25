"use strict";


/* =========================================================
   ELEMENTS
========================================================= */

const form =
    document.querySelector("#loginForm");

const password =
    document.querySelector("#password");

const togglePassword =
    document.querySelector("#togglePassword");

const loginButton =
    document.querySelector("#loginBtn");

const buttonText =
    loginButton.querySelector(".buttonText");

const signinCard =
    document.querySelector(".signin");

const scene =
    document.querySelector(".scene");


/* =========================================================
   PASSWORD TOGGLE
========================================================= */

togglePassword.addEventListener(
    "click",
    () => {

        const visible =
            password.type === "text";

        password.type =
            visible
                ? "password"
                : "text";

        togglePassword.innerHTML =
            visible
                ? '<i class="ri-eye-line"></i>'
                : '<i class="ri-eye-off-line"></i>';

        togglePassword.setAttribute(
            "aria-label",
            visible
                ? "Show password"
                : "Hide password"
        );

        password.focus();
    }
);


/* =========================================================
   LOGIN SUCCESS
========================================================= */

function loginSuccess() {

    loginButton.classList.remove("loading");

    loginButton.classList.add("success");

    signinCard.classList.add("success");

    /*
     * Small delay so the button success
     * animation gets a moment to play.
     */

    setTimeout(() => {

        signinCard.classList.add(
            "show-success"
        );

        document
            .querySelector(".success-screen")
            .setAttribute(
                "aria-hidden",
                "false"
            );

    }, 450);


    /*
     * Background grid reaction
     */

    document
        .querySelectorAll(
            ".background-grid span"
        )
        .forEach(
            (cell, index) => {

                setTimeout(() => {

                    cell.style.background =
                        "rgba(0,255,102,.30)";

                    cell.style.boxShadow =
                        "0 0 28px rgba(0,255,102,.28)";


                    setTimeout(() => {

                        cell.style.background = "";

                        cell.style.boxShadow = "";

                    }, 450);

                }, index * 12);

            }
        );

}

/* =========================================================
   LOGIN
========================================================= */

form.addEventListener(
    "submit",
    (event) => {

        event.preventDefault();

        if (!form.checkValidity()) {

            form.reportValidity();

            return;
        }

        loginButton.disabled = true;

        loginButton.classList.add(
            "loading"
        );


        /*
         * Demo authentication delay
         */

        setTimeout(() => {

            loginSuccess();

        }, 900);

    }
);

/* =========================================================
   INPUT VALUE STATE
========================================================= */

document
    .querySelectorAll(
        ".inputWrap input"
    )
    .forEach(
        (input) => {

            const wrapper =
                input.closest(
                    ".inputWrap"
                );


            const update =
                () => {

                    wrapper.classList.toggle(
                        "has-value",
                        input.value.length > 0
                    );

                };


            input.addEventListener(
                "input",
                update
            );


            update();

        }
    );


/* =========================================================
   CARD PARALLAX
========================================================= */

const motion =
    window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    );


if (!motion.matches) {

    scene.addEventListener(
        "pointermove",
        (event) => {

            /*
             * Don't rotate while login
             * success animation is running.
             */

            if (
                loginButton.classList.contains(
                    "loading"
                ) ||
                loginButton.classList.contains(
                    "success"
                )
            ) {
                return;
            }


            const rect =
                scene.getBoundingClientRect();


            const x =
                (
                    event.clientX -
                    rect.left
                ) / rect.width;


            const y =
                (
                    event.clientY -
                    rect.top
                ) / rect.height;


            const rotateX =
                (0.5 - y) * 2.2;


            const rotateY =
                (x - 0.5) * 2.2;


            signinCard.style.transform =
                `
                perspective(1000px)
                rotateX(${rotateX}deg)
                rotateY(${rotateY}deg)
                translateY(0)
                `;
        }
    );


    scene.addEventListener(
        "pointerleave",
        () => {

            signinCard.style.transform =
                `
                perspective(1000px)
                rotateX(0deg)
                rotateY(0deg)
                translateY(0)
                `;
        }
    );

}


/* =========================================================
   ESCAPE PASSWORD
========================================================= */

document.addEventListener(
    "keydown",
    (event) => {

        if (
            event.key === "Escape" &&
            document.activeElement === password
        ) {

            password.type =
                "password";

            togglePassword.innerHTML =
                '<i class="ri-eye-line"></i>';

            togglePassword.setAttribute(
                "aria-label",
                "Show password"
            );
        }

    }
);


/* =========================================================
   FORGOT BUTTON
========================================================= */

const forgot =
    document.querySelector(".forgot");

forgot.addEventListener(
    "click",
    () => {

        password.value = "";

        password.focus();

    }
);


/* =========================================================
   SOCIAL BUTTON MICRO INTERACTION
========================================================= */

document
    .querySelectorAll(".socials button")
    .forEach(
        (button) => {

            button.addEventListener(
                "click",
                () => {

                    button.animate(
                        [
                            {
                                transform:
                                    "scale(.96)"
                            },
                            {
                                transform:
                                    "scale(1)"
                            }
                        ],
                        {
                            duration: 220,
                            easing:
                                "cubic-bezier(.16,1,.3,1)"
                        }
                    );

                }
            );

        }
    );
    /* =========================================================
   MOUSE GRID INTERACTION
========================================================= */

const grid = document.querySelector(".background-grid");
const gridCells = document.querySelectorAll(".background-grid span");

if (grid && gridCells.length) {

    let mouseX = -1000;
    let mouseY = -1000;

    let targetX = -1000;
    let targetY = -1000;

    let raf = null;

    /* -----------------------------------------
       Mouse position
    ----------------------------------------- */

    scene.addEventListener("pointermove", (event) => {

        const rect = grid.getBoundingClientRect();

        targetX = event.clientX - rect.left;
        targetY = event.clientY - rect.top;

        if (!raf) {
            raf = requestAnimationFrame(updateGridEffect);
        }

    });


    /* -----------------------------------------
       Smooth cursor movement
    ----------------------------------------- */

    function updateGridEffect() {

        mouseX += (targetX - mouseX) * 0.16;
        mouseY += (targetY - mouseY) * 0.16;

        gridCells.forEach((cell) => {

            const rect = cell.getBoundingClientRect();

            const centerX =
                rect.left -
                grid.getBoundingClientRect().left +
                rect.width / 2;

            const centerY =
                rect.top -
                grid.getBoundingClientRect().top +
                rect.height / 2;

            const distance = Math.hypot(
                mouseX - centerX,
                mouseY - centerY
            );

            const radius = 190;

            if (distance < radius) {

                const strength =
                    1 - distance / radius;

                cell.style.setProperty(
                    "--mouse-strength",
                    strength
                );

                cell.style.background = `
                    rgba(
                        0,
                        ${18 + strength * 35},
                        ${12 + strength * 22},
                        1
                    )
                `;

                cell.style.boxShadow = `
                    inset 0 0 ${strength * 28}px
                    rgba(0,255,102,${strength * .18}),

                    0 0 ${strength * 20}px
                    rgba(0,255,102,${strength * .12})
                `;

            } else {

                cell.style.background = "";
                cell.style.boxShadow = "";

            }

        });

        raf = null;

    }


    /* -----------------------------------------
       Cursor leave
    ----------------------------------------- */

    scene.addEventListener("pointerleave", () => {

        targetX = -1000;
        targetY = -1000;

        gridCells.forEach((cell) => {
            cell.style.background = "";
            cell.style.boxShadow = "";
        });

    });

}