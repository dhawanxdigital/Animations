/* =========================================================
   PREMIUM 3D CAROUSEL — UPDATED JS
   ========================================================= */

(() => {
  "use strict";

  /* =======================================================
     ELEMENTS
     ======================================================= */

  const items = [...document.querySelectorAll(".carousel-item")];
  const cursors = [...document.querySelectorAll(".cursor")];

  const currentEl = document.querySelector("#current");
  const progressEl = document.querySelector(".progress span");
  const carousel = document.querySelector(".carousel");

  const total = items.length;


  /* =======================================================
     SAFETY
     ======================================================= */

  if (!items.length) return;


  /* =======================================================
     CONFIG
     ======================================================= */

  const CONFIG = {
    wheelSpeed: 0.018,
    dragSpeed: -0.075,

    animationDuration: 850,

    cursorEase: 0.18,

    keyboardStep: 1,

    wheelSnapDelay: 80
  };


  /* =======================================================
     STATE
     ======================================================= */

  let progress = 50;

  let active = 0;

  let isDown = false;

  let startX = 0;

  let lastX = 0;

  let raf = 0;

  let cursorX = 0;
  let cursorY = 0;

  let cursorTargetX = 0;
  let cursorTargetY = 0;

  let wheelTimer = null;


  /* =======================================================
     HELPERS
     ======================================================= */

  const clamp = (value, min, max) => {
    return Math.max(min, Math.min(max, value));
  };


  const getStep = () => {
    if (total <= 1) return 100;

    return 100 / (total - 1);
  };


  const getProgressForIndex = (index) => {
    if (total <= 1) return 0;

    return (index / (total - 1)) * 100;
  };


  const getZIndex = (index) => {
    return total - Math.abs(index - active);
  };


  /* =======================================================
     CURSOR
     ======================================================= */

  function updateCursor() {

    if (!cursors.length) return;

    cursorX +=
      (cursorTargetX - cursorX) *
      CONFIG.cursorEase;

    cursorY +=
      (cursorTargetY - cursorY) *
      CONFIG.cursorEase;

    cursors.forEach((cursor, index) => {

      const delay =
        index === 0 ? 1 : 0.35;

      const x =
        cursorX * delay +
        cursorX * (1 - delay);

      const y =
        cursorY * delay +
        cursorY * (1 - delay);

      cursor.style.transform =
        `translate3d(${x}px, ${y}px, 0)`;

    });

    requestAnimationFrame(updateCursor);
  }


  /* =======================================================
     RENDER
     ======================================================= */

  function render() {

    cancelAnimationFrame(raf);

    raf = requestAnimationFrame(() => {

      progress =
        clamp(
          progress,
          0,
          100
        );


      /*
        Determine active card.
      */

      active =
        Math.round(
          (progress / 100) *
          (total - 1)
        );


      /*
        Update cards.
      */

      items.forEach((item, index) => {

        const distance =
          index - active;

        const zIndex =
          getZIndex(index);


        item.style.setProperty(
          "--zIndex",
          zIndex
        );


        item.style.setProperty(
          "--active",
          distance / total
        );


        item.setAttribute(
          "aria-current",
          index === active
            ? "true"
            : "false"
        );


        /*
          Accessibility.
        */

        item.setAttribute(
          "aria-label",
          `Slide ${index + 1} of ${total}`
        );

      });


      /*
        Current counter.
      */

      if (currentEl) {

        currentEl.textContent =
          String(active + 1).padStart(2, "0");

      }


      /*
        Progress bar.
      */

      if (progressEl) {

        const percentage =
          ((active + 1) / total) * 100;

        progressEl.style.width =
          `${percentage}%`;

      }


      /*
        Update body state.
      */

      document.body.dataset.slide =
        String(active + 1);

    });

  }


  /* =======================================================
     GO TO SLIDE
     ======================================================= */

  function goTo(index) {

    index =
      clamp(
        index,
        0,
        total - 1
      );

    progress =
      getProgressForIndex(index);

    render();

  }


  /* =======================================================
     NEXT / PREVIOUS
     ======================================================= */

  function next() {

    goTo(active + CONFIG.keyboardStep);

  }


  function previous() {

    goTo(active - CONFIG.keyboardStep);

  }


  /* =======================================================
     CARD CLICK
     ======================================================= */

  items.forEach((item, index) => {

    item.addEventListener(
      "click",
      (event) => {

        /*
          Don't immediately trigger
          after a drag.
        */

        if (
          item.dataset.dragged === "true"
        ) {

          item.dataset.dragged =
            "false";

          return;

        }


        if (index === active) {
          return;
        }


        goTo(index);

      }
    );

  });


  /* =======================================================
     WHEEL
     ======================================================= */

  function handleWheel(event) {

    /*
      Prevent page scrolling
      while interacting with carousel.
    */

    if (
      carousel &&
      !carousel.contains(event.target)
    ) {
      return;
    }


    event.preventDefault();


    /*
      Normalize different wheel devices.
    */

    const delta =
      Math.abs(event.deltaY) >
      Math.abs(event.deltaX)
        ? event.deltaY
        : event.deltaX;


    progress +=
      delta *
      CONFIG.wheelSpeed;


    render();


    /*
      Small debounce marker.
    */

    clearTimeout(wheelTimer);

    wheelTimer =
      setTimeout(() => {

        const nearest =
          Math.round(
            progress / getStep()
          );

        goTo(nearest);

      }, CONFIG.wheelSnapDelay);

  }


  /* =======================================================
     POINTER POSITION
     ======================================================= */

  function getPointX(event) {

    if (
      event.touches &&
      event.touches.length
    ) {

      return event.touches[0].clientX;

    }


    if (
      event.changedTouches &&
      event.changedTouches.length
    ) {

      return event.changedTouches[0].clientX;

    }


    return event.clientX;

  }


  /* =======================================================
     POINTER DOWN
     ======================================================= */

  function handlePointerDown(event) {

    /*
      Ignore secondary mouse buttons.
    */

    if (
      event.pointerType === "mouse" &&
      event.button !== 0
    ) {

      return;

    }


    isDown = true;


    startX =
      getPointX(event);

    lastX =
      startX;


    document.body.classList.add(
      "dragging"
    );


    carousel?.classList.add(
      "is-dragging"
    );


    items.forEach((item) => {

      item.dataset.dragged =
        "false";

    });

  }


  /* =======================================================
     POINTER MOVE
     ======================================================= */

  function handlePointerMove(event) {

    /*
      Cursor.
    */

    if (
      event.clientX !== undefined &&
      event.clientY !== undefined
    ) {

      cursorTargetX =
        event.clientX;

      cursorTargetY =
        event.clientY;

    }


    /*
      No drag.
    */

    if (!isDown) {
      return;
    }


    const x =
      getPointX(event);


    const delta =
      x - lastX;


    /*
      Ignore tiny movement.
    */

    if (
      Math.abs(x - startX) > 5
    ) {

      items.forEach((item) => {

        item.dataset.dragged =
          "true";

      });

    }


    lastX =
      x;


    /*
      Touch needs preventDefault.
    */

    if (
      event.cancelable &&
      event.pointerType !== "mouse"
    ) {

      event.preventDefault();

    }


    progress +=
      delta *
      CONFIG.dragSpeed;


    render();

  }


  /* =======================================================
     POINTER UP
     ======================================================= */

  function handlePointerUp() {

    if (!isDown) {
      return;
    }


    isDown = false;


    document.body.classList.remove(
      "dragging"
    );


    carousel?.classList.remove(
      "is-dragging"
    );


    /*
      Snap to nearest card.
    */

    const nearest =
      Math.round(
        progress / getStep()
      );


    goTo(nearest);

  }


  /* =======================================================
     KEYBOARD
     ======================================================= */

  function handleKeyboard(event) {

    /*
      Don't hijack keyboard while
      typing in an input.
    */

    const target =
      event.target;

    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    ) {

      return;

    }


    switch (event.key) {

      case "ArrowRight":
      case "ArrowDown":

        event.preventDefault();

        next();

        break;


      case "ArrowLeft":
      case "ArrowUp":

        event.preventDefault();

        previous();

        break;


      case "Home":

        event.preventDefault();

        goTo(0);

        break;


      case "End":

        event.preventDefault();

        goTo(total - 1);

        break;

    }

  }


  /* =======================================================
     POINTER EVENTS
     ======================================================= */

  document.addEventListener(
    "pointerdown",
    handlePointerDown,
    {
      passive: true
    }
  );


  document.addEventListener(
    "pointermove",
    handlePointerMove,
    {
      passive: false
    }
  );


  document.addEventListener(
    "pointerup",
    handlePointerUp,
    {
      passive: true
    }
  );


  document.addEventListener(
    "pointercancel",
    handlePointerUp,
    {
      passive: true
    }
  );


  document.addEventListener(
    "pointerleave",
    handlePointerUp,
    {
      passive: true
    }
  );


  /* =======================================================
     WHEEL
     ======================================================= */

  document.addEventListener(
    "wheel",
    handleWheel,
    {
      passive: false
    }
  );


  /* =======================================================
     KEYBOARD
     ======================================================= */

  document.addEventListener(
    "keydown",
    handleKeyboard
  );


  /* =======================================================
     RESIZE
     ======================================================= */

  let resizeTimer = null;


  window.addEventListener(
    "resize",
    () => {

      clearTimeout(
        resizeTimer
      );


      resizeTimer =
        setTimeout(() => {

          render();

        }, 100);

    },
    {
      passive: true
    }
  );


  /* =======================================================
     VISIBILITY
     ======================================================= */

  document.addEventListener(
    "visibilitychange",
    () => {

      if (
        document.hidden
      ) {

        isDown = false;

        document.body.classList.remove(
          "dragging"
        );

        carousel?.classList.remove(
          "is-dragging"
        );

      }

    }
  );


  /* =======================================================
     INITIALIZE
     ======================================================= */

  render();


  /*
    Start smooth custom cursor.
  */

  if (cursors.length) {

    updateCursor();

  }

})();