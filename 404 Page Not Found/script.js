/* =========================================================
   404 PAGE INTERACTIONS
   ========================================================= */

(() => {
  "use strict";

  const backButton = document.getElementById("backButton");
  const clock = document.getElementById("clock");


  /* =======================================================
     GO BACK
     ======================================================= */

  function goBack() {
    if (window.history.length > 1) {
      window.history.back();
    } else {
      window.location.href = "/";
    }
  }

  backButton?.addEventListener("click", goBack);


  /* =======================================================
     LIVE CLOCK
     ======================================================= */

  function updateClock() {
    if (!clock) return;

    const now = new Date();

    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    clock.textContent =
      `${hours}:${minutes}:${seconds}`;
  }

  updateClock();

  setInterval(updateClock, 1000);


  /* =======================================================
     BUTTON RIPPLE
     ======================================================= */

  const homeButton = document.querySelector(".link_404");

  homeButton?.addEventListener("click", (event) => {

    if (
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const rect =
      homeButton.getBoundingClientRect();

    const ripple =
      document.createElement("span");

    ripple.style.position = "absolute";
    ripple.style.left =
      `${event.clientX - rect.left}px`;

    ripple.style.top =
      `${event.clientY - rect.top}px`;

    ripple.style.width = "8px";
    ripple.style.height = "8px";

    ripple.style.borderRadius = "50%";

    ripple.style.background =
      "rgba(255,255,255,.30)";

    ripple.style.transform =
      "translate(-50%, -50%) scale(0)";

    ripple.style.pointerEvents = "none";

    ripple.style.transition =
      "transform .55s ease, opacity .55s ease";

    homeButton.appendChild(ripple);

    requestAnimationFrame(() => {

      ripple.style.transform =
        "translate(-50%, -50%) scale(30)";

      ripple.style.opacity = "0";

    });

    setTimeout(() => {
      ripple.remove();
    }, 600);

  });


  /* =======================================================
     KEYBOARD SUPPORT
     ======================================================= */

  document.addEventListener("keydown", (event) => {

    if (event.key === "Escape") {
      goBack();
    }

  });


  /* =======================================================
     CONSOLE MESSAGE
     ======================================================= */

  console.log(
    "%c404%c — Page not found 👀",
    "font-size:22px;font-weight:700;",
    "font-size:13px;"
  );

})();