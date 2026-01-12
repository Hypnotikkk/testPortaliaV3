"use strict";

const STORAGE_KEY = "companion_game_state_v1";

window.GameStore = {
  save(state) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  },

  load() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;

    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  },

  clear() {
    localStorage.removeItem(STORAGE_KEY);
  },
};
