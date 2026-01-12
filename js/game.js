"use strict";

/* Game — Turn management / events / monsters / modals */

/* DOM refs — main panels */
const noSave = document.getElementById("noSave");
const turnPanel = document.getElementById("turnPanel");
const roundValue = document.getElementById("roundValue");
const actorLabel = document.getElementById("actorLabel");
const endTurnBtn = document.getElementById("endTurnBtn");

const eventCard = document.getElementById("eventCard");
const eventTitle = document.getElementById("eventTitle");
const eventDesc = document.getElementById("eventDesc");

const playerActionsCard = document.getElementById("playerActionsCard");

const statForce = document.getElementById("statForce");
const statMagic = document.getElementById("statMagic");

const statKeyEl = document.getElementById("statKey");
const minusBtn = document.getElementById("statMinus");
const plusBtn = document.getElementById("statPlus");

const monsterSelect = document.getElementById("monsterSelect");
const attackScore = document.getElementById("attackScore");
const attackBtn = document.getElementById("attackBtn");

const stateNoSave = document.getElementById("stateNoSave");
const statePanel = document.getElementById("statePanel");
const playersList = document.getElementById("playersList");
const tplPlayerState = document.getElementById("tpl-player-state");
const tplMonsterOption = document.getElementById("tpl-monster-option");

/* DOM refs — modals */
const eventModal = document.getElementById("eventModal");
const eventModalTitle = document.getElementById("eventModalTitle");
const eventModalDesc = document.getElementById("eventModalDesc");
const eventModalClose = document.getElementById("eventModalClose");

const turnModal = document.getElementById("turnModal");
const turnModalTitle = document.getElementById("turnModalTitle");
const turnModalClose = document.getElementById("turnModalClose");

const reviveBtn = document.getElementById("reviveBtn");
const reviveModal = document.getElementById("reviveModal");
const reviveChoices = document.getElementById("reviveChoices");
const reviveModalClose = document.getElementById("reviveModalClose");

const worldBtn = document.getElementById("worldBtn");

const worldModal = document.getElementById("worldModal");
const worldModalTitle = document.getElementById("worldModalTitle");
const worldModalDesc = document.getElementById("worldModalDesc");
const worldModalClose = document.getElementById("worldModalClose");

const bossModal = document.getElementById("bossModal");
const bossModalTitle = document.getElementById("bossModalTitle");
const bossModalDesc = document.getElementById("bossModalDesc");
const bossHpEl = document.getElementById("bossHp");
const bossThresholdEl = document.getElementById("bossThreshold");
const bossAttackScore = document.getElementById("bossAttackScore");
const bossAttackBtn = document.getElementById("bossAttackBtn");
const bossModalClose = document.getElementById("bossModalClose");

const victoryModal = document.getElementById("victoryModal");
const victoryRestart = document.getElementById("victoryRestart");
const victoryHome = document.getElementById("victoryHome");

/* DOM refs — player actions */
const deadBtn = document.getElementById("deadBtn");


let state = GameStore.load();

/* Helpers — DOM */
function clearNode(node) {
  while (node.firstChild) node.removeChild(node.firstChild);
}

function setVisible(el, visible) {
  el.hidden = !visible;
}

/* Helpers — game data */
function charName(id) {
  const c = window.GAME_DATA.characters.find((x) => x.id === id);
  return c ? c.name : "Inconnu";
}

function isGMTurn(s) {
  return s.turnIndex === s.players.length;
}

function getCurrentPlayer() {
  if (!state) return null;
  if (isGMTurn(state)) return null;
  return state.players[state.turnIndex];
}

function isPlayerDead(p) {
  return p?.dead === true;
}

/* Events — random (max 2) */
function pickRandomEvent(s) {
  const events = (window.GAME_DATA.events || []).filter(Boolean);
  if (!events.length) return null;
  if (events.length === 1) return events[0];

  const lastId = s?.lastEventId ?? null;
  const streak = Number(s?.lastEventStreak || 0);

  if (!lastId || streak < 2) {
    return events[Math.floor(Math.random() * events.length)];
  }

  const pool = events.filter((e) => e && e.id !== lastId);
  return pool[Math.floor(Math.random() * pool.length)];
}

/* World progression helpers */
function currentWorld(s) {
  const w = Number(s?.world);
  if (Number.isFinite(w) && w >= 1) return w;

  const step = Number(s?.worldStep || 2);
  return Math.max(1, step - 1);
}

function oneShotThresholdForCurrentWorld(monster) {
  const base = Number(monster?.threshold ?? 8);
  const w = currentWorld(state);

  if (w === 2) return 10;
  if (w === 3) return 11;

  return base;
}

/* skip dead players */
function skipDeadPlayers() {
  if (!state) return false;

  let changed = false;
  let guard = 0;

  while (!isGMTurn(state)) {
    const p = state.players[state.turnIndex];
    if (!isPlayerDead(p)) break;

    state.turnIndex += 1;

    if (state.turnIndex > state.players.length) {
      state.turnIndex = 0;
      state.round += 1;
    }

    changed = true;
    guard += 1;

    if (guard > state.players.length + 1) break;
  }

  return changed;
}

/* Monsters — helpers*/
function aliveMonsters() {
  return (state.monsters || []).filter((m) => m && m.hp > 0);
}

function uid() {
  return crypto && crypto.randomUUID ? crypto.randomUUID() : `id_${Date.now()}_${Math.random()}`;
}

function nextMonsterNumber(state) {
  state.monsterSeq = (state.monsterSeq || 0) + 1;
  return state.monsterSeq;
}

function ensureMonsterNumbers() {
  if (!state) return;
  if (!state.monsters) state.monsters = [];

  const maxExisting = state.monsters.reduce((acc, m) => {
    const n = Number(m?.number);
    return Number.isFinite(n) ? Math.max(acc, n) : acc;
  }, 0);

  if (!state.monsterSeq || state.monsterSeq < maxExisting) {
    state.monsterSeq = maxExisting;
  }

  let changed = false;

  state.monsters.forEach((m) => {
    if (m && m.number == null) {
      m.number = nextMonsterNumber(state);
      changed = true;
    }
  });

  if (changed) GameStore.save(state);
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

/* Labels */
function currentActorLabel(s) {
  if (isGMTurn(s)) return "Maître du jeu";
  const p = s.players[s.turnIndex];
  return `${p.name}`;
}

/* GM event */
function ensureGMEventOncePerRound() {
  if (!state) return;

  const gm = isGMTurn(state);

  if (gm && state.gmEventRound !== state.round) {
    const ev = pickRandomEvent(state);

    state.currentEvent = ev;
    state.gmEventRound = state.round;

    if (ev && ev.id) {
      if (state.lastEventId === ev.id) {
        state.lastEventStreak = (state.lastEventStreak || 0) + 1;
      } else {
        state.lastEventId = ev.id;
        state.lastEventStreak = 1;
      }
    } else {
      state.lastEventId = null;
      state.lastEventStreak = 0;
    }

    openEventModal(ev);

    if (ev && ev.id === "e4") {
      if (!state.monsters) state.monsters = [];
      const m1 = createMonsterInstance("m_base", state);
      if (m1) state.monsters.push(m1);
    }

    GameStore.save(state);
  }
}

/* Turn advance */
function advanceTurn() {
  if (!state) return;

  if (isGMTurn(state)) {
    state.currentEvent = null;
  }

  state.turnIndex += 1;

  if (state.turnIndex > state.players.length) {
    state.turnIndex = 0;
    state.round += 1;
  }

  skipDeadPlayers();

  GameStore.save(state);
  render();

  if (!isGMTurn(state)) {
    const p = getCurrentPlayer();
    if (p) openTurnModal(p.name);
  }
}

/* Monster select */
function fillMonsterSelect() {
  clearNode(monsterSelect);

  const monsters = aliveMonsters();

  monsters.forEach((m) => {
    const frag = tplMonsterOption.content.cloneNode(true);
    const opt = frag.querySelector("option");

    opt.value = m.uid;

    const label = m.number != null ? `${m.name} ${m.number}` : m.name;
    opt.textContent = `${label} — ${m.hp}/${m.maxHp} PV`;

    monsterSelect.appendChild(frag);
  });
}

/* Revive flow */
function deadPlayersList() {
  return (state?.players || []).filter((p) => p && p.dead === true);
}

function syncReviveButton() {
  if (!reviveBtn) return;
  const hasDead = deadPlayersList().length > 0;
  reviveBtn.hidden = !hasDead;
  reviveBtn.disabled = !hasDead;
}

function openReviveModal() {
  if (!reviveModal || !reviveChoices) return;

  clearNode(reviveChoices);

  const deadPlayers = deadPlayersList();
  if (!deadPlayers.length) return;

  deadPlayers.forEach((p) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn";
    b.textContent = p.name;

    b.addEventListener("click", () => {
      p.dead = false;
      GameStore.save(state);
      closeReviveModal();
      render();
    });

    reviveChoices.appendChild(b);
  });

  reviveModal.hidden = false;
}

function closeReviveModal() {
  if (!reviveModal) return;
  reviveModal.hidden = true;
}

/* Render — turn panel */
function renderTurnPanel() {
  if (!state) {
    setVisible(noSave, true);
    setVisible(turnPanel, false);
    return;
  }

  setVisible(noSave, false);
  setVisible(turnPanel, true);

  ensureGMEventOncePerRound();

  const gm = isGMTurn(state);

  roundValue.textContent = String(state.round);
  actorLabel.textContent = currentActorLabel(state);

  const btnLabel = gm
    ? "Terminer le tour du Maître du jeu"
    : "Terminer le tour du joueur";
  endTurnBtn.textContent = btnLabel;

  if (gm && state.currentEvent) {
    eventTitle.textContent = state.currentEvent.title;
    eventDesc.textContent = state.currentEvent.desc;
    setVisible(eventCard, true);
  } else {
    setVisible(eventCard, false);
  }

  if (!gm) {
    const p = getCurrentPlayer();
    const stats = p?.stats || {};

    statForce.textContent = String(stats.force ?? 0);
    statMagic.textContent = String(stats.magic ?? 0);

    fillMonsterSelect();
    syncReviveButton();
    setVisible(playerActionsCard, true);

    if (worldBtn) {
      const step = Number(state.worldStep || 2);

      if (step === 2 || step === 3 || step === 4 || step === 5) {
        worldBtn.hidden = false;
        worldBtn.textContent =
          step === 4
            ? "Monde final"
            : step === 5
              ? "Combat final"
              : `Monde ${step}`;
      } else {
        worldBtn.hidden = true;
      }
    }
  } else {
    setVisible(playerActionsCard, false);
    syncReviveButton();
    if (worldBtn) worldBtn.hidden = true;
  }
}

/* Render — state panel */
function renderStatePanel() {
  if (!state) {
    setVisible(stateNoSave, true);
    setVisible(statePanel, false);
    return;
  }

  setVisible(stateNoSave, false);
  setVisible(statePanel, true);

  clearNode(playersList);

  state.players.forEach((p, idx) => {
    const frag = tplPlayerState.content.cloneNode(true);
    const root = frag.querySelector(".player-state");

    const active = !isGMTurn(state) && idx === state.turnIndex;
    root.classList.toggle("is-active", active);

    const dead = p.dead === true;
    root.classList.toggle("is-dead", dead);

    frag.querySelector(".p-name").textContent = p.name;
    frag.querySelector(".p-index").textContent = `(Joueur${p.index})`;
    frag.querySelector(".p-char").textContent = `Personnage : ${charName(p.characterId)}`;

    playersList.appendChild(frag);
  });
}

/* Player actions — stats / attack / death / end turn */
function changeStat(delta) {
  const p = getCurrentPlayer();
  if (!p) return;

  const key = statKeyEl.value;
  p.stats[key] = (Number(p.stats[key]) || 0) + delta;
  if (p.stats[key] < 0) p.stats[key] = 0;

  GameStore.save(state);
  render();
}

function bindPlayerActions() {
  minusBtn.addEventListener("click", () => changeStat(-1));
  plusBtn.addEventListener("click", () => changeStat(+1));

  attackBtn.addEventListener("click", () => {
    if (!state) return;

    const p = getCurrentPlayer();
    if (!p) return;

    const mUid = monsterSelect.value;

    const diceScore = Number(attackScore.value);
    if (Number.isNaN(diceScore)) return;

    const force = Number(p?.stats?.force) || 0;
    const total = diceScore + force;

    const m = (state.monsters || []).find((x) => x.uid === mUid);
    if (!m || m.hp <= 0) return;

    if (total >= oneShotThresholdForCurrentWorld(m)) {
      m.hp = 0; // tué
    } else {
      m.hp = Math.max(0, m.hp - 1); // -1 PV
    }

    GameStore.save(state);
    render();
  });

  endTurnBtn.addEventListener("click", advanceTurn);

  /* Modals close handlers */
  if (eventModalClose) {
    eventModalClose.addEventListener("click", (e) => {
      e.preventDefault();
      closeEventModal();
    });
  }

  if (eventModal) {
    eventModal.addEventListener("click", (e) => {
      if (e.target === eventModal) closeEventModal();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeEventModal();
      closeTurnModal();
      closeReviveModal();
      closeWorldModal();
    }
  });

  if (turnModalClose) {
    turnModalClose.addEventListener("click", (e) => {
      e.preventDefault();
      closeTurnModal();
    });
  }

  if (turnModal) {
    turnModal.addEventListener("click", (e) => {
      if (e.target === turnModal) closeTurnModal();
    });
  }

  /* Death / revive */
  if (deadBtn) {
    deadBtn.addEventListener("click", () => {
      const p = getCurrentPlayer();
      if (!p) return;

      p.dead = true;
      GameStore.save(state);

      advanceTurn();
    });
  }

  if (reviveBtn) {
    reviveBtn.addEventListener("click", () => {
      openReviveModal();
    });
  }

  if (reviveModalClose) {
    reviveModalClose.addEventListener("click", (e) => {
      e.preventDefault();
      closeReviveModal();
    });
  }

  if (reviveModal) {
    reviveModal.addEventListener("click", (e) => {
      if (e.target === reviveModal) closeReviveModal();
    });
  }

  /* World progression button */
  if (worldBtn) {
    worldBtn.addEventListener("click", () => {
      if (!state) return;

      const step = Number(state.worldStep || 2);
      if (step !== 2 && step !== 3 && step !== 4 && step !== 5) return;

      if (step === 4) {
        openWorldModal(4);
        state.worldStep = 5; 
        GameStore.save(state);
        render();
        return;
      }

      if (step === 5) {
        openBossModal();
        return;
      }

      openWorldModal(step);
      state.worldStep = step === 2 ? 3 : 4;
      GameStore.save(state);
      render();

    });
  }

  if (worldModalClose) {
    worldModalClose.addEventListener("click", (e) => {
      e.preventDefault();
      closeWorldModal();
    });
  }

  if (worldModal) {
    worldModal.addEventListener("click", (e) => {
      if (e.target === worldModal) closeWorldModal();
    });
  }

  /* Boss modal */
  if (bossModalClose) {
    bossModalClose.addEventListener("click", (e) => {
      e.preventDefault();
      closeBossModal();
    });
  }

  if (bossModal) {
    bossModal.addEventListener("click", (e) => {
      if (e.target === bossModal) closeBossModal();
    });
  }

  if (bossAttackBtn) {
    bossAttackBtn.addEventListener("click", () => {
      const b = ensureFinalBoss();
      if (!b || b.defeated) return;

      const p = getCurrentPlayer();
      if (!p) {
        bossModalDesc.textContent = "Le MJ ne peut pas attaquer le boss.";
        return;
      }

      if (isPlayerDead(p)) {
        bossModalDesc.textContent = "Tu es mort, tu ne peux pas attaquer.";
        return;
      }

      const dice = Number(bossAttackScore.value || 0);
      const force = Number(p.stats?.force || 0);
      const total = dice + force;

      if (total >= b.hp) {
        b.hp = 0;
        bossModalDesc.textContent = `KO ! (${total} > 0) Tu as tué le boss !`;
      } else {
        b.hp = Math.max(0, b.hp - 1);
        bossModalDesc.textContent = `Pas assez… Le boss perd 1 PV.`;
      }

      if (b.hp <= 0) {
        b.defeated = true;
        state.worldStep = 6;

        if (!state.victoryShown) {
          state.victoryShown = true;
          GameStore.save(state);
          openVictoryModal();
        }
      }

      GameStore.save(state);
      updateBossModalUI();
      render();
    });
  }

  if (victoryRestart) {
    victoryRestart.addEventListener("click", () => {
      GameStore.clear();
      window.location.href = "setup.html";
    });
  }

  if (victoryHome) {
    victoryHome.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }
}

/* Render */
function render() {
  state = GameStore.load();
  ensureMonsterNumbers();
  renderTurnPanel();
  renderStatePanel();
}

/* Modals — event / turn*/
function openEventModal(ev) {
  if (!eventModal || !ev) return;

  eventModalTitle.textContent = ev.title || "Événement";
  eventModalDesc.textContent = ev.desc || "";
  eventModal.hidden = false;
}

function closeEventModal() {
  if (!eventModal) return;
  eventModal.hidden = true;
}

function openTurnModal(playerName) {
  if (!turnModal) return;

  turnModalTitle.textContent = `${playerName}, c'est ton tour !`;
  turnModal.hidden = false;
}

function closeTurnModal() {
  if (!turnModal) return;
  turnModal.hidden = true;
}

/* Boss */
function ensureFinalBoss() {
  if (!state) return null;

  if (!state.finalBoss) {
    state.finalBoss = {
      hp: 20,
      maxHp: 20,
      defeated: false,
    };
    GameStore.save(state);
  }

  return state.finalBoss;
}

function updateBossModalUI() {
  if (!bossModal) return;

  const b = ensureFinalBoss();
  if (!b) return;

  bossHpEl.textContent = `${b.hp}/${b.maxHp}`;
  if (bossThresholdEl) bossThresholdEl.textContent = `> ${b.hp}`;

  if (b.defeated) {
    bossModalTitle.textContent = "Boss vaincu !";
    bossModalDesc.textContent = "Bravo ! Le boss final est tombé.";
    if (bossAttackBtn) bossAttackBtn.disabled = true;
  } else {
    bossModalTitle.textContent = "Boss final";
    if (bossAttackBtn) bossAttackBtn.disabled = false;
  }
}

function openBossModal() {
  if (!bossModal) return;
  ensureFinalBoss();
  updateBossModalUI();
  bossModal.hidden = false;
}

function closeBossModal() {
  if (!bossModal) return;
  bossModal.hidden = true;
}

/* Victory modal */
function openVictoryModal() {
  if (!victoryModal) return;
  victoryModal.hidden = false;
}

function closeVictoryModal() {
  if (!victoryModal) return;
  victoryModal.hidden = true;
}

/* World modal */
function openWorldModal(step) {
  if (!worldModal) return;

  if (step === 4) {
    worldModalTitle.textContent = "Monde final";
    worldModalDesc.textContent = "Bravo, vous avez gagné un morceau de portail !";
    worldModal.hidden = false;
    return;
  }

  worldModalTitle.textContent = `Monde ${step} débloqué`;
  worldModalDesc.textContent =
    step === 2
      ? "Bravo vous avez trouver un premier morceau de portail"
      : "Bravo vous avez trouver un morceau de portail";

  worldModal.hidden = false;
}

function closeWorldModal() {
  if (!worldModal) return;
  worldModal.hidden = true;
  render();
}

/* Init*/
bindPlayerActions();
render();