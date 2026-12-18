// Emberfall Accord — controller: turns, targeting, animation and screens.

import { nextEnemyAction } from "./ai.js";
import { cardDef, laneBonus } from "./cards.js";
import { cardElement } from "./card-view.js";
import { Effects } from "./effects.js";
import { attachInput } from "./input.js";
import { TableView } from "./render.js";
import {
  attack, castSpell, endTurn, legalAttackTargets, playCreature, spellNeedsTarget,
} from "./rules.js";
import { stageEndScene, stageTableScene } from "./shots.js";
import { SoundBoard } from "./sound.js";
import { makeInstance, newGame } from "./state.js";

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const params = new URLSearchParams(location.search);

const stage = $("stage");
const view = new TableView();
const effects = new Effects(stage, $("fx-canvas"), $("floaters"));
const sound = new SoundBoard();

let difficulty = params.get("difficulty") || "keeper";
let state = newGame({ seed: Number(params.get("seed")) || 20261218, difficulty });
let selection = null;
let targetCursor = 0;
let stagedView = null;

function fitStage() {
  const scale = Math.min(innerWidth / 1280, innerHeight / 800);
  stage.style.setProperty("--stage-scale", String(scale));
  stage.style.transform = `scale(${scale})`;
}
addEventListener("resize", fitStage);
fitStage();

// ---------- view derivation ----------
function currentTargets() {
  if (!selection || state.winner) return [];
  if (selection.type === "board") return legalAttackTargets(state, "player");
  if (selection.type === "spell") {
    const targets = [];
    for (const side of ["enemy", "player"]) {
      state[side].board.forEach((inst, lane) => {
        if (inst) targets.push({ side, lane, hero: false });
      });
      targets.push({ side, lane: null, hero: true });
    }
    return targets;
  }
  return [];
}

function targetName(target) {
  if (target.hero) return state[target.side].name;
  const inst = state[target.side].board[target.lane];
  return inst ? cardDef(inst.cardId).name : "that lane";
}

function currentView() {
  if (stagedView) return stagedView;
  const targets = currentTargets();
  let dropLanes = [];
  let hint = "";
  if (state.winner) {
    hint = state.winner === "player" ? "Victory! The dawn holds." : "Defeat — the ash prevails… this time.";
  } else if (state.turn === "enemy" || state.busy) {
    hint = "The Keeper of Ash is plotting…";
  } else if (selection?.type === "hand") {
    const inst = state.player.hand[selection.index];
    const def = cardDef(inst.cardId);
    dropLanes = state.player.board.map((c, lane) => (c ? null : lane)).filter((l) => l !== null);
    const home = laneBonus(inst.cardId, def.element === "storm" ? 0 : { ember: 0, tide: 1, grove: 2 }[def.element]);
    hint = home
      ? `${def.name} gains +1 ATK in its home lane — click a glowing lane (Q W E).`
      : `Click a glowing lane to summon ${def.name} (Q W E).`;
  } else if (selection?.type === "spell") {
    const def = cardDef(state.player.hand[selection.index].cardId);
    hint = targets.length
      ? `${def.name}: click a target — or Tab + Enter (${targetName(targets[targetCursor % targets.length])}).`
      : `${def.name}: click it again to cast.`;
  } else if (selection?.type === "board") {
    const inst = state.player.board[selection.lane];
    hint = targets.length
      ? `${cardDef(inst.cardId).name} is ready — click a red target, or Tab + Enter (${targetName(targets[targetCursor % targets.length])}).`
      : "No legal target.";
  } else {
    const ready = state.player.board.some((c) => c && c.ready && !c.exhausted);
    const playable = state.player.hand.some((c) => cardDef(c.cardId).cost <= state.player.energy);
    hint = ready
      ? "Your glowing creatures can attack — click one, then a target."
      : playable
        ? "Pick a card from your hand (keys 1–7)."
        : "Nothing affordable — end your turn (Space).";
  }
  return { selection, targets, dropLanes, hint };
}

function render() {
  view.render(state, currentView());
}

// ---------- event animation ----------
function slotCenter(side, lane) {
  return view.centerOf(stage.querySelector(`.slot[data-side="${side}"][data-lane="${lane}"]`));
}

async function animateEvents(events) {
  for (const event of events) {
    if (event.type === "attack") {
      const card = view.slotCard(event.side, event.lane);
      card?.classList.add(event.side === "player" ? "lunging-up" : "lunging-down");
      sound.attack();
      await sleep(300);
    } else if (event.type === "damage-hero") {
      const at = view.centerOf(view.heroPanel(event.side));
      effects.floatText(at.x, at.y - 6, `-${event.amount} ♥`, "damage");
      effects.burst(at.x, at.y, event.side === "enemy" ? "ember" : "storm", 20);
      if (event.side === "player") effects.shake();
      sound.hit();
      await sleep(330);
    } else if (event.type === "damage-creature") {
      const at = slotCenter(event.side, event.lane);
      effects.floatText(at.x, at.y - 30, `-${event.amount}`, "damage");
      view.slotCard(event.side, event.lane)?.classList.add("hit");
      sound.hit();
      await sleep(300);
    } else if (event.type === "death") {
      const at = slotCenter(event.side, event.lane);
      effects.burst(at.x, at.y, "storm", 30);
      effects.floatText(at.x, at.y, "✕", "buff");
      sound.death();
      await sleep(320);
    } else if (event.type === "shield-pop") {
      const at = slotCenter(event.side, event.lane);
      effects.floatText(at.x, at.y - 30, "Shield blocked", "buff");
      sound.shield();
      await sleep(300);
    } else if (event.type === "heal-hero") {
      const at = view.centerOf(view.heroPanel(event.side));
      effects.floatText(at.x, at.y - 6, `+${event.amount} ♥`, "heal");
      sound.heal();
      await sleep(300);
    } else if (event.type === "play-creature") {
      const at = slotCenter(event.side, event.lane);
      effects.burst(at.x, at.y + 40, "ember", 16);
      sound.play();
      await sleep(260);
    } else if (event.type === "cast-spell") {
      effects.burst(640, 380, event.element, 34);
      sound.spell();
      await sleep(320);
    } else if (event.type === "draw" && event.side === "player") {
      sound.draw();
    }
  }
}

function clearDealtFlags() {
  for (const side of ["player", "enemy"]) {
    for (const inst of state[side].board) if (inst) inst.justDealt = false;
  }
}

async function applyAction(events) {
  if (!events) return false;
  render();
  await animateEvents(events);
  clearDealtFlags();
  render();
  if (state.winner) await showEndScreen();
  return true;
}

// ---------- player actions ----------
function canAct() {
  return !state.busy && !state.winner && state.turn === "player"
    && $("title-screen").classList.contains("hidden")
    && $("help-screen").classList.contains("hidden");
}

async function onHandCard(index) {
  if (!canAct()) return;
  const inst = state.player.hand[index];
  if (!inst) return;
  const def = cardDef(inst.cardId);
  if (def.cost > state.player.energy) {
    effects.floatText(640, 560, `Needs ${def.cost} energy`, "buff");
    sound.click();
    return;
  }
  if (selection?.index === index && (selection.type === "hand" || selection.type === "spell")) {
    if (def.kind === "spell" && !spellNeedsTarget(def)) {
      selection = null;
      state.busy = true;
      await applyAction(castSpell(state, "player", index));
      state.busy = false;
      render();
    } else {
      selection = null;
      sound.click();
      render();
    }
    return;
  }
  selection = def.kind === "creature" ? { type: "hand", index } : { type: "spell", index };
  targetCursor = 0;
  sound.select();
  render();
}

async function summonToLane(lane) {
  if (!canAct() || selection?.type !== "hand") return;
  const index = selection.index;
  selection = null;
  state.busy = true;
  const ok = await applyAction(playCreature(state, "player", index, lane));
  if (!ok) selection = { type: "hand", index };
  state.busy = false;
  render();
}

async function strikeTarget(target) {
  if (!canAct()) return;
  if (selection?.type === "spell") {
    const index = selection.index;
    selection = null;
    state.busy = true;
    await applyAction(castSpell(state, "player", index, target));
    state.busy = false;
    render();
  } else if (selection?.type === "board") {
    const lane = selection.lane;
    selection = null;
    state.busy = true;
    const ok = await applyAction(attack(state, "player", lane, target));
    if (!ok) selection = { type: "board", lane };
    state.busy = false;
    render();
  }
}

function onBoardCard(side, lane) {
  if (!canAct()) return;
  const targets = currentTargets();
  const target = targets.find((t) => !t.hero && t.side === side && t.lane === lane);
  if (target && selection) { strikeTarget(target); return; }
  if (side !== "player") return;
  const inst = state.player.board[lane];
  if (!inst) return;
  if (inst.ready && !inst.exhausted) {
    selection = selection?.type === "board" && selection.lane === lane ? null : { type: "board", lane };
    targetCursor = 0;
    sound.select();
  } else {
    const at = slotCenter(side, lane);
    effects.floatText(at.x, at.y - 70, inst.exhausted ? "Exhausted" : "Summoning sickness", "buff");
    sound.click();
  }
  render();
}

function onHero(side) {
  if (!canAct() || !selection) return;
  const target = currentTargets().find((t) => t.hero && t.side === side);
  if (target) strikeTarget(target);
}

async function runEnemyTurn() {
  state.busy = true;
  selection = null;
  render();
  await sleep(620);
  let guard = 0;
  while (!state.winner && guard++ < 24) {
    const action = nextEnemyAction(state);
    if (!action) break;
    let events = null;
    if (action.kind === "play") events = playCreature(state, "enemy", action.handIndex, action.lane);
    else if (action.kind === "spell") events = castSpell(state, "enemy", action.handIndex, action.target);
    else if (action.kind === "attack") events = attack(state, "enemy", action.lane, action.target);
    if (!events) break;
    await applyAction(events);
    if (state.winner) return;
    await sleep(340);
  }
  await applyAction(endTurn(state));
  state.busy = false;
  sound.turn();
  render();
}

async function onEndTurn() {
  if (!canAct()) return;
  selection = null;
  state.busy = true;
  sound.click();
  await applyAction(endTurn(state));
  if (!state.winner) await runEnemyTurn();
}

// ---------- screens ----------
function showTitleCards() {
  const holder = $("title-cards");
  holder.innerHTML = "";
  for (const id of ["emberfallDragon", "mistSerpent", "groveStag", "stormSparrow"]) {
    holder.append(cardElement(makeInstance(id)));
  }
}

function startGame(seed) {
  state = newGame({ seed: seed ?? Math.floor(Math.random() * 1e9), difficulty });
  selection = null;
  stagedView = null;
  $("title-screen").classList.add("hidden");
  $("end-screen").classList.add("hidden");
  $("help-screen").classList.add("hidden");
  render();
  sound.turn();
}

async function showEndScreen() {
  await sleep(650);
  const won = state.winner === "player";
  const screen = $("end-screen");
  screen.classList.toggle("defeat", !won);
  $("end-kicker").textContent = won ? "THE ACCORD IS SEALED IN DAWN" : "THE ACCORD BREAKS IN ASH";
  $("end-title").textContent = won ? "VICTORY" : "DEFEAT";
  $("end-text").textContent = won
    ? "The Keeper of Ash bows, and the three lanes burn bright again."
    : "The Keeper of Ash keeps the table… shuffle up and take it back.";
  $("end-stats").innerHTML = [
    [state.round, "rounds"],
    [state.stats.damageDealt, "damage dealt"],
    [state.stats.creaturesSlain, "creatures slain"],
    [state.stats.cardsPlayed, "cards played"],
  ].map(([value, label]) => `<div class="stat-chip"><b>${value}</b><span>${label}</span></div>`).join("");
  screen.classList.remove("hidden");
  if (won) { effects.confetti(); sound.win(); } else { effects.ashFall(); sound.lose(); }
  render();
}

// ---------- wiring ----------
attachInput({
  stage,
  onHandCard,
  onSlot: (side, lane) => { if (side === "player") summonToLane(lane); },
  onBoardCard,
  onHero,
  onKey: (key) => {
    const titleOpen = !$("title-screen").classList.contains("hidden");
    const endOpen = !$("end-screen").classList.contains("hidden");
    if (key === "m") { toggleSound(); return; }
    if (key === "h") { $("help-screen").classList.toggle("hidden"); return; }
    if (key === "escape") {
      if (!$("help-screen").classList.contains("hidden")) $("help-screen").classList.add("hidden");
      selection = null;
      render();
      return;
    }
    if (titleOpen) {
      if (key === "enter" || key === " ") startGame();
      return;
    }
    if (endOpen) {
      if (key === "enter" || key === "r" || key === " ") startGame();
      return;
    }
    if (!canAct()) return;
    if (/^[1-7]$/.test(key)) { onHandCard(Number(key) - 1); return; }
    const laneKeys = { q: 0, w: 1, e: 2 };
    if (key in laneKeys) { summonToLane(laneKeys[key]); return; }
    if (key === " ") { onEndTurn(); return; }
    if (key === "tab" || key === "arrowright" || key === "arrowdown") {
      const targets = currentTargets();
      if (targets.length) { targetCursor = (targetCursor + 1) % targets.length; sound.click(); render(); }
      return;
    }
    if (key === "arrowleft" || key === "arrowup") {
      const targets = currentTargets();
      if (targets.length) { targetCursor = (targetCursor - 1 + targets.length) % targets.length; sound.click(); render(); }
      return;
    }
    if (key === "enter") {
      const targets = currentTargets();
      if (targets.length) strikeTarget(targets[targetCursor % targets.length]);
      else if (selection?.type === "spell") onHandCard(selection.index);
    }
  },
});

function toggleSound() {
  sound.enabled = !sound.enabled;
  $("sound-btn").textContent = sound.enabled ? "♪ Sound on" : "♪ Sound off";
  if (sound.enabled) sound.click();
}

$("play-btn").addEventListener("click", () => startGame());
$("again-btn").addEventListener("click", () => startGame());
$("title-btn").addEventListener("click", () => {
  $("end-screen").classList.add("hidden");
  $("title-screen").classList.remove("hidden");
  showTitleCards();
});
$("end-turn").addEventListener("click", onEndTurn);
$("restart-btn").addEventListener("click", () => { if (!state.busy) startGame(); });
$("sound-btn").addEventListener("click", toggleSound);
$("help-btn").addEventListener("click", () => $("help-screen").classList.remove("hidden"));
$("help-close").addEventListener("click", () => $("help-screen").classList.add("hidden"));
document.querySelectorAll("[data-difficulty]").forEach((button) => {
  button.classList.toggle("chosen", button.dataset.difficulty === difficulty);
  button.addEventListener("click", () => {
    difficulty = button.dataset.difficulty;
    document.querySelectorAll("[data-difficulty]").forEach((b) => b.classList.toggle("chosen", b === button));
    sound.select();
  });
});

// ---------- boot / screenshot staging ----------
showTitleCards();
const shot = params.get("shot");
if (shot === "table" || shot === "title") {
  stagedView = stageTableScene(state);
  selection = state.selection;
  if (shot === "table") $("title-screen").classList.add("hidden");
  render();
} else if (shot === "victory" || shot === "defeat") {
  stagedView = stageEndScene(state, shot === "victory" ? "player" : "enemy");
  $("title-screen").classList.add("hidden");
  render();
  showEndScreen();
} else {
  render();
}

// A small handle for automated play-testing.
window.__emberfall = {
  get state() { return state; },
  startGame, onHandCard, summonToLane, onBoardCard, onHero, onEndTurn,
};
