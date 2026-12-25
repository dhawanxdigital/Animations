/* =========================================================
   SOPHIA & DANIEL — WEDDING INVITATION
   Main JavaScript
   Works with the image-based envelope HTML and current CSS.
========================================================= */

"use strict";


/* =========================================================
   01. ELEMENT REFERENCES
========================================================= */

const envelope = document.getElementById("weddingEnvelope");
const openInvitationBtn = document.getElementById("openInvitationBtn");
const introSection = document.getElementById("intro");
const weddingInvitation = document.getElementById("weddingInvitation");

const weddingMusic = document.getElementById("weddingMusic");
const musicPlayer = document.getElementById("musicPlayer");
const musicToggle = document.getElementById("musicToggle");

const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
).matches;


/* =========================================================
   02. ENVELOPE OPENING + INVITATION REVEAL
========================================================= */

let invitationOpened = false;

if (openInvitationBtn && envelope) {
    openInvitationBtn.addEventListener("click", openInvitation);
}

function openInvitation() {
    // Prevent double taps / repeated opening.
    if (invitationOpened) return;

    invitationOpened = true;

    openInvitationBtn?.setAttribute("aria-expanded", "true");
    openInvitationBtn?.setAttribute("aria-label", "Invitation opened");
    openInvitationBtn?.setAttribute("disabled", "true");
    document.getElementById("invitationCard")?.setAttribute("aria-hidden", "false");

    // Trigger the CSS 3D envelope and invitation-card animation.
    envelope.classList.add("is-open");

    // Audio playback is initiated directly from the user's tap.
    playWeddingMusic();

    // Match the CSS envelope/card transition before changing screens.
    const revealDelay = prefersReducedMotion ? 100 : 1750;

    window.setTimeout(() => {
        if (introSection) {
            introSection.hidden = true;
        }

        if (weddingInvitation) {
            weddingInvitation.hidden = false;
        }

        if (musicPlayer) {
            musicPlayer.hidden = false;
        }

        // Start the page at the top of the revealed invitation.
        window.scrollTo({
            top: 0,
            behavior: prefersReducedMotion ? "auto" : "smooth"
        });

        // Refresh reveal observers after the invitation becomes visible.
        observeInvitationSections();
    }, revealDelay);
}


/* =========================================================
   03. BACKGROUND WEDDING MUSIC
========================================================= */

async function playWeddingMusic() {
    if (!weddingMusic) return;

    try {
        await weddingMusic.play();
        updateMusicButton(true);
    } catch (error) {
        // Browsers may block playback or the audio file may be missing.
        console.warn("Wedding music could not start:", error.message);
        updateMusicButton(false);
    }
}

function updateMusicButton(isPlaying) {
    if (!musicToggle) return;

    musicToggle.innerHTML = isPlaying
        ? '<span class="music-icon">♫</span>'
        : '<span class="music-icon">▶</span>';

    musicToggle.setAttribute(
        "aria-label",
        isPlaying ? "Pause wedding music" : "Play wedding music"
    );

    musicToggle.setAttribute("aria-pressed", String(isPlaying));
}

async function toggleMusic() {
    if (!weddingMusic) return;

    if (weddingMusic.paused) {
        try {
            await weddingMusic.play();
            updateMusicButton(true);
        } catch (error) {
            console.warn("Music playback failed:", error.message);
            updateMusicButton(false);
        }
    } else {
        weddingMusic.pause();
        updateMusicButton(false);
    }
}

if (musicToggle && weddingMusic) {
    musicToggle.addEventListener("click", toggleMusic);

    weddingMusic.addEventListener("play", () => {
        updateMusicButton(true);
    });

    weddingMusic.addEventListener("pause", () => {
        updateMusicButton(false);
    });

    weddingMusic.addEventListener("ended", () => {
        updateMusicButton(false);
    });

    weddingMusic.addEventListener("error", () => {
        updateMusicButton(false);
        console.warn(
            "Could not load assets/music/wedding-song.mp3. Check the file path."
        );
    });

    updateMusicButton(!weddingMusic.paused);
}


/* =========================================================
   04. WEDDING COUNTDOWN
========================================================= */

// Change this date/time when the wedding schedule changes.
// The time is interpreted in the visitor's local browser timezone.
const weddingDate = new Date("2026-12-12T19:00:00").getTime();

const daysElement = document.getElementById("days");
const hoursElement = document.getElementById("hours");
const minutesElement = document.getElementById("minutes");
const secondsElement = document.getElementById("seconds");

let countdownInterval = null;

function setCountdownValues(days, hours, minutes, seconds) {
    if (daysElement) daysElement.textContent = String(days).padStart(2, "0");
    if (hoursElement) hoursElement.textContent = String(hours).padStart(2, "0");
    if (minutesElement) minutesElement.textContent = String(minutes).padStart(2, "0");
    if (secondsElement) secondsElement.textContent = String(seconds).padStart(2, "0");
}

function updateCountdown() {
    const remainingTime = weddingDate - Date.now();

    if (!Number.isFinite(weddingDate) || remainingTime <= 0) {
        setCountdownValues(0, 0, 0, 0);

        if (countdownInterval !== null) {
            window.clearInterval(countdownInterval);
            countdownInterval = null;
        }

        return;
    }

    const totalSeconds = Math.floor(remainingTime / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    setCountdownValues(days, hours, minutes, seconds);
}

// Run once immediately, then update every second.
updateCountdown();

if (
    daysElement ||
    hoursElement ||
    minutesElement ||
    secondsElement
) {
    countdownInterval = window.setInterval(updateCountdown, 1000);
}


/* =========================================================
   05. SCROLL REVEAL ANIMATIONS
========================================================= */

const revealSelector = [
    ".welcome-section",
    ".couple-section",
    ".countdown-section",
    ".events-section",
    ".gallery-section",
    ".venue-section",
    ".rsvp-section",
    ".wedding-footer"
].join(", ");

let revealObserver = null;

function observeInvitationSections() {
    const revealElements = document.querySelectorAll(revealSelector);

    if (
        prefersReducedMotion ||
        !("IntersectionObserver" in window)
    ) {
        revealElements.forEach((element) => {
            element.classList.add("is-visible");
        });
        return;
    }

    if (!revealObserver) {
        revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    entry.target.animate(
                        [
                            {
                                opacity: 0,
                                transform: "translateY(28px)"
                            },
                            {
                                opacity: 1,
                                transform: "translateY(0)"
                            }
                        ],
                        {
                            duration: 750,
                            easing: "cubic-bezier(.2,.7,.25,1)",
                            fill: "both"
                        }
                    );

                    observer.unobserve(entry.target);
                });
            },
            {
                threshold: 0.12,
                rootMargin: "0px 0px -35px 0px"
            }
        );
    }

    revealElements.forEach((element) => {
        revealObserver.observe(element);
    });
}

// The main invitation starts hidden; observer is attached after reveal.
if (weddingInvitation && !weddingInvitation.hidden) {
    observeInvitationSections();
}


/* =========================================================
   06. PHOTO GALLERY LIGHTBOX
========================================================= */

const galleryItems = document.querySelectorAll(".gallery-item img");
const galleryLightbox = document.getElementById("galleryLightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxClose = document.getElementById("lightboxClose");

let previousFocusedElement = null;

function openLightbox(image) {
    if (!galleryLightbox || !lightboxImage) return;

    previousFocusedElement = image;

    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt || "Wedding gallery photograph";

    galleryLightbox.hidden = false;
    document.body.style.overflow = "hidden";

    lightboxClose?.focus();
}

function closeLightbox() {
    if (!galleryLightbox || galleryLightbox.hidden) return;

    galleryLightbox.hidden = true;
    document.body.style.overflow = "";

    if (lightboxImage) {
        lightboxImage.removeAttribute("src");
        lightboxImage.alt = "";
    }

    previousFocusedElement?.focus();
    previousFocusedElement = null;
}

galleryItems.forEach((image) => {
    image.addEventListener("click", () => openLightbox(image));

    // Make gallery images keyboard accessible without changing their markup.
    image.setAttribute("tabindex", "0");
    image.setAttribute("role", "button");
    image.setAttribute(
        "aria-label",
        `Open photograph: ${image.alt || "Wedding memory"}`
    );

    image.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openLightbox(image);
        }
    });
});

lightboxClose?.addEventListener("click", closeLightbox);

galleryLightbox?.addEventListener("click", (event) => {
    if (event.target === galleryLightbox) {
        closeLightbox();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && galleryLightbox && !galleryLightbox.hidden) {
        closeLightbox();
    }
});


/* =========================================================
   07. RSVP FORM VALIDATION + LOCAL CONFIRMATION
========================================================= */

const rsvpForm = document.getElementById("rsvpForm");
const rsvpConfirmation = document.getElementById("rsvpConfirmation");

if (rsvpForm) {
    rsvpForm.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!rsvpForm.reportValidity()) {
            return;
        }

        const formData = new FormData(rsvpForm);

        const guestName = String(formData.get("guestName") || "").trim();
        const guestEmail = String(formData.get("guestEmail") || "").trim();
        const guestCount = String(formData.get("guestCount") || "");
        const attendance = String(formData.get("attendance") || "");
        const guestMessage = String(formData.get("guestMessage") || "").trim();

        if (!guestName || !guestCount || !["yes", "no"].includes(attendance)) {
            if (rsvpConfirmation) {
                rsvpConfirmation.textContent =
                    "Please complete the required fields before submitting.";
            }
            return;
        }

        // Prepared data for the future Firebase integration.
        // This version intentionally does not store or log guest personal data.
        const guestResponse = {
            name: guestName,
            email: guestEmail,
            guests: guestCount,
            attendance,
            message: guestMessage,
            submittedAt: new Date().toISOString()
        };

        const responseMessage = attendance === "yes"
            ? `Thank you, ${guestName}! We're so excited to celebrate with you. ❤️`
            : `Thank you for letting us know, ${guestName}. Sending you lots of love. ❤️`;

        if (rsvpConfirmation) {
            rsvpConfirmation.textContent = responseMessage;
        }

        // Keep the object ready for a future Firebase submit handler.
        // No personal information is written to the browser console.
        void guestResponse;

        rsvpForm.reset();

        rsvpConfirmation?.scrollIntoView({
            behavior: prefersReducedMotion ? "auto" : "smooth",
            block: "nearest"
        });
    });
}


/* =========================================================
   08. IMAGE LOAD FALLBACKS
========================================================= */

document.querySelectorAll("img").forEach((image) => {
    image.addEventListener("error", () => {
        image.classList.add("image-load-error");
        image.setAttribute("data-image-error", "true");
    }, { once: true });
});


/* =========================================================
   09. INITIALIZATION
========================================================= */

console.info("Sophia & Daniel wedding invitation is ready.");

