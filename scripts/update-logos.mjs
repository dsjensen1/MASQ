// Copies the team logos used in the standings table from liga.dust2.dk (the images PowerStats links to)
// into assets/img/teams/<id>.png, so visitors' browsers never contact Dust2. Only missing files are fetched.
import { readFile, writeFile, mkdir, access } from "node:fs/promises";

const SRC = "https://img.dust2.org/powerfiles/ligaen/getTeamLogos.php";
const DIR = "assets/img/teams";
const data = JSON.parse(await readFile("data/standings.json", "utf8"));
const ids = new Set();
for (const s of Object.values(data.seasons || {})) for (const r of s.rows || []) {
  const id = String(r.logo || "").replace(/[^a-z0-9]/gi, "");
  if (id && !/^masq$/i.test(String(r.team).trim())) ids.add(id);
}
await mkdir(DIR, { recursive: true });
let got = 0;
for (const id of ids) {
  const file = `${DIR}/${id}.png`;
  try { await access(file); continue; } catch {}
  try {
    const res = await fetch(`${SRC}?id=${encodeURIComponent(id)}&season=general&width=120`);
    const type = res.headers.get("content-type") || "";
    if (!res.ok || !type.startsWith("image/png")) throw new Error(`${res.status} ${type}`);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 100 || buf.length > 500_000) throw new Error(`size ${buf.length}`);
    await writeFile(file, buf);
    got++;
  } catch (e) { console.warn(`logo ${id}: ${e.message}`); }
}
console.log(`Team logos: ${ids.size} known, ${got} downloaded.`);
