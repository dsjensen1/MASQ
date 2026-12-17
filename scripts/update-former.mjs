#!/usr/bin/env node
/**
 * Former players: collects PowerStats data for everyone who has played for MASQ but is not on
 * the current roster, and writes data/former.json for the Past players page (/pastplayers/).
 *
 *   PlayerStat/getPlayersByTeamId?teamid=TEAM&season=N   every player who played for MASQ in season N, with stats
 *   PlayerStat/getSeasonsPlayed/STEAM                    the seasons a player has PowerStats data for
 *   Match/player/withStats?steamId=..&season=N           every map in a season, to sum top-tier (Ligaen) stats
 *
 * "With MASQ" uses the season totals PowerStats gives for the team (all POWER Ligaen matches incl.
 * qualifiers). "Other teams" counts only top-tier Ligaen maps (league and playoffs, no qualifiers
 * or lower divisions), summed per season; rating is weighted by rounds played.
 * On any failure data/former.json is left untouched.
 */
import { writeFile, readFile } from "node:fs/promises";

const API = (process.env.POWERSTATS_API_BASE || "https://api.powerstats.dk/PowerStats/api").replace(/\/$/, "");
const TEAM = process.env.POWERSTATS_TEAM_ID || "69d51535cf6bdd5a18a101d5";
const KEY = process.env.POWERSTATS_API_KEY || "";
const OUT = "data/former.json";

// current roster (left out of the former list), by Steam ID
const CURRENT = new Set(["76561199223906381", "76561198838416894", "76561198094184035", "76561198259435197"]);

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

try {
  const played = await get(`Team/getSeasonsPlayed/${TEAM}`);
  const seasons = (Array.isArray(played) ? played : []).map(Number).filter(Boolean).sort((a, b) => b - a);
  if (!seasons.length) throw new Error("no MASQ seasons");

  const former = {};
  for (const n of seasons) {
    const list = await get(`PlayerStat/getPlayersByTeamId?teamid=${TEAM}&season=${n}`).catch(() => []);
    for (const p of Array.isArray(list) ? list : []) {
      const steam = String(p.steamID || p.account?.steamID || "");
      const name = String(p.account?.playerName || p.playerName || "").trim();
      if (!steam || CURRENT.has(steam) || !name) continue;
      const f = (former[steam] ||= { name, steam, masq: [], other: [] });
      f.masq.push({
        season: `S${n}`,
        maps: p.gamesPlayed ?? null,
        rating: round(p.rating30 ?? p.rating21 ?? p.rating2, 2),
        adr: round(p.adr, 1),
        kd: round(p.kd, 2),
        hs: round(p.hs, 1),
        kast: round(p.kast, 1),
        kills: p.kills ?? null,
      });
    }
  }

  // top-tier Ligaen seasons with other teams
  for (const f of Object.values(former)) {
    const masqSeasons = new Set(f.masq.map((s) => s.season));
    const sp = await get(`PlayerStat/getSeasonsPlayed/${f.steam}`).catch(() => []);
    for (const n of (Array.isArray(sp) ? sp : []).map(Number).filter(Boolean)) {
      const maps = await get(`Match/player/withStats?steamId=${f.steam}&season=${n}&limit=200`).catch(() => []);
      const L = (Array.isArray(maps) ? maps : []).filter((m) => /(^|:)ligaen$/.test(m.scopeDivision || m.division || "") && !/kval/i.test(m.division || ""));
      const teams = {};
      const byTeam = {};
      for (const m of L) {
        const t = (m.team1playerids || []).includes(f.steam) ? m.team1 : m.team2;
        const tn = t?.teamName || "?";
        if (t?.teamId === TEAM) continue; // MASQ maps are already in the MASQ season totals
        (byTeam[tn] ||= []).push(m);
        teams[tn] = (teams[tn] || 0) + 1;
      }
      for (const [team, ms] of Object.entries(byTeam)) {
        if (masqSeasons.has(`S${n}`) && /^masq/i.test(team)) continue;
        let k = 0, d = 0, rounds = 0, rw = 0;
        for (const m of ms) {
          k += m.kills || 0; d += m.deaths || 0;
          const rr = (m.team1score || 0) + (m.team2score || 0), rating = m.rating30 ?? m.rating21 ?? m.rating2;
          if (rating != null && rr) { rounds += rr; rw += rating * rr; }
        }
        f.other.push({
          season: `S${n}`, team, maps: ms.length,
          playoffMaps: ms.filter((m) => /playoff/i.test(m.division || "")).length,
          rating: rounds ? round(rw / rounds, 2) : null,
          kd: d ? round(k / d, 2) : null,
          kills: k,
        });
      }
    }
    const bySeason = (a, b) => parseInt(b.season.slice(1)) - parseInt(a.season.slice(1));
    f.masq.sort(bySeason); f.other.sort(bySeason);
  }

  const players = {};
  for (const f of Object.values(former)) players[f.name.toLowerCase()] = f;
  if (!Object.keys(players).length) throw new Error("no former players found");

  let prev = {};
  try { prev = JSON.parse(await readFile(OUT, "utf8")); } catch {}
  const data = { updated: new Date().toISOString(), source: "PowerStats.dk", players };
  const strip = (o) => JSON.stringify({ ...o, updated: null });
  if (strip(prev) === strip(data)) { console.log("No changes."); process.exit(0); }
  await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
  console.log(`Wrote ${OUT}: ${Object.keys(players).join(", ")}`);
} catch (e) {
  console.log("Former players update skipped:", redact(e.message));
  process.exit(0);
}
