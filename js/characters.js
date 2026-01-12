"use strict";

/* Characters page — gallery + details panel */

const { characters } = window.GAME_DATA;

/* DOM refs */
const gallery = document.getElementById("gallery");
const details = document.getElementById("details");

const tplCard = document.getElementById("tpl-char-card");
const tplDetails = document.getElementById("tpl-char-details");

const nameBar = document.getElementById("charNameBar");

/* Helpers */
function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

/* Render — details panel*/
function renderDetails(char) {
  const s = char.baseStats || {};

  if (nameBar) nameBar.textContent = char.name;

  clearNode(details);

  const frag = tplDetails.content.cloneNode(true);

  const img = frag.querySelector(".char-portrait__img");
  img.src = char.image;
  img.alt = char.name;

  frag.querySelector(".char-role").textContent = char.role;
  frag.querySelector(".char-power").textContent = char.power;
  frag.querySelector(".char-bio").textContent = char.bio;

  frag.querySelector(".char-stats").textContent = `Force: ${
    s.force ?? "?"
  } • Magie: ${s.magic ?? "?"}`;

  details.appendChild(frag);
}

/* Render — icons gallery */
function renderGallery() {
  clearNode(gallery);

  characters.forEach((c) => {
    const frag = tplCard.content.cloneNode(true);
    const btn = frag.querySelector("button.char-icon");

    btn.dataset.charId = c.id;
    btn.setAttribute("aria-label", c.name);

    const img = frag.querySelector("img.char-icon__img");
    img.src = c.image;
    img.alt = c.name;

    btn.addEventListener("click", () => {
      document
        .querySelectorAll(".char-icon.is-active")
        .forEach((el) => el.classList.remove("is-active"));

      btn.classList.add("is-active");
      renderDetails(c);
    });

    gallery.appendChild(frag);
  });
}

/* Init */
renderGallery();
