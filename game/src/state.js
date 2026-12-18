// Emberfall Accord — game state: heroes, decks, hands, boards and the log.

import { DECK_RECIPE, cardDef } from "./cards.js";

export const HERO_HP = 24;
export const MAX_HAND = 7;
export const START_HAND = 4;
export const START_ENERGY = 3;
export const MAX_ENERGY = 7;

export const DIFFICULTIES = {
  casual: { label: "Casual", enemyHp: 21, blunder: 0.4 },
  keeper: { label: "Keeper", enemyHp: 24, blunder: 0.12 },
  ashlord: { label: "Ashlord", enemyHp: 27, blunder: 0 },
};

let nextUid = 1;

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return function rng() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffled(list, rng) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function makeInstance(cardId) {
  const def = cardDef(cardId);
  return {
    uid: nextUid++,
    cardId,
    atk: def.atk ?? 0,
    hp: def.hp ?? 0,
    maxHp: def.hp ?? 0,
    shield: (def.keywords ?? []).includes("shield"),
    ready: false,
    exhausted: false,
    justDealt: false,
  };
}

function makeHero(name, hp, rng) {
  return {
    name,
    hp,
    maxHp: hp,
    energy: START_ENERGY,
    maxEnergy: START_ENERGY,
    deck: shuffled(DECK_RECIPE, rng),
    hand: [],
    board: [null, null, null],
    fatigue: 0,
  };
}

export function newGame({ seed = 1, difficulty = "keeper" } = {}) {
  const rng = makeRng(seed);
  const diff = DIFFICULTIES[difficulty] ?? DIFFICULTIES.keeper;
  const state = {
    seed,
    difficulty,
    rng,
    round: 1,
    turn: "player",
    winner: null,
    busy: false,
    player: makeHero("Warden of Dawn", HERO_HP, rng),
    enemy: makeHero("Keeper of Ash", diff.enemyHp, rng),
    log: [],
    stats: { cardsPlayed: 0, damageDealt: 0, creaturesSlain: 0 },
    selection: null, // { type: "hand" | "board" | "spell", index }
  };
  for (let i = 0; i < START_HAND; i++) {
    state.player.hand.push(makeInstance(state.player.deck.pop()));
    state.enemy.hand.push(makeInstance(state.enemy.deck.pop()));
  }
  addLog(state, "The accord is struck. Your move, Warden.", "fresh");
  return state;
}

export function addLog(state, text, tone = "") {
  state.log.push({ text, tone });
  if (state.log.length > 40) state.log.splice(0, state.log.length - 40);
}

export function otherSide(side) {
  return side === "player" ? "enemy" : "player";
}

export function boardCreatures(hero) {
  return hero.board
    .map((inst, lane) => (inst ? { inst, lane } : null))
    .filter(Boolean);
}
