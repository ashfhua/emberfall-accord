// Emberfall Accord — card faces: hand-drawn SVG art, frames and readable stats.

import { ELEMENTS, cardDef } from "./cards.js";
import { effectiveAtk } from "./rules.js";

const SKIES = {
  ember: ["#ffd98a", "#e86a1e", "#7a2408"],
  tide: ["#bfe9ff", "#2f8fd1", "#0a2c52"],
  grove: ["#d8f7c9", "#4fae62", "#103d22"],
  storm: ["#e6deff", "#7a5fd0", "#241452"],
};

// Flat geometric silhouettes, one per card, drawn over an elemental sky.
const SILHOUETTES = {
  fox: `<polygon points="38,96 78,66 118,70 142,50 150,72 128,86 138,104 104,100 96,116 82,100 54,108" fill="#3a1406"/><polygon points="142,50 158,30 162,58" fill="#3a1406"/><polygon points="38,96 14,74 30,112" fill="#571f08"/><circle cx="146" cy="64" r="4" fill="#ffd98a"/>`,
  imp: `<circle cx="100" cy="74" r="34" fill="#3a1406"/><polygon points="74,52 58,22 88,40" fill="#571f08"/><polygon points="126,52 142,22 112,40" fill="#571f08"/><polygon points="70,104 130,104 118,124 82,124" fill="#3a1406"/><circle cx="88" cy="70" r="5" fill="#ffd98a"/><circle cx="112" cy="70" r="5" fill="#ffd98a"/><path d="M86 90 Q100 100 114 90" stroke="#ffd98a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  sprite: `<path d="M100 22 C122 52 134 70 134 90 a34 30 0 1 1 -68 0 C66 70 78 52 100 22Z" fill="#0a2c52"/><polygon points="68,66 34,44 44,84" fill="#bfe9ff" opacity=".85"/><polygon points="132,66 166,44 156,84" fill="#bfe9ff" opacity=".85"/><circle cx="88" cy="88" r="5" fill="#bfe9ff"/><circle cx="112" cy="88" r="5" fill="#bfe9ff"/><path d="M88 104 Q100 112 112 104" stroke="#bfe9ff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  pup: `<polygon points="44,92 84,64 126,66 148,48 156,74 132,88 140,110 108,104 100,120 86,104 56,112" fill="#103d22"/><polygon points="148,48 142,26 162,44" fill="#103d22"/><path d="M46 90 Q22 78 26 58" stroke="#103d22" stroke-width="11" fill="none" stroke-linecap="round"/><circle cx="146" cy="64" r="4" fill="#d8f7c9"/><polygon points="70,66 62,44 84,58" fill="#2e8b4f"/><polygon points="104,64 100,40 120,56" fill="#2e8b4f"/>`,
  sparrow: `<polygon points="52,88 104,52 150,66 118,84 138,104 92,100 70,116" fill="#241452"/><polygon points="96,60 70,18 128,34" fill="#3b2a78"/><polygon points="150,66 178,58 156,80" fill="#241452"/><circle cx="140" cy="66" r="4.5" fill="#e6deff"/><path d="M60 108 l-16 14 M84 110 l-8 16" stroke="#241452" stroke-width="6" stroke-linecap="round"/>`,
  kelp: `<path d="M62 126 C48 92 76 70 60 34" stroke="#0a2c52" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M100 128 C88 88 116 66 100 24" stroke="#0d3d6e" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M138 126 C126 94 152 72 140 38" stroke="#0a2c52" stroke-width="15" fill="none" stroke-linecap="round"/><circle cx="92" cy="58" r="5" fill="#bfe9ff"/><circle cx="110" cy="58" r="5" fill="#bfe9ff"/><ellipse cx="70" cy="86" rx="15" ry="8" fill="#2f8fd1" transform="rotate(-32 70 86)"/><ellipse cx="132" cy="80" rx="15" ry="8" fill="#2f8fd1" transform="rotate(30 132 80)"/>`,
  knight: `<polygon points="100,16 128,34 124,74 100,88 76,74 72,34" fill="#3a1406"/><rect x="84" y="48" width="32" height="7" rx="3.5" fill="#ffd98a"/><polygon points="100,16 100,4 126,12 102,22" fill="#c2511a"/><polygon points="58,70 92,62 92,112 58,122" fill="#571f08"/><polygon points="142,70 108,62 108,112 142,122" fill="#571f08"/><polygon points="100,88 116,104 100,126 84,104" fill="#ffd98a"/>`,
  stag: `<polygon points="40,96 84,68 124,70 146,46 156,70 132,84 140,110 108,102 98,120 84,102 54,112" fill="#103d22"/><path d="M146 48 L138 20 M146 48 L162 24 M140 34 L124 26 M156 36 L172 34" stroke="#103d22" stroke-width="6" stroke-linecap="round"/><circle cx="148" cy="60" r="4" fill="#d8f7c9"/><polygon points="66,70 58,48 80,60" fill="#2e8b4f"/>`,
  serpent: `<path d="M28 108 C66 108 60 66 98 66 C136 66 128 30 162 30" stroke="#0a2c52" stroke-width="21" fill="none" stroke-linecap="round"/><polygon points="162,14 186,32 160,48 148,30" fill="#0a2c52"/><circle cx="166" cy="30" r="4.5" fill="#bfe9ff"/><path d="M52 96 q10 -14 22 -4 M104 54 q12 -12 24 -2" stroke="#bfe9ff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  golem: `<polygon points="62,44 138,44 148,124 52,124" fill="#103d22"/><polygon points="76,20 124,20 132,46 68,46" fill="#1d5c34"/><circle cx="88" cy="34" r="5" fill="#d8f7c9"/><circle cx="112" cy="34" r="5" fill="#d8f7c9"/><polygon points="40,58 62,52 58,108 34,112" fill="#103d22"/><polygon points="160,58 138,52 142,108 166,112" fill="#103d22"/><path d="M74 78 h52 M84 100 h32" stroke="#4fae62" stroke-width="6" stroke-linecap="round"/>`,
  roc: `<polygon points="100,58 30,20 44,74 78,76 62,116 100,96 138,116 122,76 156,74 170,20" fill="#3a1406"/><circle cx="100" cy="52" r="17" fill="#571f08"/><polygon points="100,58 88,74 112,74" fill="#ffd98a"/><circle cx="94" cy="48" r="3.6" fill="#ffd98a"/><circle cx="106" cy="48" r="3.6" fill="#ffd98a"/>`,
  herald: `<polygon points="100,34 132,124 68,124" fill="#241452"/><circle cx="100" cy="30" r="16" fill="#3b2a78"/><polygon points="100,8 112,28 88,28" fill="#e6deff"/><path d="M140 124 L150 36" stroke="#241452" stroke-width="7" stroke-linecap="round"/><polygon points="150,14 160,34 140,34" fill="#ffd98a"/><circle cx="94" cy="30" r="3.4" fill="#e6deff"/><circle cx="106" cy="30" r="3.4" fill="#e6deff"/>`,
  titan: `<polygon points="88,124 94,66 70,40 92,52 100,26 110,52 132,38 108,66 114,124" fill="#103d22"/><circle cx="100" cy="34" r="30" fill="#1d5c34"/><circle cx="72" cy="48" r="20" fill="#2e8b4f"/><circle cx="130" cy="46" r="21" fill="#2e8b4f"/><circle cx="92" cy="82" r="4.5" fill="#d8f7c9"/><circle cx="110" cy="82" r="4.5" fill="#d8f7c9"/><path d="M88 100 Q101 108 114 100" stroke="#d8f7c9" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  wyrm: `<path d="M16 112 C44 74 66 112 94 82 C118 56 132 92 152 62" stroke="#0a2c52" stroke-width="23" fill="none" stroke-linecap="round"/><polygon points="152,40 184,58 154,82 140,60" fill="#0a2c52"/><circle cx="162" cy="58" r="5" fill="#bfe9ff"/><polygon points="52,76 42,50 68,66" fill="#2f8fd1"/><polygon points="104,70 96,44 120,58" fill="#2f8fd1"/><path d="M8 124 q18 -10 36 0 q18 10 36 0 q18 -10 36 0 q18 10 36 0 q18 -10 36 0" stroke="#bfe9ff" stroke-width="5" fill="none"/>`,
  dragon: `<polygon points="62,104 92,58 128,54 158,34 164,60 140,74 148,106 112,96 100,118 84,98" fill="#3a1406"/><polygon points="92,58 52,14 116,26" fill="#7a2408"/><polygon points="158,34 176,14 178,46" fill="#3a1406"/><circle cx="156" cy="52" r="4.5" fill="#ffd98a"/><path d="M64 102 Q34 104 26 82" stroke="#3a1406" stroke-width="12" fill="none" stroke-linecap="round"/><polygon points="26,82 10,66 38,64" fill="#c2511a"/>`,
  spark: `<polygon points="112,8 58,76 94,76 78,124 146,52 106,52" fill="#fff3cf" stroke="#b3540e" stroke-width="5" stroke-linejoin="round"/><circle cx="52" cy="34" r="6" fill="#ffd98a"/><circle cx="156" cy="96" r="7" fill="#ffd98a"/><circle cx="164" cy="30" r="4.5" fill="#fff3cf"/>`,
  mercy: `<path d="M100 108 C56 82 44 58 58 40 C70 25 94 30 100 48 C106 30 130 25 142 40 C156 58 144 82 100 108Z" fill="#ff8fa3" stroke="#0a2c52" stroke-width="5"/><path d="M14 118 q20 -12 40 0 q20 12 40 0 q20 -12 40 0 q20 12 40 0" stroke="#bfe9ff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  dawn: `<circle cx="100" cy="86" r="34" fill="#ffd98a" stroke="#7a4a08" stroke-width="5"/><path d="M100 22 v-12 M52 40 L42 28 M148 40 l10 -12 M30 86 H16 M184 86 h-14" stroke="#ffd98a" stroke-width="8" stroke-linecap="round"/><path d="M8 122 h184" stroke="#241452" stroke-width="9" stroke-linecap="round"/><path d="M40 122 q30 -22 60 0 q30 -22 60 0" fill="#3b2a78"/>`,
  volley: `<path d="M34 118 L84 40 M84 118 L116 34 M134 118 L152 44" stroke="#103d22" stroke-width="9" stroke-linecap="round"/><polygon points="84,22 96,46 70,44" fill="#d8f7c9"/><polygon points="118,16 128,42 104,38" fill="#d8f7c9"/><polygon points="156,26 162,52 140,46" fill="#d8f7c9"/><polygon points="52,84 34,66 62,64" fill="#2e8b4f"/><polygon points="102,80 86,60 114,60" fill="#2e8b4f"/>`,
  quake: `<path d="M100 10 L88 48 L112 66 L92 96 L106 126" stroke="#103d22" stroke-width="9" fill="none" stroke-linejoin="round"/><path d="M92 66 L48 84 M104 72 L152 60 M94 98 L56 118" stroke="#1d5c34" stroke-width="7" fill="none" stroke-linecap="round"/><polygon points="30,124 62,96 84,124" fill="#103d22"/><polygon points="122,124 152,92 178,124" fill="#103d22"/>`,
};

export function artSvg(cardId) {
  const def = cardDef(cardId);
  const [light, mid, dark] = SKIES[def.element];
  const glyph = ELEMENTS[def.element].icon;
  return `<svg viewBox="0 0 200 130" role="img" aria-label="${def.name} artwork">
    <defs><linearGradient id="sky-${cardId}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${light}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${dark}"/>
    </linearGradient></defs>
    <rect width="200" height="130" fill="url(#sky-${cardId})"/>
    <circle cx="164" cy="28" r="17" fill="#ffffff" opacity=".5"/>
    <text x="18" y="38" font-size="30" fill="#ffffff" opacity=".55" font-family="Georgia, serif">${glyph}</text>
    <polygon points="0,130 52,96 104,118 150,92 200,116 200,130" fill="${dark}" opacity=".55"/>
    ${SILHOUETTES[def.art] ?? ""}
  </svg>`;
}

function keywordLine(def) {
  if (def.kind === "spell") return `${ELEMENTS[def.element].label} spell`;
  const words = (def.keywords ?? []).map((k) => k[0].toUpperCase() + k.slice(1));
  return `${ELEMENTS[def.element].label} creature${words.length ? " · " + words.join(" · ") : ""}`;
}

// Builds one card face. On the board, pass the lane so affinity ATK shows buffed.
export function cardElement(inst, { lane = null } = {}) {
  const def = cardDef(inst.cardId);
  const el = document.createElement("article");
  el.className = `card ${def.element} ${def.kind}`;
  el.dataset.uid = String(inst.uid);
  el.dataset.cardId = inst.cardId;
  const atk = lane === null ? def.atk : effectiveAtk(inst, lane);
  const buffed = lane !== null && def.kind === "creature" && atk > def.atk;
  el.innerHTML = `
    <div class="cost" title="Energy cost">${def.cost}</div>
    <div class="element" title="${ELEMENTS[def.element].label}">${ELEMENTS[def.element].icon}</div>
    <div class="art">${artSvg(inst.cardId)}</div>
    ${inst.shield ? `<div class="shield-badge" title="Shield: blocks the first hit">SHIELD</div>` : ""}
    <div class="name">${def.name}</div>
    <div class="kind">${keywordLine(def)}</div>
    <div class="rules"><span>${def.text}</span></div>
    ${def.kind === "creature" ? `
      <div class="atk ${buffed ? "buffed" : ""}" title="Attack${buffed ? " (lane bonus +1)" : ""}"><small>⚔</small>${atk}</div>
      <div class="hp ${inst.hp < inst.maxHp ? "hurt" : ""}" title="Health"><small>♥</small>${inst.hp}</div>` : ""}
  `;
  return el;
}

export function cardBackElement() {
  const el = document.createElement("div");
  el.className = "card-back";
  el.textContent = "☾";
  return el;
}
