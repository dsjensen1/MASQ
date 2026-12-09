# MASQ Gaming — website

Static website for MASQ Gaming, a Danish Counter-Strike 2 organisation anchored in Copenhagen. `#MASQon`

No build step: plain HTML, CSS and JS. Open `index.html` or serve the folder with any static host.

## Hosting and auto-updates

`.github/workflows/deploy.yml` publishes the site to **GitHub Pages** automatically:
on every push to `main`, after every PowerStats update (every 3 hours) and on demand.
The live site therefore always shows the newest version in GitHub. CSS/JS links get the
commit id appended at deploy time, so visitors' browsers load changes immediately.

One-time setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
(Pages on a private repo needs a paid GitHub plan; otherwise make the repo public.)
Until Pages is enabled the deploy job skips itself instead of failing.

## Structure

```
index.html                 page markup (roster, results, about, organisation, partners, contact)
assets/css/style.css       styles — brand fonts: Anton, Jost (Futura substitute), Russo One, Teko
assets/js/main.js          nav, results rendering, player modal, scroll reveal
assets/img/                players/, staff/, sponsors/, brand/
data/stats.json            league results + player stats read by the site
scripts/update-stats.mjs   pulls fresh data from the PowerStats API into data/stats.json
.github/workflows/update-stats.yml   runs the script every 6 hours (and on demand)
```

## Live stats (PowerStats)

`scripts/update-stats.mjs` reads the same public endpoints powerstats.dk uses
(`api.powerstats.dk/PowerStats/api/...`): player season stats, every match this season and
upcoming matches. The GitHub Action **Update PowerStats** runs it **every 3 hours** and commits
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

- **Instagram** updates by itself every 3 hours once a repository secret `INSTAGRAM_TOKEN`
  exists: a long-lived token from Meta's "Instagram API with Instagram Login" for the
  MASQ_CS2 professional account (valid ~60 days, then renew it).
- **X** has no free read API, so edit the `x` list by hand: paste post links like
  `https://x.com/MASQ_CS2/status/1234567890`.

## Editing content

- **Roster / player links:** cards in `index.html` (`#roster`) and the `PLAYERS` object in `assets/js/main.js`.
- **Manual results:** edit `data/stats.json` (`matches`, `next`).
- **Sponsors:** add a logo to `assets/img/sponsors/` and an `<li>` in `#partners` plus the ticker.
