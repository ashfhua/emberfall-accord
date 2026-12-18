// Emberfall Accord — the card catalogue: every creature and spell in the duel.
// Elements are told apart by colour AND shape: ember ▲, tide ●, grove ◆, storm ✦.

export const ELEMENTS = {
  ember: { icon: "▲", label: "Ember", lane: 0 },
  tide: { icon: "●", label: "Tide", lane: 1 },
  grove: { icon: "◆", label: "Grove", lane: 2 },
  storm: { icon: "✦", label: "Storm", lane: -1 }, // storm gains +1 ATK in any lane
};

export const LANES = [
  { element: "ember", name: "Ember Lane" },
  { element: "tide", name: "Tide Lane" },
  { element: "grove", name: "Grove Lane" },
];

// kind: "creature" | "spell"
// keywords: guard, swift, shield; on-play: mend / surge / draw amounts.
// spell effect: damage (target any), heal-draw, volley (all enemy creatures),
//               draw (cards), smite (big damage, target any)
export const CARDS = {
  emberFox: {
    name: "Ember Fox", kind: "creature", element: "ember", cost: 1, atk: 2, hp: 1,
    keywords: ["swift"], art: "fox",
    text: "<b>Swift.</b> Attacks the turn it is played.",
  },
  cinderImp: {
    name: "Cinder Imp", kind: "creature", element: "ember", cost: 1, atk: 1, hp: 2,
    keywords: [], surge: 1, art: "imp",
    text: "<b>Surge 1.</b> Burns the enemy hero for 1.",
  },
  tideSprite: {
    name: "Tide Sprite", kind: "creature", element: "tide", cost: 1, atk: 1, hp: 3,
    keywords: [], mend: 2, art: "sprite",
    text: "<b>Mend 2.</b> Heals your hero for 2.",
  },
  bramblePup: {
    name: "Bramble Pup", kind: "creature", element: "grove", cost: 2, atk: 2, hp: 3,
    keywords: ["guard"], art: "pup",
    text: "<b>Guard.</b> Enemies must attack it first.",
  },
  stormSparrow: {
    name: "Storm Sparrow", kind: "creature", element: "storm", cost: 2, atk: 3, hp: 2,
    keywords: ["swift"], art: "sparrow",
    text: "<b>Swift.</b> +1 ATK in any lane.",
  },
  kelpGuardian: {
    name: "Kelp Guardian", kind: "creature", element: "tide", cost: 2, atk: 1, hp: 5,
    keywords: ["guard"], art: "kelp",
    text: "<b>Guard.</b> A wall of living kelp.",
  },
  ashKnight: {
    name: "Ash Knight", kind: "creature", element: "ember", cost: 3, atk: 3, hp: 4,
    keywords: ["shield"], art: "knight",
    text: "<b>Shield.</b> Blocks the first hit it takes.",
  },
  groveStag: {
    name: "Grove Stag", kind: "creature", element: "grove", cost: 3, atk: 4, hp: 3,
    keywords: [], mend: 3, art: "stag",
    text: "<b>Mend 3.</b> Heals your hero for 3.",
  },
  mistSerpent: {
    name: "Mist Serpent", kind: "creature", element: "tide", cost: 3, atk: 4, hp: 2,
    keywords: ["swift"], art: "serpent",
    text: "<b>Swift.</b> Strikes out of the fog.",
  },
  basaltGolem: {
    name: "Basalt Golem", kind: "creature", element: "grove", cost: 4, atk: 3, hp: 7,
    keywords: ["guard"], art: "golem",
    text: "<b>Guard.</b> Slow, patient, immovable.",
  },
  cinderRoc: {
    name: "Cinder Roc", kind: "creature", element: "ember", cost: 4, atk: 5, hp: 3,
    keywords: [], surge: 2, art: "roc",
    text: "<b>Surge 2.</b> Burns the enemy hero for 2.",
  },
  galeHerald: {
    name: "Gale Herald", kind: "creature", element: "storm", cost: 4, atk: 4, hp: 5,
    keywords: [], draw: 1, art: "herald",
    text: "<b>Draw 1.</b> +1 ATK in any lane.",
  },
  oldrootTitan: {
    name: "Oldroot Titan", kind: "creature", element: "grove", cost: 5, atk: 6, hp: 7,
    keywords: ["guard"], art: "titan",
    text: "<b>Guard.</b> The forest, standing up.",
  },
  deepcurrentWyrm: {
    name: "Deepcurrent Wyrm", kind: "creature", element: "tide", cost: 5, atk: 7, hp: 5,
    keywords: [], art: "wyrm",
    text: "It surfaces once. That is enough.",
  },
  emberfallDragon: {
    name: "Emberfall Dragon", kind: "creature", element: "ember", cost: 6, atk: 8, hp: 6,
    keywords: ["shield"], surge: 2, art: "dragon",
    text: "<b>Shield. Surge 2</b> to the enemy hero.",
  },
  kindledSpark: {
    name: "Kindled Spark", kind: "spell", element: "ember", cost: 1,
    effect: "damage", amount: 2, target: "any", art: "spark",
    text: "Deal <b>2 damage</b> to any creature or hero.",
  },
  tidesMercy: {
    name: "Tide's Mercy", kind: "spell", element: "tide", cost: 2,
    effect: "heal-draw", amount: 4, art: "mercy",
    text: "Heal your hero for <b>4</b>. Draw a card.",
  },
  secondDawn: {
    name: "Second Dawn", kind: "spell", element: "storm", cost: 2,
    effect: "draw", amount: 2, art: "dawn",
    text: "Draw <b>2 cards</b>.",
  },
  thornVolley: {
    name: "Thorn Volley", kind: "spell", element: "grove", cost: 3,
    effect: "volley", amount: 2, art: "volley",
    text: "Deal <b>2 damage</b> to every enemy creature.",
  },
  rootquake: {
    name: "Rootquake", kind: "spell", element: "grove", cost: 4,
    effect: "damage", amount: 5, target: "any", art: "quake",
    text: "Deal <b>5 damage</b> to any creature or hero.",
  },
};

// One shared 24-card deck recipe for both duelists: cheap openers in pairs,
// finishers as singletons, so every hand asks a real question.
export const DECK_RECIPE = [
  "emberFox", "emberFox", "cinderImp", "tideSprite", "tideSprite",
  "bramblePup", "stormSparrow", "kelpGuardian", "kelpGuardian",
  "ashKnight", "groveStag", "mistSerpent", "kindledSpark", "kindledSpark",
  "tidesMercy", "secondDawn", "basaltGolem", "cinderRoc", "galeHerald",
  "thornVolley", "oldrootTitan", "deepcurrentWyrm", "rootquake", "emberfallDragon",
];

export function cardDef(cardId) {
  return CARDS[cardId];
}

export function laneBonus(cardId, laneIndex) {
  const element = CARDS[cardId].element;
  if (element === "storm") return 1;
  return ELEMENTS[element].lane === laneIndex ? 1 : 0;
}
