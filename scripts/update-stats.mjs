#!/usr/bin/env node
/**
 * Pulls MASQ's POWER Ligaen stats from the PowerStats API and writes data/stats.json,
 * which the site reads. Runs in GitHub Actions (see .github/workflows/update-stats.yml).
 *
 * Config (env):
 *   POWERSTATS_API_KEY   required — stored as a GitHub repository secret, never committed
 *   POWERSTATS_API_BASE  optional — API base URL (repo variable). Default: https://powerstats.dk/api
 *   POWERSTATS_TEAM_ID   optional — default: 69d51535cf6bdd5a18a101d5 (MASQ)
 *   POWERSTATS_AUTH      optional — "bearer" | "x-api-key" | "query". Default: try all.
 *
 * If no endpoint responds with usable data, the script prints what it discovered in the
 * PowerStats front-end bundle (API paths, header names) and exits WITHOUT touching
 * data/stats.json, so the site keeps showing the last good data.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";

const KEY = process.env.POWERSTATS_API_KEY;
const TEAM = process.env.POWERSTATS_TEAM_ID || "69d51535cf6bdd5a18a101d5";
const SITE = "https://powerstats.dk";
const BASES = [process.env.POWERSTATS_API_BASE, `${SITE}/api`, `${SITE}/api/v1`, "https://api.powerstats.dk", "https://api.powerstats.dk/v1"].filter(Boolean);
const AUTH = process.env.POWERSTATS_AUTH;
const OUT = "data/stats.json";
const ALIASES = { bl4ze: ["bl4ze", "blaze"], joker: ["joker"], crax: ["crax"], deeque: ["deeque"], superflik: ["superflik"] };

if (!KEY) { console.log("POWERSTATS_API_KEY not set — skipping."); process.exit(0); }

const redact = (s) => String(s).split(KEY).join("***");
const authVariants = () => {
  const all = {
    bearer: (u) => [u, { Authorization: `Bearer ${KEY}` }],
    "x-api-key": (u) => [u, { "x-api-key": KEY }],
    query: (u) => [`${u}${u.includes("?") ? "&" : "?"}api_key=${encodeURIComponent(KEY)}`, {}],
  };
  return AUTH && all[AUTH] ? [[AUTH, all[AUTH]]] : Object.entries(all);
};

async function getJSON(url, headers = {}) {
  const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "masq-site-stats/1.0", ...headers } });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {}
  return { status: res.status, json, text };
}

/* ---- 1. discovery: read the SPA bundle for API paths ---- */
async function discover() {
  const found = new Set();
  try {
    const html = await (await fetch(SITE)).text();
    const srcs = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map((m) => new URL(m[1], SITE).href);
    for (const src of srcs) {
      const js = await (await fetch(src)).text();
      for (const m of js.matchAll(/["'`](\/?(?:api|v\d)[\w\-/.:${}]*?)["'`]/g)) found.add(m[1]);
      for (const m of js.matchAll(/["'`](https?:\/\/[^"'`\s]*api[^"'`\s]*)["'`]/gi)) found.add(m[1]);
      for (const m of js.matchAll(/["'`]((?:x-)?api[-_]?key|Authorization|Bearer)["'`]/gi)) found.add("header:" + m[1]);
    }
  } catch (e) { console.log("discovery failed:", e.message); }
  return [...found];
}

/* ---- 2. normalise whatever shape the API returns ---- */
const num = (v) => (v == null || v === "" || isNaN(+v) ? null : +v);
const pick = (o, ...keys) => { for (const k of keys) { const v = k.split(".").reduce((a, p) => (a == null ? a : a[p]), o); if (v != null && v !== "") return v; } return null; };
const isMasq = (t) => {
  if (!t) return false;
  const id = typeof t === "object" ? (t.id || t._id || t.teamId) : t;
  const name = typeof t === "object" ? (t.name || t.teamName || t.tag) : t;
  return String(id) === TEAM || /^masq$/i.test(String(name || "").trim());
};

function findArray(obj, test, depth = 0) {
  if (!obj || depth > 5) return null;
  if (Array.isArray(obj) && obj.length && obj.some(test)) return obj;
  if (typeof obj === "object") for (const v of Object.values(obj)) { const r = findArray(v, test, depth + 1); if (r) return r; }
  return null;
}

function normaliseMatch(m) {
  const a = pick(m, "team1", "teamA", "home", "homeTeam", "teams.0");
  const b = pick(m, "team2", "teamB", "away", "awayTeam", "teams.1");
  let sa = num(pick(m, "score1", "scoreA", "homeScore", "team1Score", "team1.score", "teamA.score", "home.score", "teams.0.score", "result.0"));
  let sb = num(pick(m, "score2", "scoreB", "awayScore", "team2Score", "team2.score", "teamB.score", "away.score", "teams.1.score", "result.1"));
  const date = pick(m, "date", "startTime", "scheduledAt", "playedAt", "start", "time");
  if (a && b) {
    const masqFirst = isMasq(a) || !isMasq(b);
    const opp = masqFirst ? b : a;
    return {
      opponent: typeof opp === "object" ? (opp.name || opp.teamName || opp.tag) : opp,
      us: masqFirst ? sa : sb, them: masqFirst ? sb : sa, date: date || undefined,
    };
  }
  // flattened shape: { opponent, scoreFor, scoreAgainst }
  const opponent = pick(m, "opponent.name", "opponentName", "opponent", "vs");
  return { opponent: typeof opponent === "object" ? opponent?.name : opponent, us: num(pick(m, "scoreFor", "ourScore", "us", "score.us", "roundsWon")), them: num(pick(m, "scoreAgainst", "theirScore", "them", "score.them", "roundsLost")), date: date || undefined };
}

function normalise(raw) {
  const matchArr = findArray(raw, (x) => x && typeof x === "object" && (("team1" in x || "teamA" in x || "home" in x || "teams" in x || "opponent" in x || "opponentName" in x)));
  const all = (matchArr || []).map(normaliseMatch).filter((m) => m.opponent);
  const now = Date.now();
  const played = all.filter((m) => m.us != null && m.them != null && (m.us > 0 || m.them > 0));
  const upcoming = all.filter((m) => !played.includes(m) && (!m.date || new Date(m.date).getTime() > now))
    .sort((x, y) => new Date(x.date || 0) - new Date(y.date || 0));
  played.sort((x, y) => (x.date && y.date ? new Date(x.date) - new Date(y.date) : 0));

  const players = {};
  const plArr = findArray(raw, (x) => x && typeof x === "object" && ("nickname" in x || "nick" in x || "playerName" in x || "steamName" in x || "name" in x) && ("rating" in x || "kd" in x || "adr" in x || "kills" in x || "stats" in x));
  for (const p of plArr || []) {
    const nick = String(pick(p, "nickname", "nick", "playerName", "steamName", "name") || "").toLowerCase();
    const id = Object.keys(ALIASES).find((k) => ALIASES[k].some((a) => nick.includes(a)));
    if (!id) continue;
    const s = p.stats || p;
    const kills = num(pick(s, "kills")), deaths = num(pick(s, "deaths"));
    const kd = num(pick(s, "kd", "kdRatio", "kdr")) ?? (kills && deaths ? kills / deaths : null);
    const fmt = (v, d = 2) => (v == null ? null : (+v).toFixed(d));
    players[id] = {
      rating: fmt(num(pick(s, "rating", "hltvRating", "rating2", "powerRating"))),
      kd: fmt(kd),
      adr: fmt(num(pick(s, "adr", "averageDamage")), 1),
      hs: fmt(num(pick(s, "hs", "hsPercent", "headshotPercentage", "hsp")), 1),
      kast: fmt(num(pick(s, "kast")), 1),
      maps: num(pick(s, "maps", "mapsPlayed", "matches")),
    };
  }

  return {
    updated: new Date().toISOString(),
    source: "PowerStats.dk",
    season: pick(raw, "season.name", "seasonName", "season") ? String(pick(raw, "season.name", "seasonName", "season")).replace(/^season\s*/i, "S") : "S33",
    division: pick(raw, "division.name", "divisionName", "league.name") || "POWER Ligaen",
    matches: played.map((m) => ({ opponent: m.opponent, us: m.us, them: m.them, ...(m.date ? { date: m.date } : {}) })),
    next: upcoming[0] ? { opponent: upcoming[0].opponent, date: upcoming[0].date || null } : null,
    players,
  };
}

/* ---- 3. try endpoints ---- */
const paths = [`/teams/${TEAM}`, `/team/${TEAM}`, `/teams/${TEAM}/matches`, `/team/${TEAM}/matches`, `/teams/${TEAM}/stats`, `/team/${TEAM}/stats`, `/teams/${TEAM}/players`, `/team/${TEAM}/players`];

const merged = {};
let hits = 0;
for (const base of BASES) {
  for (const path of paths) {
    for (const [name, make] of authVariants()) {
      const [url, headers] = make(base + path);
      try {
        const r = await getJSON(url, headers);
        console.log(`${r.status}  ${name.padEnd(9)} ${redact(base + path)}  ${r.json ? "json" : "non-json"}`);
        if (r.status === 200 && r.json) { merged[path] = r.json; hits++; break; }
      } catch (e) { console.log(`ERR  ${name} ${redact(base + path)}  ${e.message}`); }
    }
  }
  if (hits) { console.log(`Using base: ${base}`); break; }
}

if (!hits) {
  console.log("\nNo endpoint returned data. Paths found in the PowerStats front-end:");
  for (const p of await discover()) console.log("  ", redact(p));
  console.log("\nSet the POWERSTATS_API_BASE / POWERSTATS_AUTH repository variables to match, then re-run.");
  process.exit(0); // don't fail the workflow; keep last good stats.json
}

await mkdir("data", { recursive: true });
await writeFile("data/powerstats-raw.json", JSON.stringify(merged, null, 2));
const stats = normalise(merged);

if (!stats.matches.length && !Object.keys(stats.players).length) {
  console.log("Got responses but could not recognise matches/players — raw data saved to data/powerstats-raw.json for mapping.");
  process.exit(0);
}

// keep the previous file's matches if the API only returned player stats
let prev = {};
try { prev = JSON.parse(await readFile(OUT, "utf8")); } catch {}
if (!stats.matches.length && prev.matches) { stats.matches = prev.matches; stats.next = prev.next ?? null; }

await writeFile(OUT, JSON.stringify(stats, null, 2) + "\n");
console.log(`Wrote ${OUT}: ${stats.matches.length} matches, ${Object.keys(stats.players).length} players.`);
