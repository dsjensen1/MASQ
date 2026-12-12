# MASQ Gaming — website

Static website for MASQ Gaming, a Danish Counter-Strike 2 organisation anchored in Copenhagen. `#MASQon`

No build step: plain HTML, CSS and JS. Open `index.html` or serve the folder with any static host.

## Hosting and auto-updates (masqgaming.com)

`.github/workflows/deploy.yml` publishes the site to **GitHub Pages** automatically:
on every push to `main`, after every PowerStats update (every 30 minutes) and on demand.
The live site therefore always shows the newest version in GitHub. CSS/JS links get the
commit id appended at deploy time, so visitors' browsers load changes immediately.
Until Pages is enabled the deploy job skips itself instead of failing.

### One-time launch setup

1. **Repo access for Pages**: Pages on a private repo needs a paid GitHub plan
   (Pro/Team). Otherwise make the repo public (Settings → General → Danger Zone).
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. **Settings → Pages → Custom domain:** `masqgaming.com` → Save.
4. **DNS at your domain registrar** for masqgaming.com:

   | Type  | Name / Host | Value                  |
   |-------|-------------|------------------------|
   | A     | @           | 185.199.108.153        |
   | A     | @           | 185.199.109.153        |
   | A     | @           | 185.199.110.153        |
   | A     | @           | 185.199.111.153        |
   | AAAA  | @           | 2606:50c0:8000::153    |
   | AAAA  | @           | 2606:50c0:8001::153    |
   | AAAA  | @           | 2606:50c0:8002::153    |
   | AAAA  | @           | 2606:50c0:8003::153    |
   | CNAME | www         | dsjensen1.github.io    |

   Remove any other A/AAAA/CNAME records for `@` and `www` (e.g. a parking page).
5. When the DNS check in Settings → Pages turns green (minutes to a few hours), tick
   **Enforce HTTPS**. `www.masqgaming.com` then redirects to `masqgaming.com`.
6. Actions → **Deploy site** → Run workflow (or push anything) to publish.

### Privacy

Fonts are self-hosted (`assets/fonts`, made by the "Vendor fonts" workflow), so no request
goes to Google. X, Instagram and Twitch clips load only after a visitor clicks. The Twitch
live check calls decapi.me (no cookies) on load and every 2 minutes.

## Live stats (PowerStats)

`scripts/update-stats.mjs` reads the same public endpoints powerstats.dk uses
(`api.powerstats.dk/PowerStats/api/...`): player season stats, every match this season and
upcoming matches. The GitHub Action **Update PowerStats** runs it **every 30 minutes** and commits
`data/stats.json` when something changed. The site shows rating 3.0, ADR and K/D on each card,
and the full line (maps, HS %, KAST %, opening duels) in the player pop-up.

The endpoints currently answer without a key. If PowerStats starts requiring one, add it as a
repository secret named `POWERSTATS_API_KEY` (Settings → Secrets and variables → Actions); the
script retries with it automatically. The key is never written to the repo.

Players are matched by Steam ID (see `ROSTER` in the script). When a new player joins, add their
Steam ID there. If the API is unreachable the site keeps the last good `data/stats.json`.

## Twitch live pop-up

While twitch.tv/MASQ_Official is live, a pop-up with the muted stream appears in the corner and the
Twitch icons get a red live dot. Status is checked through the free DecAPI service (decapi.me) on
load and every 2 minutes; no key needed. Visitors who close it won't see it again that session.
Add `#live-demo` to the page URL to preview it. The embedded player only works on the real
domain (Twitch requires it), so file previews show the pop-up without video.

## Social posts

The **Social** section shows recent posts from X and Instagram, listed in `data/social.json`
(newest first). Nothing loads from X/Instagram until a visitor clicks "Show posts" (their
embeds set cookies); the choice is remembered in that browser. If a platform's previews
don't render (blocked or failing), its tab is removed, and with neither left the whole
section and its menu link are hidden.

- **Instagram** updates by itself every 30 minutes once a repository secret `INSTAGRAM_TOKEN`
  exists: a long-lived token from Meta's "Instagram API with Instagram Login" for the
  MASQ_CS2 professional account (valid ~60 days, then renew it).
- **X** has no free read API, so edit the `x` list by hand: paste post links like
  `https://x.com/MASQ_CS2/status/1234567890`.

## Editing content

- **Roster / player links:** cards in `index.html` (`#roster`) and the `PLAYERS` object in `assets/js/main.js`.
- **Manual results:** edit `data/stats.json` (`matches`, `next`).
- **Sponsors:** add a logo to `assets/img/sponsors/` and an `<li>` in `#partners` plus the ticker.

## Next match, tournaments and game sponsors

`data/events.json` holds tournaments outside POWER Ligaen and our matches in them. Per match,
`"sponsor"` sets the "Presented by" partner (`iam`, `vitaminwell`, `barebells` or `nocco`). A match
without one, including POWER Ligaen fixtures from PowerStats, gets one of those four picked at
random, seeded by the match, so every visitor sees the same sponsor for that game.
`"vrs": true` on a tournament marks it as a Valve Regional Standings (VRS) ranked event.
