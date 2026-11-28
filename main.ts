// FridayFinder hand-in. The site is app/: plain static files a browser opens
// at app/index.html (ES modules and CSS, no build step), its 48 deals held in
// its own data file, nothing it runs, styles or shows loaded over the network,
// each deal linking out to its store. This program copies app/ and
// screenshots/ beside it into the output directory and writes
// output/dossier.json, the summary the judge reads (screenshots, first-load
// files and bytes, and source), using the vendored make.fun library.
// vendor/makefun-frontend.ts is the kit's copy, left unchanged: the scorer
// requires dossier.json to be byte for byte what its own copy writes.
//
// Serve the site locally with `node serve.ts`, then open http://localhost:8080.
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const rootDir = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(rootDir, "app"), join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(rootDir, "screenshots"))) {
  cpSync(join(rootDir, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

// The scorer's caps: the text cap shapes the dossier's bytes; the rest refuse
// an entry the scorer would refuse (more than 4 screenshots or one over
// 256 KiB; more than 993 files and directories in app/ or 16 MiB of app files).
// app/ counts beside /output's own 1000-entry cap, its screenshots/ and dossier.json.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, "dossier.json"), dossier);
console.log(`FridayFinder handed in: ${outDir} (dossier.json, ${dossier.length} bytes)`);
