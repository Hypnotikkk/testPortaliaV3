"use strict";

/* Setup — Create game state (players + initial monsters) */

const { characters } = window.GAME_DATA;

/* DOM refs */
const playerCountEl = document.getElementById("playerCount");
const playersForm = document.getElementById("playersForm");
const startBtn = document.getElementById("startBtn");
const resetBtn = document.getElementById("resetBtn");
const errorEl = document.getElementById("error");

const tplPlayer = document.getElementById("tpl-player-block");

const deadBtn = document.getElementById("deadBtn");

/* Helpers*/
function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

function nextMonsterNumber(state) {
  state.monsterSeq = (state.monsterSeq || 0) + 1;
  return state.monsterSeq;
}

function createMonsterInstance(monsterId, state) {
  const t = (window.GAME_DATA.monsters || []).find((m) => m.id === monsterId);
  if (!t) return null;

  return {
    uid: uid(),
    monsterId: t.id,
    name: t.name,
    number: nextMonsterNumber(state),
    hp: t.maxHp,
    maxHp: t.maxHp,
    threshold: t.threshold,
  };
}

/* Character select builder */
function fillCharacterSelect(selectEl) {
  clearNode(selectEl);

  const opt0 = document.createElement("option");
  opt0.value = "";
  opt0.textContent = "— Choisir —";
  selectEl.appendChild(opt0);

  characters.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = `${c.name} (${c.role})`;
    selectEl.appendChild(opt);
  });
}

/* Players form */
function buildPlayersForm(count) {
  clearNode(playersForm);

  for (let i = 1; i <= count; i++) {
    const frag = tplPlayer.content.cloneNode(true);
    const block = frag.querySelector(".player-block");

    block.dataset.playerIndex = String(i);

    frag.querySelector("h3").textContent = `Joueur ${i}`;

    const nameInput = frag.querySelector("input.player-name");
    nameInput.dataset.name = String(i);

    const charSelect = frag.querySelector("select.player-char");
    charSelect.dataset.char = String(i);
    fillCharacterSelect(charSelect);

    playersForm.appendChild(frag);
  }
}

function readPlayers(count) {
  const players = [];

  for (let i = 1; i <= count; i++) {
    const name = document.querySelector(`[data-name="${i}"]`).value.trim();
    const characterId = document.querySelector(`[data-char="${i}"]`).value;
    const char = characters.find((c) => c.id === characterId);

    players.push({
      id: uid(),
      index: i,
      name: name || `Joueur ${i}`,
      characterId,

      dead: false,

      stats: {
        force: char?.baseStats?.force ?? 1,
        magic: char?.baseStats?.magic ?? 0,
      },

      score: 0,
      inventory: [],
      createdAt: Date.now(),
    });
  }

  return players;
}

function validate(players) {
  for (const p of players) {
    if (!p.characterId) return "Chaque joueur doit choisir un personnage.";
  }

  const ids = players.map((p) => p.characterId);
  const unique = new Set(ids);

  if (unique.size !== ids.length) {
    return "Un personnage ne peut pas être choisi par deux joueurs.";
  }

  return null;
}

/* Actions */
function startGame() {
  errorEl.textContent = "";

  const count = Number(playerCountEl.value);
  const players = readPlayers(count);
  const err = validate(players);

  if (err) {
    errorEl.textContent = err;
    return;
  }

  const state = {
    version: 1,
    createdAt: Date.now(),
    board: { w: 10, h: 10 },

    players,
    turnIndex: 0,
    round: 1,

    monsterSeq: 0,
    monsters: [],

    worldStep: 2,
    world: 1,
  };

  state.monsters = [
    createMonsterInstance("m_base", state),
    createMonsterInstance("m_base", state),
  ].filter(Boolean);

  GameStore.save(state);
  window.location.href = "game.html";
}

function reset() {
  errorEl.textContent = "";
  GameStore.clear();
  buildPlayersForm(Number(playerCountEl.value));
}

/* Init + listeners */
buildPlayersForm(Number(playerCountEl.value));

playerCountEl.addEventListener("change", () => {
  buildPlayersForm(Number(playerCountEl.value));
});

resetBtn.addEventListener("click", reset);
startBtn.addEventListener("click", startGame);
