"use strict";

/* Sound — Button */

const SOUND_URL = new URL(
  "../assets/sound/top1.wav",
  document.currentScript.src
).href;

function playBtnSound() {
  const a = new Audio(SOUND_URL);
  a.preload = "auto";
  a.currentTime = 0;

  a.play().catch(() => {});
}

document.addEventListener(
  "click",
  (e) => {
    const el = e.target.closest("button, a");
    if (!el) return;

    if (el.tagName === "BUTTON" && el.disabled) return;

    const isGameBtn =
      el.classList.contains("btn") ||
      el.classList.contains("char-icon") ||
      el.classList.contains("char-back");

    if (!isGameBtn) return;

    playBtnSound();
  },
  true
);
