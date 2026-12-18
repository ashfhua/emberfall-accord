// Emberfall Accord — the Keeper of Ash: a readable, counterable opponent.
// It values lane affinity, guards its hero, removes threats and smells lethal.

import { cardDef, laneBonus } from "./cards.js";
import { effectiveAtk, hasKeyword, legalAttackTargets } from "./rules.js";
import { DIFFICULTIES, boardCreatures } from "./state.js";

function creatureValue(inst, lane = 0) {
  const def = cardDef(inst.cardId);
  let value = effectiveAtk(inst, lane) * 1.25 + inst.hp;
  if (hasKeyword(inst, "guard")) value += 1.6;
  if (hasKeyword(inst, "swift")) value += 1.1;
  if (inst.shield) value += 1.4;
  value += (def.mend ?? 0) * 0.55 + (def.surge ?? 0) * 0.9 + (def.draw ?? 0) * 1.6;
  return value;
}

function bestLaneFor(state, inst) {
  const enemy = state.enemy;
  let best = null;
  for (let lane = 0; lane < 3; lane++) {
    if (enemy.board[lane]) continue;
    let score = laneBonus(inst.cardId, lane) * 2.2;
    const opposite = state.player.board[lane];
    if (hasKeyword(inst, "guard") && opposite) score += effectiveAtk(opposite, lane) * 0.8;
    if (!opposite) score += 0.7; // an open lane threatens the hero next turn
    if (opposite && effectiveAtk(inst, lane) >= opposite.hp) score += 1.2;
    if (!best || score > best.score) best = { lane, score };
  }
  return best;
}

function affordablePlays(state) {
  const plays = [];
  state.enemy.hand.forEach((inst, handIndex) => {
    const def = cardDef(inst.cardId);
    if (def.cost > state.enemy.energy) return;
    if (def.kind === "creature") {
      const spot = bestLaneFor(state, inst);
      if (spot) plays.push({ kind: "play", handIndex, lane: spot.lane, score: creatureValue(inst, spot.lane) - def.cost * 1.15 + spot.score * 0.4 });
    }
  });
  return plays.sort((a, b) => b.score - a.score);
}

function spellPlay(state) {
  const enemy = state.enemy;
  const playerCreatures = boardCreatures(state.player);
  let best = null;
  enemy.hand.forEach((inst, handIndex) => {
    const def = cardDef(inst.cardId);
    if (def.kind !== "spell" || def.cost > enemy.energy) return;
    const consider = (score, target = null) => {
      if (!best || score > best.score) best = { kind: "spell", handIndex, target, score };
    };
    if (def.effect === "damage") {
      if (state.player.hp <= def.amount) consider(100, { side: "player", lane: null, hero: true });
      for (const { inst: foe, lane } of playerCreatures) {
        if (foe.shield) continue;
        if (def.amount >= foe.hp) consider(creatureValue(foe, lane) * 0.95 - def.cost, { side: "player", lane, hero: false });
        else if (effectiveAtk(foe, lane) >= 5) consider(2.2, { side: "player", lane, hero: false });
      }
      if (state.player.hp <= 9) consider(3.4, { side: "player", lane: null, hero: true });
    } else if (def.effect === "volley") {
      const kills = playerCreatures.filter(({ inst: foe }) => !foe.shield && foe.hp <= def.amount);
      const hurt = playerCreatures.length;
      if (kills.length >= 2) consider(6 + kills.length * 2);
      else if (kills.length === 1 && hurt >= 2) consider(4.2);
    } else if (def.effect === "heal-draw") {
      if (enemy.hp <= enemy.maxHp - 6) consider(3.8);
      else if (enemy.hand.length <= 2) consider(2.4);
    } else if (def.effect === "draw") {
      if (enemy.hand.length <= 3) consider(3.1);
    }
  });
  return best && best.score > 1.6 ? best : null;
}

function attackPlay(state) {
  const ready = boardCreatures(state.enemy).filter(({ inst }) => inst.ready && !inst.exhausted);
  if (ready.length === 0) return null;
  const targets = legalAttackTargets(state, "enemy");
  const faceOpen = targets.some((t) => t.hero);
  const totalFace = ready.reduce((sum, { inst, lane }) => sum + effectiveAtk(inst, lane), 0);
  let best = null;
  for (const { inst, lane } of ready) {
    const atk = effectiveAtk(inst, lane);
    for (const target of targets) {
      let score;
      if (target.hero) {
        score = atk * 1.15 + (state.player.hp <= 12 ? 2.4 : 0);
        if (faceOpen && totalFace >= state.player.hp) score += 60; // lethal: go face
      } else {
        const defender = state.player.board[target.lane];
        const defAtk = effectiveAtk(defender, target.lane);
        const kills = !defender.shield && atk >= defender.hp;
        const dies = !inst.shield && defAtk >= inst.hp;
        score = (kills ? creatureValue(defender, target.lane) * 0.92 : atk * 0.55)
          - (dies ? creatureValue(inst, lane) * 0.82 : 0)
          + (hasKeyword(defender, "guard") ? 1.5 : 0);
        if (state.enemy.hp <= 9 && defAtk >= 3) score += 2.6; // defend the hero
      }
      if (!best || score > best.score) best = { kind: "attack", lane, target, score };
    }
  }
  return best;
}

function blunderPlay(state) {
  const options = [...affordablePlays(state)];
  const atk = attackPlay(state);
  if (atk) options.push(atk);
  const spell = spellPlay(state);
  if (spell) options.push(spell);
  if (options.length === 0) return null;
  return options[Math.floor(state.rng() * options.length)];
}

// One decision at a time, so the controller can animate each step of the turn.
export function nextEnemyAction(state) {
  if (state.winner || state.turn !== "enemy") return null;
  const blunder = DIFFICULTIES[state.difficulty]?.blunder ?? 0;
  if (state.rng() < blunder) return blunderPlay(state);

  const spell = spellPlay(state);
  if (spell && spell.score >= 50) return spell; // lethal burn first
  const plays = affordablePlays(state);
  if (plays.length > 0 && plays[0].score > -0.5) return plays[0];
  if (spell) return spell;
  const attack = attackPlay(state);
  if (attack) return attack;
  // Nothing to fight with: spend leftover energy on card draw / mending.
  const leftover = state.enemy.hand.findIndex((inst) => {
    const def = cardDef(inst.cardId);
    return def.kind === "spell" && def.cost <= state.enemy.energy && !def.target;
  });
  if (leftover >= 0) return { kind: "spell", handIndex: leftover, target: null };
  return null;
}
