// Emberfall Accord — rendering the table: heroes, lanes, hands, log and hints.

import { cardDef } from "./cards.js";
import { cardBackElement, cardElement } from "./card-view.js";

const $ = (id) => document.getElementById(id);

export class TableView {
  constructor() {
    this.stage = $("stage");
    this.enemyHand = $("enemy-hand");
    this.playerHand = $("player-hand");
    this.log = $("log");
    this.hint = $("hint-bar");
    this.endTurn = $("end-turn");
    this.slots = [...document.querySelectorAll(".slot")];
  }

  render(state, view = {}) {
    this.#renderHero(state, "enemy");
    this.#renderHero(state, "player");
    $("round-label").textContent = `ROUND ${state.round}`;
    $("turn-label").textContent = state.winner
      ? (state.winner === "player" ? "Victory!" : "Defeat")
      : state.turn === "player" ? "Your turn" : "Keeper's turn";
    this.endTurn.disabled = !(state.turn === "player" && !state.busy && !state.winner);
    this.hint.textContent = view.hint ?? "";
    this.hint.style.display = view.hint ? "" : "none";
    this.#renderEnemyHand(state);
    this.#renderBoard(state, view);
    this.#renderPlayerHand(state, view);
    this.#renderLog(state);
    this.#renderTargeting(state, view);
  }

  #renderHero(state, side) {
    const hero = state[side];
    const hp = $(`${side}-hp`);
    hp.textContent = `♥ ${hero.hp}`;
    hp.classList.toggle("low", hero.hp <= 7);
    $(`${side}-piles`).textContent = `Deck ${hero.deck.length} · Hand ${hero.hand.length}`;
    const row = $(`${side}-energy`);
    row.innerHTML = "";
    for (let i = 0; i < hero.maxEnergy; i++) {
      const gem = document.createElement("span");
      gem.className = "gem" + (i < hero.energy ? "" : " spent");
      row.append(gem);
    }
    const label = document.createElement("span");
    label.className = "energy-text";
    label.textContent = `${hero.energy}/${hero.maxEnergy}`;
    row.append(label);
  }

  #renderEnemyHand(state) {
    this.enemyHand.innerHTML = "";
    const n = state.enemy.hand.length;
    state.enemy.hand.forEach((_, i) => {
      const back = cardBackElement();
      const offset = i - (n - 1) / 2;
      back.style.transform = `rotate(${offset * 5}deg) translateY(${Math.abs(offset) * 5}px)`;
      this.enemyHand.append(back);
    });
  }

  #renderBoard(state, view) {
    for (const slot of this.slots) {
      const side = slot.dataset.side;
      const lane = Number(slot.dataset.lane);
      const inst = state[side].board[lane];
      slot.innerHTML = "";
      slot.classList.toggle("drop-ok", Boolean(view.dropLanes?.includes(lane) && side === "player"));
      if (!inst) continue;
      const card = cardElement(inst, { lane });
      if (inst.justDealt) card.classList.add("dealt");
      const mine = side === "player" && state.turn === "player" && !state.busy && !state.winner;
      if (mine && inst.ready && !inst.exhausted) card.classList.add("ready");
      if (mine && inst.exhausted) card.classList.add("exhausted");
      if (mine && !inst.ready && !inst.exhausted) {
        card.classList.add("sleeping");
        const zzz = document.createElement("span");
        zzz.className = "zzz";
        zzz.textContent = "z z";
        card.append(zzz);
      }
      if (view.selection?.type === "board" && side === "player" && view.selection.lane === lane) {
        card.classList.add("attacker");
      }
      const targeted = (view.targets ?? []).some((t) => !t.hero && t.side === side && t.lane === lane);
      if (targeted) card.classList.add("targetable");
      card.dataset.side = side;
      card.dataset.lane = String(lane);
      slot.append(card);
    }
  }

  #renderPlayerHand(state, view) {
    this.playerHand.innerHTML = "";
    const n = state.player.hand.length;
    state.player.hand.forEach((inst, i) => {
      const def = cardDef(inst.cardId);
      const card = cardElement(inst);
      const offset = i - (n - 1) / 2;
      card.style.transform = `rotate(${offset * 4.2}deg) translateY(${Math.abs(offset) * Math.abs(offset) * 3.4}px)`;
      card.style.zIndex = String(10 + i);
      if (def.cost > state.player.energy || state.turn !== "player") card.classList.add("unaffordable");
      if (view.selection?.type === "hand" && view.selection.index === i) card.classList.add("selected");
      card.dataset.handIndex = String(i);
      const key = document.createElement("span");
      key.className = "key-hint";
      key.textContent = String(i + 1);
      card.append(key);
      this.playerHand.append(card);
    });
  }

  #renderLog(state) {
    const lines = state.log.slice(-5);
    this.log.innerHTML = lines
      .map((entry, i) => `<p class="${entry.tone} ${i === lines.length - 1 ? "fresh" : ""}">${entry.text}</p>`)
      .join("");
  }

  #renderTargeting(state, view) {
    for (const side of ["enemy", "player"]) {
      const panel = $(`${side}-panel`);
      const heroTarget = (view.targets ?? []).some((t) => t.hero && t.side === side);
      panel.classList.toggle("targetable", heroTarget && side === "enemy");
      panel.classList.toggle("healable", heroTarget && side === "player");
    }
  }

  // Centre of an element in unscaled stage coordinates (for floaters/bursts).
  centerOf(el) {
    if (!el) return { x: 640, y: 400 };
    const stageRect = this.stage.getBoundingClientRect();
    const rect = el.getBoundingClientRect();
    const scale = stageRect.width / 1280;
    return {
      x: (rect.left + rect.width / 2 - stageRect.left) / scale,
      y: (rect.top + rect.height / 2 - stageRect.top) / scale,
    };
  }

  slotCard(side, lane) {
    return this.stage.querySelector(`.slot[data-side="${side}"][data-lane="${lane}"] .card`);
  }

  heroPanel(side) {
    return $(`${side}-panel`);
  }
}
