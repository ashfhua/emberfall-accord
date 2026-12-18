// Emberfall Accord — the rules: energy, summoning, spells, combat, winning.
// Every action returns a list of events so the view can animate what happened.

import { cardDef, laneBonus } from "./cards.js";
import { MAX_ENERGY, MAX_HAND, addLog, boardCreatures, makeInstance, otherSide } from "./state.js";

export function effectiveAtk(inst, lane) {
  return inst.atk + laneBonus(inst.cardId, lane);
}

export function hasKeyword(inst, keyword) {
  return (cardDef(inst.cardId).keywords ?? []).includes(keyword);
}

export function drawCards(state, side, count, events = []) {
  const hero = state[side];
  for (let i = 0; i < count; i++) {
    if (hero.deck.length === 0) {
      hero.fatigue += 1;
      addLog(state, `${hero.name}'s deck is empty — fatigue ${hero.fatigue}!`, "bad");
      damageHero(state, side, hero.fatigue, events, "fatigue");
      continue;
    }
    const cardId = hero.deck.pop();
    if (hero.hand.length >= MAX_HAND) {
      addLog(state, `${hero.name}'s hand is full — a card burns away.`, "bad");
      continue;
    }
    hero.hand.push(makeInstance(cardId));
    events.push({ type: "draw", side });
  }
  return events;
}

export function startTurn(state, side) {
  const hero = state[side];
  // Both duelists share the round's energy: 3 in round 1, +1 a round, capped at 7.
  hero.maxEnergy = Math.min(MAX_ENERGY, 2 + state.round);
  hero.energy = hero.maxEnergy;
  for (const { inst } of boardCreatures(hero)) {
    inst.ready = true;
    inst.exhausted = false;
  }
  const events = [];
  if (!(side === "player" && state.round === 1)) drawCards(state, side, 1, events);
  return events;
}

export function damageHero(state, side, amount, events, source = "") {
  if (amount <= 0 || state.winner) return;
  const hero = state[side];
  hero.hp -= amount;
  if (side === "enemy") state.stats.damageDealt += amount;
  events.push({ type: "damage-hero", side, amount, source });
  if (hero.hp <= 0) {
    hero.hp = 0;
    state.winner = otherSide(side);
    events.push({ type: "game-over", winner: state.winner });
  }
}

export function healHero(state, side, amount, events) {
  const hero = state[side];
  const healed = Math.min(amount, hero.maxHp - hero.hp);
  if (healed <= 0) return;
  hero.hp += healed;
  events.push({ type: "heal-hero", side, amount: healed });
}

// Returns true when the creature died. Shield swallows one whole hit.
export function damageCreature(state, side, lane, amount, events) {
  const hero = state[side];
  const inst = hero.board[lane];
  if (!inst || amount <= 0) return false;
  if (inst.shield) {
    inst.shield = false;
    events.push({ type: "shield-pop", side, lane, amount: 0 });
    addLog(state, `${cardDef(inst.cardId).name}'s shield shatters!`);
    return false;
  }
  inst.hp -= amount;
  events.push({ type: "damage-creature", side, lane, amount });
  if (inst.hp <= 0) {
    hero.board[lane] = null;
    if (side === "enemy") state.stats.creaturesSlain += 1;
    events.push({ type: "death", side, lane, name: cardDef(inst.cardId).name });
    addLog(state, `${cardDef(inst.cardId).name} falls.`, side === "enemy" ? "good" : "bad");
    return true;
  }
  return false;
}

export function playCreature(state, side, handIndex, lane) {
  const hero = state[side];
  const inst = hero.hand[handIndex];
  if (!inst || state.winner) return null;
  const def = cardDef(inst.cardId);
  if (def.kind !== "creature" || hero.board[lane] || hero.energy < def.cost) return null;
  hero.energy -= def.cost;
  hero.hand.splice(handIndex, 1);
  inst.ready = hasKeyword(inst, "swift");
  inst.exhausted = false;
  inst.justDealt = true;
  hero.board[lane] = inst;
  if (side === "player") state.stats.cardsPlayed += 1;
  const events = [{ type: "play-creature", side, lane, name: def.name }];
  addLog(state, `${hero.name} summons ${def.name} (${effectiveAtk(inst, lane)}/${inst.hp}).`);
  const foe = otherSide(side);
  if (def.mend) { healHero(state, side, def.mend, events); addLog(state, `${def.name} mends ${hero.name} for ${def.mend}.`, "good"); }
  if (def.surge) { damageHero(state, foe, def.surge, events, "surge"); addLog(state, `${def.name} surges for ${def.surge}!`, side === "player" ? "good" : "bad"); }
  if (def.draw) drawCards(state, side, def.draw, events);
  return events;
}

export function spellNeedsTarget(def) {
  return def.kind === "spell" && def.target === "any";
}

export function castSpell(state, side, handIndex, target = null) {
  const hero = state[side];
  const inst = hero.hand[handIndex];
  if (!inst || state.winner) return null;
  const def = cardDef(inst.cardId);
  if (def.kind !== "spell" || hero.energy < def.cost) return null;
  if (spellNeedsTarget(def) && !target) return null;
  hero.energy -= def.cost;
  hero.hand.splice(handIndex, 1);
  if (side === "player") state.stats.cardsPlayed += 1;
  const events = [{ type: "cast-spell", side, name: def.name, element: def.element }];
  addLog(state, `${hero.name} casts ${def.name}.`);
  const foe = otherSide(side);
  if (def.effect === "damage") {
    if (target.hero) damageHero(state, target.side, def.amount, events, "spell");
    else damageCreature(state, target.side, target.lane, def.amount, events);
  } else if (def.effect === "heal-draw") {
    healHero(state, side, def.amount, events);
    drawCards(state, side, 1, events);
  } else if (def.effect === "draw") {
    drawCards(state, side, def.amount, events);
  } else if (def.effect === "volley") {
    for (let lane = 0; lane < 3; lane++) {
      if (state[foe].board[lane]) damageCreature(state, foe, lane, def.amount, events);
    }
  }
  return events;
}

// Guard creatures must be attacked before anything else on their side.
export function legalAttackTargets(state, side) {
  const foe = otherSide(side);
  const creatures = boardCreatures(state[foe]);
  const guards = creatures.filter(({ inst }) => hasKeyword(inst, "guard"));
  const pool = guards.length > 0 ? guards : creatures;
  const targets = pool.map(({ lane }) => ({ side: foe, lane, hero: false }));
  if (guards.length === 0) targets.push({ side: foe, lane: null, hero: true });
  return targets;
}

export function attack(state, side, lane, target) {
  const hero = state[side];
  const inst = hero.board[lane];
  if (!inst || !inst.ready || inst.exhausted || state.winner) return null;
  const legal = legalAttackTargets(state, side);
  const ok = legal.some((t) => t.side === target.side && t.lane === target.lane && t.hero === target.hero);
  if (!ok) return null;
  inst.ready = false;
  inst.exhausted = true;
  const atk = effectiveAtk(inst, lane);
  const events = [{ type: "attack", side, lane, target, atk }];
  const name = cardDef(inst.cardId).name;
  if (target.hero) {
    addLog(state, `${name} strikes ${state[target.side].name} for ${atk}!`, side === "player" ? "good" : "bad");
    damageHero(state, target.side, atk, events, "attack");
  } else {
    const defender = state[target.side].board[target.lane];
    const defName = cardDef(defender.cardId).name;
    const defAtk = effectiveAtk(defender, target.lane);
    addLog(state, `${name} (${atk}) clashes with ${defName} (${defAtk}).`);
    // Simultaneous damage: work out both results before removing anyone.
    const defenderDies = !defender.shield && defender.hp - atk <= 0;
    const attackerDies = !inst.shield && inst.hp - defAtk <= 0;
    damageCreature(state, target.side, target.lane, atk, events);
    if (defAtk > 0) damageCreature(state, side, lane, defAtk, events);
    void defenderDies; void attackerDies;
  }
  return events;
}

export function endTurn(state) {
  if (state.winner) return [];
  if (state.turn === "player") {
    state.turn = "enemy";
    addLog(state, "— Keeper of Ash takes the table —");
    return startTurn(state, "enemy");
  }
  state.turn = "player";
  state.round += 1;
  addLog(state, `— Round ${state.round}: your move —`, "fresh");
  return startTurn(state, "player");
}
