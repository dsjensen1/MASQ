#!/usr/bin/env node
/**
 * Pulls MASQ's POWER Ligaen data from PowerStats (api.powerstats.dk) and writes
 * data/stats.json, which the site reads. Runs in GitHub Actions on a schedule
 * (.github/workflows/update-stats.yml) and can be run locally: node scripts/update-stats.mjs
 *
 * Endpoints (the same ones powerstats.dk itself calls):
 *   Match/latestSeason
 *   PlayerStat/getPlayersByTeamId?teamid=TEAM&season=N   per-player season stats
 *   Match/team?teamId=TEAM&season=N                      every match this season
 *   Match/getUpcomingMatchesForTeam?teamId=TEAM          scheduled matches
 *   PlayerStat/getSeasonsPlayed/STEAM, Match/player/withStats?steamId=..&season=N   earlier Ligaen seasons
 *
 * POWERSTATS_API_KEY (GitHub secret) is optional: requests go out without it first and
 * are retried with it only if PowerStats answers 401/403. The key is never written out.
 * On any failure data/stats.json is left untouched, so the site keeps the last good data.
 */
import { writeFile, readFile } from "node:fs/promises";

const API = (process.env.POWERSTATS_API_BASE || "https://api.powerstats.dk/PowerStats/api").replace(/\/$/, "");
const TEAM = process.env.POWERSTATS_TEAM_ID || "69d51535cf6bdd5a18a101d5";
const KEY = process.env.POWERSTATS_API_KEY || "";
const OUT = "data/stats.json";

// site player id -> how to recognise them in PowerStats (Steam ID first, then nickname)
const ROSTER = {
  bl4ze:     { steam: ["76561199223906381"],  names: ["bl4ze", "blaze"] },
  crax:      { steam: ["76561198838416894"],  names: ["crax"] },
  deeque:    { steam: ["76561198094184035"],  names: ["deeque"] },
  m4nse:     { steam: ["76561198873438411"],  names: ["m4nse"] },
  redeye:    { steam: ["76561197995185323"],  names: ["redeye"] },
};

const MAPS = { de_dust2: "Dust 2", de_inferno: "Inferno", de_nuke: "Nuke", de_ancient: "Ancient", de_anubis: "Anubis", de_mirage: "Mirage", de_overpass: "Overpass", de_vertigo: "Vertigo", de_train: "Train", de_cache: "Cache" };
const mapName = (m) => (m ? MAPS[m] || m.replace(/^de_/, "").replace(/^\w/, (c) => c.toUpperCase()) : undefined);
const round = (v, d) => (v == null || isNaN(+v) ? null : Math.round(+v * 10 ** d) / 10 ** d);
const redact = (s) => (KEY ? String(s).split(KEY).join("***") : String(s));

async function get(path) {
  const url = `${API}/${path}`;
  const tries = [{}];
  if (KEY) tries.push({ "x-api-key": KEY }, { Authorization: `Bearer ${KEY}` }, { ApiKey: KEY });
  let last;
  for (const h of tries) {
    const res = await fetch(url, { headers: { Accept: "application/json", "User-Agent": "masq-site-stats/1.1", ...h } });
    last = res.status;
    if (res.ok) return res.json();
    if (res.status !== 401 && res.status !== 403) break;
  }
  throw new Error(`${redact(url)} -> HTTP ${last}`);
}

function seasonFrom(v) {
  if (typeof v === "number") return v;
  if (typeof v === "string" && /^\d+$/.test(v)) return +v;
  if (v && typeof v === "object") for (const k of ["season", "latestSeason", "id", "number"]) if (/^\d+$/.test(String(v[k] ?? ""))) return +v[k];
  return null;
}

try {
  let season = +process.env.POWERSTATS_SEASON || null;
  if (!season) season = seasonFrom(await get("Match/latestSeason").catch(() => null)) || 33;

  const [players, upcoming, played] = await Promise.all([
    get(`PlayerStat/getPlayersByTeamId?teamid=${TEAM}&season=${season}`),
    get(`Match/getUpcomingMatchesForTeam?teamId=${TEAM}`).catch(() => []),
    get(`Team/getSeasonsPlayed/${TEAM}`).catch(() => [season]),
  ]);
  const seasonNums = [...new Set([season, ...(Array.isArray(played) ? played : []).map(Number).filter(Boolean)])].sort((a, b) => b - a);
  const bySeason = {};
  for (const n of seasonNums) bySeason[n] = await get(`Match/team?teamId=${TEAM}&season=${n}`).catch(() => []);
  const matches = bySeason[season];

  /* players */
  const out = {};
  for (const p of Array.isArray(players) ? players : []) {
    const steam = String(p.steamID || p.account?.steamID || "");
    const nick = String(p.account?.playerName || p.playerName || "").toLowerCase();
    const id = Object.keys(ROSTER).find((k) => ROSTER[k].steam.includes(steam) || ROSTER[k].names.includes(nick));
    if (!id) continue;
    out[id] = {
      rating: round(p.rating30 ?? p.rating21 ?? p.rating2, 2),
      maps: p.gamesPlayed ?? null,
      adr: round(p.adr, 1),
      kd: round(p.kd, 2),
      hs: round(p.hs, 1),
      kast: round(p.kast, 1),
      opening: round(p.openingDuelWinPercentage, 1),
      kills: p.kills ?? null,
    };
  }

  /* matches per season: POWER Ligaen + playoffs (qualifiers left out), oldest first */
  const fixTime = (t) => (t ? (/[zZ]|[+-]\d\d:?\d\d$/.test(t) ? t : t.replace(/\.\d+$/, "") + "Z") : undefined);
  const seasonMatches = (arr) => (Array.isArray(arr) ? arr : [])
    .filter((m) => m.team1 && m.team2 && (m.division === "ligaen" || /playoff/i.test(m.division || "") || m.playoff && m.division === "ligaen"))
    .filter((m) => m.team1score != null && m.team2score != null && (m.team1score || m.team2score))
    .sort((a, b) => new Date(fixTime(a.match_time)) - new Date(fixTime(b.match_time)))
    .map((m) => {
      const first = m.team1.teamId === TEAM;
      const o = {
        opponent: (first ? m.team2 : m.team1).teamName,
        us: first ? m.team1score : m.team2score,
        them: first ? m.team2score : m.team1score,
        date: fixTime(m.match_time),
        stage: /playoff/i.test(m.division || "") ? "Playoff" : "Ligaen",
      };
      if (m.bo3) o.bo3 = true; else if (m.mapName) o.map = mapName(m.mapName);
      return o;
    });
  const list = seasonMatches(matches);
  const up = (Array.isArray(upcoming) ? upcoming : [])
    .filter((m) => m.team1 && m.team2)
    .sort((a, b) => new Date(a.match_time || a.date) - new Date(b.match_time || b.date))[0];
  const next = up ? {
    opponent: (up.team1.teamId === TEAM ? up.team2 : up.team1).teamName,
    date: up.match_time ? (String(up.match_time).endsWith("Z") ? up.match_time : up.match_time + "Z") : null,
    bo: up.bo5 ? 5 : up.bo3 ? 3 : 1,
    stage: /playoff/i.test(up.division || "") ? "POWER Ligaen · Playoffs" : "POWER Ligaen",
  } : null;

  if (!list.length && !Object.keys(out).length) throw new Error("PowerStats returned no matches or player stats");

  /* earlier POWER Ligaen seasons per player (league + playoffs only; divisions and qualifiers left out).
     PlayerStat/getSeasonsPlayed/{steam} lists seasons, Match/player/withStats gives every map with the
     player's kills, deaths and rating; maps are summed, rating is weighted by rounds played. */
  const history = {};
  for (const [id, r] of Object.entries(ROSTER)) {
    for (const steam of r.steam) {
      const seasonsPlayed = await get(`PlayerStat/getSeasonsPlayed/${steam}`).catch(() => []);
      for (const n of (Array.isArray(seasonsPlayed) ? seasonsPlayed : []).map(Number).filter((n) => n && n < season)) {
        const maps = await get(`Match/player/withStats?steamId=${steam}&season=${n}&limit=200`).catch(() => []);
        const L = (Array.isArray(maps) ? maps : []).filter((m) => /(^|:)ligaen$|^liga-kval/.test(m.scopeDivision || m.division || ""));  // Ligaen + Ligaen qualifier, no divisions
        if (!L.length) continue;
        let k = 0, d = 0, rounds = 0, rw = 0;
        const teams = {};
        for (const m of L) {
          k += m.kills || 0; d += m.deaths || 0;
          const rr = (m.team1score || 0) + (m.team2score || 0), rating = m.rating30 ?? m.rating21 ?? m.rating2;
          if (rating != null && rr) { rounds += rr; rw += rating * rr; }
          const t = (m.team1playerids || []).includes(steam) ? m.team1 : m.team2;
          if (t && t.teamName) teams[t.teamName] = (teams[t.teamName] || 0) + 1;
        }
        (history[id] ||= []).push({
          season: `S${n}`,
          team: Object.entries(teams).sort((a, b) => b[1] - a[1]).map(([t]) => t)[0] || null,
          maps: L.length,
          playoffMaps: L.filter((m) => /playoff/i.test(m.division || "")).length,
          rating: rounds ? round(rw / rounds, 2) : null,
          kd: d ? round(k / d, 2) : null,
          kills: k,
        });
      }
    }
  }
  for (const id of Object.keys(history)) history[id].sort((a, b) => parseInt(b.season.slice(1)) - parseInt(a.season.slice(1)));

  let prev = {};
  try { prev = JSON.parse(await readFile(OUT, "utf8")); } catch {}
  const data = {
    updated: new Date().toISOString(),
    source: "PowerStats.dk",
    season: `S${season}`,
    division: "POWER Ligaen",
    statsScope: `Season ${season}, all Power Ligaen matches incl. qualifiers`,
    matches: list.length ? list : prev.matches || [],
    next,
    players: out,
    history: Object.keys(history).length ? history : prev.history || {},
    seasons: seasonNums.map((n) => ({
      season: `S${n}`,
      division: "POWER Ligaen",
      matches: n === season ? (list.length ? list : prev.matches || []) : seasonMatches(bySeason[n]),
      next: n === season ? next : null,
    })).filter((x) => x.matches.length || x.season === `S${season}`),
  };
  // only write when something other than the timestamp changed
  const strip = (o) => JSON.stringify({ ...o, updated: null });
  if (strip(prev) === strip(data)) { console.log("No changes."); process.exit(0); }
  await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
  console.log(`Wrote ${OUT}: season ${season}, ${data.matches.length} league matches, players: ${Object.keys(out).join(", ") || "none"}`);
} catch (e) {
  console.log("Stats update skipped:", redact(e.message));
  process.exit(0); // keep the last good data, don't fail the workflow
}
