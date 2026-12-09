#!/usr/bin/env node
/**
 * Refreshes the Instagram list in data/social.json with MASQ's newest posts.
 * Needs INSTAGRAM_TOKEN (GitHub secret): a long-lived token from the "Instagram API with
 * Instagram Login" for the MASQ_CS2 professional (business/creator) account.
 * Long-lived tokens last ~60 days. Without a token this script does nothing.
 *
 * X posts are not fetched automatically: X charges for API read access. Edit the "x" list
 * in data/social.json by hand (newest first) to change which X posts are shown.
 */
import { readFile, writeFile } from "node:fs/promises";

const TOKEN = process.env.INSTAGRAM_TOKEN;
const OUT = "data/social.json";
const COUNT = 6;
if (!TOKEN) { console.log("INSTAGRAM_TOKEN not set — Instagram list left as is."); process.exit(0); }

try {
  const url = `https://graph.instagram.com/me/media?fields=permalink,timestamp,media_type&limit=${COUNT}&access_token=${encodeURIComponent(TOKEN)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Instagram API HTTP ${res.status}`);
  const json = await res.json();
  const posts = (json.data || []).map((p) => p.permalink).filter(Boolean).slice(0, COUNT);
  if (!posts.length) throw new Error("no posts returned");

  const data = JSON.parse(await readFile(OUT, "utf8").catch(() => "{}"));
  if (JSON.stringify(data.instagram) === JSON.stringify(posts)) { console.log("Instagram: no new posts."); process.exit(0); }
  data.instagram = posts;
  data.updated = new Date().toISOString().slice(0, 10);
  await writeFile(OUT, JSON.stringify(data, null, 2) + "\n");
  console.log(`Instagram: ${posts.length} posts written.`);
} catch (e) {
  console.log("Instagram update skipped:", String(e.message).split(TOKEN).join("***"));
}
