// Emberfall Accord — hand-in program (Node 22, standard library only).
//
// The game itself is the static site under game/ (open game/index.html in a
// desktop browser, or run `node serve.ts`). This program copies game/ and
// screenshots/ into the grader's /output and writes /output/dossier.json with
// the vendored make.fun library, exactly as the competition requires.
// Locally, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The gate's caps: dossier text, screenshot count/size, and the game tree.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(root, name);
  if (!existsSync(from)) throw new Error(`${name}/ is missing beside main.ts`);
  cpSync(from, join(output, name), { recursive: true });
}

mkdirSync(output, { recursive: true });
copyTree("game");
copyTree("screenshots");

try {
  const dossier = buildDossier(output, caps);
  writeFileSync(join(output, "dossier.json"), dossier);
  console.log(`Emberfall Accord handed in: dossier.json (${dossier.length} bytes) written to ${output}`);
} catch (error) {
  console.error(`main.ts: no dossier.json written: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
