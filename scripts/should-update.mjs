// Decides whether a scheduled run should fetch PowerStats now.
// Regular runs every 30 minutes always do; the extra 10-minute runs only do while a match may have
// just finished (from its start until 6 hours later) and no result is in data/stats.json yet.
import { readFile, appendFile } from "node:fs/promises";
const out = (v) => (process.env.GITHUB_OUTPUT ? appendFile(process.env.GITHUB_OUTPUT, `run=${v}\n`) : console.log(`run=${v}`));
if (process.env.EVENT !== "schedule" || process.env.SCHEDULE !== "*/10 * * * *") { await out(true); process.exit(0); }
const read = async (f) => { try { return JSON.parse(await readFile(f, "utf8")); } catch { return {}; } };
const stats = await read("data/stats.json"), events = await read("data/events.json");
const now = Date.now(), played = stats.matches || [];
const fixtures = [];
if (stats.next && stats.next.date) fixtures.push({ at: Date.parse(stats.next.date), opponent: stats.next.opponent });
for (const t of events.tournaments || []) for (const m of t.matches || []) if (!m.result) fixtures.push({ at: Date.parse(m.time), opponent: m.opponent });
const pending = fixtures.some((f) => f.at <= now && now - f.at < 6 * 3600e3 &&
  !played.some((p) => String(p.opponent).toLowerCase() === String(f.opponent).toLowerCase() && Math.abs(Date.parse(p.date) - f.at) < 8 * 3600e3));
await out(pending);
console.log(pending ? "A match is in progress or just ended: checking PowerStats." : "No match in progress: skipping.");
