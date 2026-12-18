// Emberfall Accord — staged scenes for screenshots (?shot=table|title|victory|defeat).
// These are real game states rendered by the game's own code, nothing composited.

import { makeInstance } from "./state.js";

function place(hero, lane, cardId, { hp = null, ready = true, exhausted = false } = {}) {
  const inst = makeInstance(cardId);
  if (hp !== null) inst.hp = hp;
  inst.ready = ready;
  inst.exhausted = exhausted;
  hero.board[lane] = inst;
  return inst;
}

function setHand(hero, cardIds) {
  hero.hand = cardIds.map((id) => makeInstance(id));
}

export function stageTableScene(state) {
  state.round = 6;
  state.turn = "player";
  state.player.hp = 17;
  state.enemy.hp = 14;
  state.player.energy = 5;
  state.player.maxEnergy = 7;
  state.enemy.energy = 2;
  state.enemy.maxEnergy = 7;
  state.player.deck = state.player.deck.slice(0, 11);
  state.enemy.deck = state.enemy.deck.slice(0, 12);

  place(state.enemy, 0, "cinderRoc", { hp: 3 });
  place(state.enemy, 1, "kelpGuardian", { hp: 4 });
  place(state.enemy, 2, "basaltGolem", { hp: 5 });
  place(state.player, 0, "ashKnight", { hp: 4, ready: true });
  place(state.player, 1, "mistSerpent", { hp: 1, ready: true });
  state.player.board[2] = null;

  setHand(state.player, ["groveStag", "kindledSpark", "stormSparrow", "tidesMercy", "emberfallDragon"]);
  setHand(state.enemy, ["emberFox", "thornVolley", "galeHerald", "rootquake"]);

  state.log = [
    { text: "Keeper of Ash summons Basalt Golem (4/7).", tone: "" },
    { text: "Mist Serpent strikes Keeper of Ash for 5!", tone: "good" },
    { text: "Cinder Roc surges for 2!", tone: "bad" },
    { text: "— Round 6: your move —", tone: "fresh" },
  ];
  state.stats = { cardsPlayed: 7, damageDealt: 10, creaturesSlain: 3 };
  state.selection = { type: "hand", index: 0 };
  return {
    selection: state.selection,
    dropLanes: [2],
    hint: "Grove Stag gains +1 ATK in the Grove Lane — click the glowing lane!",
  };
}

export function stageEndScene(state, winner) {
  const view = stageTableScene(state);
  state.selection = null;
  state.winner = winner;
  state.round = 9;
  if (winner === "player") {
    state.enemy.hp = 0;
    state.player.hp = 13;
    state.stats = { cardsPlayed: 13, damageDealt: 24, creaturesSlain: 6 };
    state.log.push({ text: "Emberfall Dragon strikes Keeper of Ash for 9!", tone: "good" });
  } else {
    state.player.hp = 0;
    state.enemy.hp = 9;
    state.stats = { cardsPlayed: 12, damageDealt: 15, creaturesSlain: 4 };
    state.log.push({ text: "Deepcurrent Wyrm strikes Warden of Dawn for 8!", tone: "bad" });
  }
  return { ...view, selection: null, dropLanes: [], hint: "" };
}
