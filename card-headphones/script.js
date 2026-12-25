/* HALO — animated product cards.
   gsap and VanillaTilt are loaded as globals from ./vendor (see index.html). */

const cards = Array.from(document.querySelectorAll(".card"));
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- theme toggle ---------- */
const modeSwitch = document.querySelector(".mode-switch");
modeSwitch.addEventListener("click", () => {
  document.documentElement.classList.toggle("light");
  modeSwitch.classList.toggle("active");
});

/* ---------- motion (skipped under reduced-motion) ---------- */
if (!reduce) {
  /* staggered 3D entrance, then hand the cards to vanilla-tilt */
  gsap.set(cards, { transformPerspective: 1200 });
  gsap.from(cards, {
    opacity: 0,
    y: 64,
    rotateX: -16,
    scale: 0.92,
    duration: 0.95,
    stagger: 0.14,
    ease: "power3.out",
    onComplete() {
      gsap.set(cards, { clearProps: "transform,opacity" });
      VanillaTilt.init(cards, {
        max: 11,
        speed: 400,
        scale: 1.03,
        glare: true,
        "max-glare": 0.2,
        gyroscope: false,
        easing: "cubic-bezier(.03,.98,.52,.99)",
      });
    },
  });

  /* magnetic Buy — moves the inner label so it never fights the
     card's 3D transform or the button's own translateZ. */
  cards.forEach((card) => {
    const buy = card.querySelector(".buy");
    const label = card.querySelector(".buy__label");
    if (!buy || !label) return;
    const moveX = gsap.quickTo(label, "x", { duration: 0.4, ease: "power3" });
    const moveY = gsap.quickTo(label, "y", { duration: 0.4, ease: "power3" });
    buy.addEventListener("pointermove", (e) => {
      const r = buy.getBoundingClientRect();
      moveX((e.clientX - (r.left + r.width / 2)) * 0.35);
      moveY((e.clientY - (r.top + r.height / 2)) * 0.45);
    });
    buy.addEventListener("pointerleave", () => { moveX(0); moveY(0); });
    buy.addEventListener("click", (e) => e.preventDefault());
  });
}
