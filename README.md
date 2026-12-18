# Emberfall Accord

A complete, original lane-duel card game that plays offline in a desktop browser.
You are the **Warden of Dawn**; across three elemental lanes sits the **Keeper of Ash**.
Summon creatures, match them to their home lane for **+1 ATK**, break through Guards
and Shields, and reduce the Keeper from ♥ 24 to ♥ 0 before your own light goes out.

![The table](screenshots/1-table.svg)

## Play it

Open `game/index.html` in desktop Chrome, or serve it:

```sh
node serve.ts        # then open http://localhost:8080
```

No network requests, no build step, no external assets — art is inline SVG,
sound is synthesized with WebAudio.

- **Mouse:** click a card in your hand, then a glowing lane or a red target.
- **Keyboard:** `1–7` pick a card, `Q W E` choose a lane, `Tab` + `Enter` aim attacks
  and spells, `Space` ends the turn, `H` help, `M` mute, `Esc` cancels.
- **Difficulty:** Casual, Keeper or Ashlord on the title screen.

## The duel

- Energy grows from 3 to 7 over the rounds; both duelists draw from the same
  24-card recipe of 15 creatures and 5 spells.
- Elements are told apart by colour **and** shape: Ember ▲, Tide ●, Grove ◆, Storm ✦.
  Storm creatures gain +1 ATK in any lane.
- Keywords: **Guard** (must be attacked first), **Swift** (attacks at once),
  **Shield** (blocks the first hit), **Mend**, **Surge** and **Draw** on play.
- The Keeper AI values lane affinity, guards its hero, removes threats,
  trades profitably and goes for lethal when it sees it.
- Empty deck? Each draw then costs 1, 2, 3… ♥ of fatigue.

## Layout

- `game/index.html` — the table, sidebar and screens
- `game/css/` — `base.css` (table), `cards.css` (card faces), `screens.css` (title/end/help)
- `game/src/cards.js` — the card catalogue and deck recipe
- `game/src/state.js` — heroes, decks, hands, boards
- `game/src/rules.js` — energy, summoning, spells, combat, winning
- `game/src/ai.js` — the Keeper of Ash's decisions
- `game/src/card-view.js` — SVG card art and faces
- `game/src/render.js` — rendering the table
- `game/src/effects.js` / `game/src/sound.js` — particles, floaters, synth sounds
- `game/src/input.js` / `game/src/main.js` — input and the turn controller
- `game/src/shots.js` — staged screenshot scenes (`?shot=table|title|victory|defeat`)
- `main.ts` — hands the game in: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — four real renders (SVG-wrapped for GitHub): the table, the title, victory and defeat

## Hand-in check

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Built for make.fun's “Make the best card game” bounty.
