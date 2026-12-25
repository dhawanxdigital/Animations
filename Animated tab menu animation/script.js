(() => {
    "use strict";

    const menu = document.querySelector("#menu");
    const button = document.querySelector(".menu-button");
    const links = document.querySelectorAll(".menu-item a");

    if (!menu || !button) return;


    /* =====================================================
       ACCESSIBILITY
    ===================================================== */

    function updateAria() {
        const isOpen = menu.checked;

        button.setAttribute(
            "aria-label",
            isOpen
                ? "Close navigation"
                : "Open navigation"
        );

        button.setAttribute(
            "aria-expanded",
            String(isOpen)
        );
    }


    /* =====================================================
       MENU TOGGLE
    ===================================================== */

    menu.addEventListener("change", updateAria);


    /* =====================================================
       CLOSE AFTER CLICK
    ===================================================== */

    links.forEach((link) => {

        link.addEventListener("click", () => {
            menu.checked = false;
            updateAria();
        });

    });


    /* =====================================================
       ESC TO CLOSE
    ===================================================== */

    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            menu.checked
        ) {
            menu.checked = false;
            updateAria();

            button.focus();
        }

    });


    /* =====================================================
       CLICK OUTSIDE
    ===================================================== */

    document.addEventListener("pointerdown", (event) => {

        if (!menu.checked) return;

        if (
            !event.target.closest(".nav")
        ) {
            menu.checked = false;
            updateAria();
        }

    });


    /* =====================================================
       INITIAL STATE
    ===================================================== */

    updateAria();

})();