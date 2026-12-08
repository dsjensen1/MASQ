# MASQ Gaming — website

Static website for MASQ Gaming, a Danish Counter-Strike 2 organisation anchored in Copenhagen. `#MASQon`

No build step: plain HTML, CSS and JS. Open `index.html` or serve the folder with any static host (GitHub Pages, Netlify, Cloudflare Pages).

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

The API key is **never** stored in the code. It lives in a GitHub repository secret:

1. Repo → **Settings → Secrets and variables → Actions → New repository secret**
2. Name: `POWERSTATS_API_KEY`, value: your PowerStats key
3. **Actions → Update PowerStats → Run workflow** to test it.

The workflow commits an updated `data/stats.json` whenever results change. If the API URL or
auth style differs from the defaults, set repository *variables* `POWERSTATS_API_BASE`
(e.g. `https://powerstats.dk/api`) and `POWERSTATS_AUTH` (`bearer`, `x-api-key` or `query`).
The run log lists every endpoint tried and any API paths found in the PowerStats front-end.

If the API is unreachable the site keeps showing the last good `data/stats.json`.

## Editing content

- **Roster / player links:** cards in `index.html` (`#roster`) and the `PLAYERS` object in `assets/js/main.js`.
- **Manual results:** edit `data/stats.json` (`matches`, `next`).
- **Sponsors:** add a logo to `assets/img/sponsors/` and an `<li>` in `#partners` plus the ticker.
