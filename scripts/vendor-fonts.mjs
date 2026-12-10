#!/usr/bin/env node
/**
 * Downloads the site's Google Fonts (Anton, Jost, Russo One, Teko) into assets/fonts/
 * and writes assets/css/fonts.css, so visitors' browsers never contact Google (GDPR).
 * Run once (or when fonts change) via the "Vendor fonts" GitHub workflow.
 * Only the latin and latin-ext subsets are kept (covers English and Danish, incl. æ ø å).
 */
import { mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";

const CSS_URL = "https://fonts.googleapis.com/css2?family=Anton&family=Jost:wght@400;500;700;800&family=Russo+One&family=Teko:wght@400;500;600&display=swap";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"; // => woff2

const css = await (await fetch(CSS_URL, { headers: { "User-Agent": UA } })).text();
const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*{[^}]+})/g)]
  .filter(([, subset]) => subset === "latin" || subset === "latin-ext");
if (!blocks.length) throw new Error("No @font-face blocks found — Google Fonts response changed?");

await mkdir("assets/fonts", { recursive: true });
let out = "/* Self-hosted Google Fonts (SIL Open Font License). Built by scripts/vendor-fonts.mjs */\n";
for (const [, subset, block] of blocks) {
  const family = block.match(/font-family:\s*'([^']+)'/)[1];
  const weight = (block.match(/font-weight:\s*(\d+)/) || [, "400"])[1];
  const url = block.match(/url\((https:[^)]+)\)/)[1];
  const buf = Buffer.from(await (await fetch(url, { headers: { "User-Agent": UA } })).arrayBuffer());
  const name = `${family.toLowerCase().replace(/\s+/g, "-")}-${weight}-${subset}-${createHash("sha1").update(buf).digest("hex").slice(0, 6)}.woff2`;
  await writeFile(`assets/fonts/${name}`, buf);
  out += `/* ${subset} */\n` + block.replace(url, `../fonts/${name}`) + "\n";
  console.log(`${family} ${weight} ${subset} -> ${name} (${buf.length} bytes)`);
}
await writeFile("assets/css/fonts.css", out);
console.log(`Wrote assets/css/fonts.css with ${blocks.length} faces.`);
