/* MASQ Gaming — site script
   - nav state + mobile menu
   - results/stats rendering (from data/stats.json, kept fresh by a GitHub Action)
   - player modal
   - scroll reveal */
(() => {
  "use strict";

  /* ---------- fallback data (POWER Ligaen season 33, from PowerStats.dk) ---------- */
  // mirror of data/stats.json at build time; the live file (refreshed every 30 min) replaces it on load
  // same version tag as main.js itself (set to the commit on deploy), so replaced photos are never served from an old cache
  const IMG_V = (() => { const m = (document.currentScript && document.currentScript.src || "").match(/[?&]v=([^&]+)/); return m ? "?v=" + m[1] : ""; })();
  const FALLBACK = {
    "updated": "2026-12-08T23:12:16.103Z",
    "source": "PowerStats.dk",
    "season": "S33",
    "division": "POWER Ligaen",
    "statsScope": "Season 33, all Power Ligaen matches incl. qualifiers",
    "matches": [
      {
        "opponent": "EAC EXTRA",
        "us": 13,
        "them": 11,
        "date": "2026-09-14T16:00:00Z",
        "map": "Nuke",
        "stage": "Ligaen"
      },
      {
        "opponent": "Linx Legacy",
        "us": 4,
        "them": 13,
        "date": "2026-09-21T18:00:00Z",
        "map": "Nuke",
        "stage": "Ligaen"
      },
      {
        "opponent": "STATE",
        "us": 6,
        "them": 13,
        "date": "2026-09-28T18:00:00Z",
        "map": "Cache",
        "stage": "Ligaen"
      },
      {
        "opponent": "ECSTATIC",
        "us": 1,
        "them": 13,
        "date": "2026-09-28T19:00:00Z",
        "map": "Ancient",
        "stage": "Ligaen"
      },
      {
        "opponent": "XI Esport",
        "us": 13,
        "them": 7,
        "date": "2026-10-05T18:00:00Z",
        "map": "Cache",
        "stage": "Ligaen"
      },
      {
        "opponent": "MASONIC",
        "us": 3,
        "them": 13,
        "date": "2026-10-06T17:00:00Z",
        "map": "Nuke",
        "stage": "Ligaen"
      },
      {
        "opponent": "struggletony",
        "us": 13,
        "them": 11,
        "date": "2026-10-07T20:00:00Z",
        "map": "Cache",
        "stage": "Ligaen"
      },
      {
        "opponent": "XI Esport",
        "us": 6,
        "them": 13,
        "date": "2026-10-19T16:00:00Z",
        "map": "Nuke",
        "stage": "Ligaen"
      },
      {
        "opponent": "struggletony",
        "us": 7,
        "them": 13,
        "date": "2026-10-19T20:00:00Z",
        "map": "Anubis",
        "stage": "Ligaen"
      },
      {
        "opponent": "ECSTATIC",
        "us": 13,
        "them": 11,
        "date": "2026-10-26T17:00:00Z",
        "map": "Nuke",
        "stage": "Ligaen"
      },
      {
        "opponent": "Linx Legacy",
        "us": 7,
        "them": 13,
        "date": "2026-11-02T18:00:00Z",
        "map": "Dust 2",
        "stage": "Ligaen"
      },
      {
        "opponent": "MASONIC",
        "us": 2,
        "them": 13,
        "date": "2026-11-03T17:00:00Z",
        "map": "Nuke",
        "stage": "Ligaen"
      },
      {
        "opponent": "STATE",
        "us": 5,
        "them": 13,
        "date": "2026-11-09T17:00:00Z",
        "map": "Cache",
        "stage": "Ligaen"
      },
      {
        "opponent": "EAC EXTRA",
        "us": 7,
        "them": 13,
        "date": "2026-11-09T18:00:00Z",
        "map": "Inferno",
        "stage": "Ligaen"
      }
    ],
    "next": null,
    "players": {
      "deeque": {
        "rating": 1.1,
        "maps": 33,
        "adr": 74.3,
        "kd": 0.9,
        "hs": 55.6,
        "kast": 70.6,
        "opening": 45.4,
        "kills": 473
      },
      "superflik": {
        "rating": 0.97,
        "maps": 32,
        "adr": 75.2,
        "kd": 0.87,
        "hs": 51,
        "kast": 68.8,
        "opening": 45.7,
        "kills": 486
      },
      "joker": {
        "rating": 0.71,
        "maps": 7,
        "adr": 55.7,
        "kd": 0.52,
        "hs": 71.6,
        "kast": 63.9,
        "opening": 11.9,
        "kills": 56
      },
      "crax": {
        "rating": 1.27,
        "maps": 33,
        "adr": 83,
        "kd": 1.17,
        "hs": 64.1,
        "kast": 75.3,
        "opening": 62.8,
        "kills": 557
      }
    },
    "seasons": [
      {
        "season": "S33",
        "division": "POWER Ligaen",
        "matches": [
          {
            "opponent": "EAC EXTRA",
            "us": 13,
            "them": 11,
            "date": "2026-09-14T16:00:00Z",
            "map": "Nuke",
            "stage": "Ligaen"
          },
          {
            "opponent": "Linx Legacy",
            "us": 4,
            "them": 13,
            "date": "2026-09-21T18:00:00Z",
            "map": "Nuke",
            "stage": "Ligaen"
          },
          {
            "opponent": "STATE",
            "us": 6,
            "them": 13,
            "date": "2026-09-28T18:00:00Z",
            "map": "Cache",
            "stage": "Ligaen"
          },
          {
            "opponent": "ECSTATIC",
            "us": 1,
            "them": 13,
            "date": "2026-09-28T19:00:00Z",
            "map": "Ancient",
            "stage": "Ligaen"
          },
          {
            "opponent": "XI Esport",
            "us": 13,
            "them": 7,
            "date": "2026-10-05T18:00:00Z",
            "map": "Cache",
            "stage": "Ligaen"
          },
          {
            "opponent": "MASONIC",
            "us": 3,
            "them": 13,
            "date": "2026-10-06T17:00:00Z",
            "map": "Nuke",
            "stage": "Ligaen"
          },
          {
            "opponent": "struggletony",
            "us": 13,
            "them": 11,
            "date": "2026-10-07T20:00:00Z",
            "map": "Cache",
            "stage": "Ligaen"
          },
          {
            "opponent": "XI Esport",
            "us": 6,
            "them": 13,
            "date": "2026-10-19T16:00:00Z",
            "map": "Nuke",
            "stage": "Ligaen"
          },
          {
            "opponent": "struggletony",
            "us": 7,
            "them": 13,
            "date": "2026-10-19T20:00:00Z",
            "map": "Anubis",
            "stage": "Ligaen"
          },
          {
            "opponent": "ECSTATIC",
            "us": 13,
            "them": 11,
            "date": "2026-10-26T17:00:00Z",
            "map": "Nuke",
            "stage": "Ligaen"
          },
          {
            "opponent": "Linx Legacy",
            "us": 7,
            "them": 13,
            "date": "2026-11-02T18:00:00Z",
            "map": "Dust 2",
            "stage": "Ligaen"
          },
          {
            "opponent": "MASONIC",
            "us": 2,
            "them": 13,
            "date": "2026-11-03T17:00:00Z",
            "map": "Nuke",
            "stage": "Ligaen"
          },
          {
            "opponent": "STATE",
            "us": 5,
            "them": 13,
            "date": "2026-11-09T17:00:00Z",
            "map": "Cache",
            "stage": "Ligaen"
          },
          {
            "opponent": "EAC EXTRA",
            "us": 7,
            "them": 13,
            "date": "2026-11-09T18:00:00Z",
            "map": "Inferno",
            "stage": "Ligaen"
          }
        ],
        "next": null
      },
      {
        "season": "S32",
        "division": "POWER Ligaen",
        "matches": [
          {
            "opponent": "L.820",
            "us": 2,
            "them": 1,
            "date": "2026-04-27T20:00:00Z",
            "stage": "Ligaen",
            "bo3": true
          },
          {
            "opponent": "Washed",
            "us": 0,
            "them": 2,
            "date": "2026-05-04T17:00:00Z",
            "stage": "Ligaen",
            "bo3": true
          },
          {
            "opponent": "Invicta",
            "us": 0,
            "them": 2,
            "date": "2026-05-18T20:00:00Z",
            "stage": "Ligaen",
            "bo3": true
          },
          {
            "opponent": "Linx Legacy",
            "us": 2,
            "them": 0,
            "date": "2026-05-28T19:25:00Z",
            "stage": "Ligaen",
            "bo3": true
          },
          {
            "opponent": "Team Eclipse",
            "us": 2,
            "them": 0,
            "date": "2026-06-04T20:00:00Z",
            "stage": "Ligaen",
            "bo3": true
          },
          {
            "opponent": "XI Esport",
            "us": 13,
            "them": 8,
            "date": "2026-06-12T18:00:00Z",
            "stage": "Playoff",
            "map": "Nuke"
          },
          {
            "opponent": "MASONIC",
            "us": 2,
            "them": 1,
            "date": "2026-06-12T19:45:00Z",
            "stage": "Playoff",
            "bo3": true
          },
          {
            "opponent": "Washed",
            "us": 0,
            "them": 2,
            "date": "2026-06-13T14:15:00Z",
            "stage": "Playoff",
            "bo3": true
          },
          {
            "opponent": "STATE",
            "us": 1,
            "them": 2,
            "date": "2026-06-13T18:30:00Z",
            "stage": "Playoff",
            "bo3": true
          }
        ],
        "next": null
      }
    ]
  };;

  /* ---------- player profiles ---------- */
  const X = (h) => ({ label: "@" + h, href: "https://x.com/" + h, x: true });
  // current roster only (same as the roster section); gameday graphics pick their player from here
  const PLAYERS = {
    bl4ze:     { num: "01", name: "Bl4ze",     role: "AWP", flag: "dk", country: "Denmark", born: "2013-06-18",     links: [X("Bl4zE_10cs"), { label: "HLTV", href: "https://www.hltv.org/player/25484/bl4ze" }],
                 clip: "TiredDeafChinchillaFunRun-fEpZ84X9JHAOHlZp",
                 video: { src: "assets/video/bl4ze-introduction.mp4", poster: "assets/video/bl4ze-introduction.jpg", title: "Bl4ze introduction" },
                 bio: "Starting five AWP. Officially joined the MASQ roster in December 2026 after starting as a stand-in." },
    redeye:    { num: "02", name: "redeye",    role: "In-game leader", flag: "dk", country: "Denmark",     links: [{ label: "HLTV", href: "https://www.hltv.org/player/25239/redeye" }],
                 video: { src: "assets/video/redeye-introduction.mp4", poster: "assets/video/redeye-introduction.jpg", title: "redeye introduction" },
                 bio: "Simon \u201credeye\u201d Niebe is back as the MASQ in-game leader. He first led the team from April to July 2026, including the POWER Ligaen Season 32 playoffs." },
    crax:      { num: "03", name: "Crax",      role: "Anchor & lurk", flag: "dk", country: "Denmark", born: "2007-08-12",     links: [X("craxcs2"), { label: "HLTV", href: "https://www.hltv.org/player/25951/crax" }],
                 clip: "BlindingConsiderateGalagoImGlitch-vdNkUf5LLNtAjVx5",
                 video: { src: "assets/video/crax-introduction.mp4", poster: "assets/video/crax-introduction.jpg", title: "Crax introduction" },
                 bio: "Holds sites as an anchor and works the map as a lurker for the MASQ starting five." },
    deeque:    { num: "04", name: "DeeQue",    role: "Rifler", flag: "dk", country: "Denmark", born: "2003-07-17",     links: [X("deequecs"), { label: "HLTV", href: "https://www.hltv.org/player/26397/deeque" }],
                 video: { src: "assets/video/deeque-introduction.mp4", poster: "assets/video/deeque-introduction.jpg", title: "DeeQue introduction" },
                 bio: "Rifler in the MASQ starting five in POWER Ligaen." },
    m4nse:     { num: "05", name: "m4nse",     role: "Rifler", flag: "dk", country: "Denmark",     links: [{ label: "HLTV", href: "https://www.hltv.org/player/26206/m4nse" }],
                 video: { src: "assets/video/m4nse-introduction.mp4", poster: "assets/video/m4nse-introduction.jpg", title: "m4nse introduction" },
                 bio: "Markus \u201cm4nse\u201d Hansen joined the MASQ starting five as a rifler in December 2026, coming from Linx Legacy." },
    nikiodoz:  { num: "HC", name: "nikiodoz",  role: "Head coach", flag: "dk", country: "Denmark", born: "1991-06-14", links: [X("nikiodoz_")],
                 bio: "Niki Tamjidi — head coach and Chief Sports Officer. A former professional basketball player and former CS2 in-game leader, he owns MASQ's competitive strategy and player development." }
  };

  // former players (photos in assets/img/former) for game graphics of tournaments they played
  const FORMER_PLAYERS = {
    inspire: { name: "Inspire", role: "Anchor" },
    redeye:  { name: "redeye",  role: "In-game leader" },
    z1noz:   { name: "Z1noz",   role: "AWP" },
    toby:    { name: "ToBy",    role: "In-game leader" },
    joker:   { name: "Joker",   role: "In-game leader" },
    davud:   { name: "Davud",   role: "AWP" },
    bloch:   { name: "BlocH",   role: "Anchor" },
    koei:    { name: "koei",    role: "Rifler" },
    finui:   { name: "Finui",   role: "In-game leader / AWP" },
    superflik: { name: "Superflik", role: "Rifler" },
  };

  // age from a "YYYY-MM-DD" birth date, so it stays right after every birthday
  const ageOf = (born) => {
    const [y, m, d] = born.split("-").map(Number), now = new Date();
    return now.getFullYear() - y - ((now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) ? 1 : 0);
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- nav ---------- */
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const toggle = $(".nav__toggle");
  const menu = $("#mobile-menu");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.hidden = !open;
    nav.classList.toggle("is-scrolled", open || window.scrollY > 30);
  };
  toggle.addEventListener("click", () => setMenu(menu.hidden));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));

  // active section highlight
  const links = $$(".nav__links a");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + e.target.id));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => io.observe(s));
  }

  /* ---------- results ---------- */
  if (!FALLBACK.history) FALLBACK.history = {"bl4ze":[{"season":"S32","team":"Sashi Academy","maps":14,"playoffMaps":5,"rating":1.2,"kd":1.23,"kills":239}],"superflik":[{"season":"S32","team":"MASQ","maps":20,"playoffMaps":9,"rating":1.02,"kd":0.9,"kills":300}],"crax":[{"season":"S31","team":"SERA Esport","maps":2,"playoffMaps":0,"rating":1.01,"kd":0.96,"kills":25}]}; // earlier POWER Ligaen seasons
  let STATS = FALLBACK;

  // one entry per season, newest first (older stats.json files had a single season at top level)
  const seasonsOf = (d) => (Array.isArray(d.seasons) && d.seasons.length
    ? d.seasons
    : [{ season: d.season, division: d.division, matches: d.matches || [], next: d.next }]);
  const seasonSelect = $("#season-select");
  let selected = null;

  function fillSeasons(data) {
    const list = seasonsOf(data);
    if (!selected || !list.some((x) => x.season === selected)) selected = list[0] && list[0].season;
    seasonSelect.innerHTML = list.map((x, i) =>
      `<option value="${esc(x.season)}"${x.season === selected ? " selected" : ""}>Season ${esc(String(x.season).replace(/^S/, ""))}${i === 0 ? " (current)" : ""}</option>`).join("");
    seasonSelect.closest(".season-pick").hidden = list.length < 2;
  }

  // results as match cards (newest first); next match first for the current season
  // Final placings PowerStats does not expose: add one line per finished season here.
  const SEASON_FINISH = { S32: "4th" };
  const SHOW_FIRST = 6; // phones show this many cards until "Show all" is pressed
  let filter = "all", expanded = false, view = "matches";
  let STANDINGS = {"updated":"2026-12-09","source":"liga.dust2.dk","seasons":{"S33":{"title":"POWER Ligaen · Regular season","zone":{"to":4,"label":"LAN finals"},"url":"https://liga.dust2.dk/hold/33/power-ligaen","rows":[{"pos":1,"team":"STATE","p":14,"w":11,"l":3,"rd":52,"pts":33,"logo":"69d526585395acad03eaf073"},{"pos":2,"team":"XI Esport","p":14,"w":9,"l":5,"rd":19,"pts":27,"logo":"xi2026"},{"pos":3,"team":"EAC EXTRA","p":14,"w":9,"l":5,"rd":22,"pts":27,"logo":"6ad8cb92f8f80593daa05f8f"},{"pos":4,"team":"MASONIC","p":14,"w":7,"l":7,"rd":11,"pts":21,"logo":"681a98d1a5f6e0345662e507"},{"pos":5,"team":"Linx Legacy","p":14,"w":6,"l":8,"rd":0,"pts":18,"logo":"64fe2ac081752bb6d4bfaf1e"},{"pos":6,"team":"ECSTATIC","p":14,"w":5,"l":9,"rd":-15,"pts":15,"logo":"671eac0f18a87be889efb5f9"},{"pos":7,"team":"struggletony","p":14,"w":5,"l":9,"rd":-19,"pts":15,"logo":"6aa14b6f38c6a4cc2d0326ac"},{"pos":8,"team":"MASQ","p":14,"w":4,"l":10,"rd":-70,"pts":12,"logo":"69d5269603f8b0840c5a771a"}]},"S32":{"title":"POWER Ligaen · Regular season","zone":{"to":8,"label":"LAN finals"},"url":"https://liga.dust2.dk/hold/32/power-ligaen","rows":[{"pos":1,"team":"Washed","p":3,"w":3,"l":0,"rd":23,"pts":null,"logo":null},{"pos":2,"team":"XI Esport","p":3,"w":3,"l":0,"rd":35,"pts":null,"logo":"61d51f7002e4ebae4ef6c19c"},{"pos":3,"team":"Sashi Academy","p":4,"w":3,"l":1,"rd":17,"pts":null,"logo":"63dc457b0f7452afdf09a851"},{"pos":4,"team":"struggletony","p":4,"w":3,"l":1,"rd":18,"pts":null,"logo":"6aa14b6f38c6a4cc2d0326ac"},{"pos":5,"team":"STATE","p":4,"w":3,"l":1,"rd":36,"pts":null,"logo":"69d526585395acad03eaf073"},{"pos":6,"team":"MASONIC","p":5,"w":3,"l":2,"rd":14,"pts":null,"logo":"681a98d1a5f6e0345662e507"},{"pos":7,"team":"Invicta","p":5,"w":3,"l":2,"rd":19,"pts":null,"logo":"6876e44b034bcf27c423ff66"},{"pos":8,"team":"MASQ","p":5,"w":3,"l":2,"rd":8,"pts":null,"logo":"69d5269603f8b0840c5a771a"},{"pos":9,"team":"Team Eclipse","p":5,"w":2,"l":3,"rd":-26,"pts":null,"logo":"68041598c34a266f5124ac6b"},{"pos":10,"team":"AaB Bulls","p":5,"w":2,"l":3,"rd":2,"pts":null,"logo":"61d51ecb4e07c7539c821906"},{"pos":11,"team":"L.820","p":5,"w":2,"l":3,"rd":-30,"pts":null,"logo":"69efb8b834d80ca68339d40d"},{"pos":12,"team":"Linx Legacy","p":4,"w":1,"l":3,"rd":-13,"pts":null,"logo":"64fe2ac081752bb6d4bfaf1e"},{"pos":13,"team":"Evo Novo","p":4,"w":1,"l":3,"rd":-37,"pts":null,"logo":"695a3f053faebab2d333d8ea"},{"pos":14,"team":"Fortress","p":4,"w":1,"l":3,"rd":-28,"pts":null,"logo":"64fe2dfab011401de7471328"},{"pos":15,"team":"FLOD","p":3,"w":0,"l":3,"rd":-25,"pts":null,"logo":null},{"pos":16,"team":"WAZABI","p":3,"w":0,"l":3,"rd":-13,"pts":null,"logo":"695a44e000864d9b265d3a4c"}],"bracket":{"title":"LAN finals · Playoffs","dates":"12–13 June 2026","result":"Finished 4th","size":[960,610],"labels":[{"x":0,"y":0,"t":"Upper bracket · Round 1","bo":"Bo1"},{"x":250,"y":0,"t":"Upper semifinals","bo":"Bo3"},{"x":500,"y":0,"t":"Semifinals","bo":"Bo3"},{"x":750,"y":0,"t":"Final","bo":"Bo3"},{"x":0,"y":420,"t":"Lower bracket · Round 1","bo":"Bo3"},{"x":250,"y":402,"t":"Lower round 2","bo":"Bo3"},{"x":750,"y":440,"t":"3rd place","bo":"Bo3"}],"matches":[{"id":"q1","x":0,"y":28,"a":"Washed","as":13,"b":"Invicta","bs":4},{"id":"q2","x":0,"y":116,"a":"STATE","as":13,"b":"Sashi Academy","bs":7},{"id":"q3","x":0,"y":204,"a":"MASQ","as":13,"b":"XI Esport","bs":8},{"id":"q4","x":0,"y":292,"a":"MASONIC","as":13,"b":"struggletony","bs":6},{"id":"u1","x":250,"y":72,"a":"STATE","as":2,"b":"Washed","bs":1},{"id":"u2","x":250,"y":248,"a":"MASQ","as":2,"b":"MASONIC","bs":1},{"id":"l1","x":0,"y":446,"a":"Sashi Academy","as":2,"b":"Invicta","bs":0},{"id":"l2","x":0,"y":534,"a":"struggletony","as":2,"b":"XI Esport","bs":0},{"id":"l3","x":250,"y":428,"a":"Washed","as":2,"b":"Sashi Academy","bs":0},{"id":"l4","x":250,"y":516,"a":"MASONIC","as":2,"b":"struggletony","bs":0},{"id":"s1","x":500,"y":176,"a":"STATE","as":1,"b":"MASONIC","bs":2},{"id":"s2","x":500,"y":350,"a":"MASQ","as":0,"b":"Washed","bs":2},{"id":"f","x":750,"y":281,"a":"MASONIC","as":1,"b":"Washed","bs":2},{"id":"t","x":750,"y":464,"a":"STATE","as":2,"b":"MASQ","bs":1}],"links":[{"from":"q1","to":"u1","slot":0,"lane":230},{"from":"q2","to":"u1","slot":1,"lane":230},{"from":"q3","to":"u2","slot":0,"lane":230},{"from":"q4","to":"u2","slot":1,"lane":230},{"from":"l1","to":"l3","slot":1},{"from":"l2","to":"l4","slot":1},{"from":"u1","to":"s1","slot":0,"lane":472},{"from":"u2","to":"s2","slot":0,"lane":472},{"from":"l3","to":"s2","slot":1,"lane":472},{"from":"l4","to":"s1","slot":1,"lane":488},{"from":"s1","to":"f","slot":0,"lane":730},{"from":"s2","to":"f","slot":1,"lane":730}]}}}}; // fallback copy of data/standings.json (from liga.dust2.dk); the live file replaces it
  fetch("data/standings.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { STANDINGS = d; render(STATS); }).catch(() => {});

  // Matches / Standings switch
  const viewTabs = $$(".rc-view [role=tab]");
  const setView = (v, focus) => {
    view = v;
    viewTabs.forEach((t) => {
      const on = (t.id === "tab-" + v);
      t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1;
      if (on && focus) t.focus();
    });
    render(STATS);
  };
  viewTabs.forEach((t, i) => {
    t.addEventListener("click", () => setView(t.id.replace("tab-", "")));
    t.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      setView(viewTabs[(i + 1) % viewTabs.length].id.replace("tab-", ""), true);
    });
  });

  // Team logos come from liga.dust2.dk (the same images PowerStats links to) and are copied into assets/img/teams
  // by scripts/update-logos.mjs, so the page makes no requests to Dust2. No logo, or a missing file: the team's initial.
  function teamMark(r, us) {
    if (us) return '<span class="st__logo st__logo--us"><img src="assets/img/brand/mask.webp?v=3" alt="" width="18" height="24"></span>';
    const id = String(r.logo || "").replace(/[^a-z0-9]/gi, "");
    const initial = `<b aria-hidden="true">${esc(String(r.team).trim().charAt(0).toUpperCase())}</b>`;
    return `<span class="st__logo">${initial}${id ? `<img src="assets/img/teams/${id}.png" alt="" width="26" height="26" loading="lazy" onerror="this.remove()">` : ""}</span>`;
  }

  // Playoff bracket (seasons MASQ reached the playoffs), from the results on liga.dust2.dk / PowerStats
  function renderBracket(st) {
    // Drawn from a layout in data/standings.json: each match has x/y (px, top-left of the card), links join a
    // match's winner to a slot (0 top, 1 bottom) of the next match. Card: 210 x 72, slots 36 px tall.
    const b = st.bracket, logos = {}, W = 210, H = 72, byId = {};
    st.rows.forEach((r) => { logos[r.team] = r; });
    b.matches.forEach((m) => { byId[m.id] = m; });
    const isUs = (t) => /^masq$/i.test(String(t).trim());
    const winner = (m) => (+m.as > +m.bs ? m.a : m.b);
    const side = (t, sc, win) => `<div class="br__team${win ? " win" : ""}${isUs(t) ? " us" : ""}">${teamMark(logos[t] || { team: t }, isUs(t))}<span>${esc(t)}</span><b>${esc(sc)}</b></div>`;
    const card = (m) => {
      const aWin = +m.as > +m.bs;
      return `<div class="br__match${isUs(m.a) || isUs(m.b) ? " has-us" : ""}" style="left:${+m.x}px;top:${+m.y}px">${side(m.a, m.as, aWin)}${side(m.b, m.bs, !aWin)}</div>`;
    };
    const paths = (b.links || []).map((l) => {
      const f = byId[l.from], t = byId[l.to];
      if (!f || !t) return "";
      const x1 = f.x + W, y1 = f.y + H / 2, x2 = t.x, y2 = t.y + (l.slot ? 54 : 18);
      const lane = l.lane != null ? +l.lane : (x1 + x2) / 2;
      const d = y1 === y2 ? `M${x1} ${y1}H${x2}` : `M${x1} ${y1}H${lane}V${y2}H${x2}`;
      return { d, us: isUs(winner(f)) };
    }).filter(Boolean);
    // dark halo under every line leaves a small gap where lines cross; MASQ's path drawn last, in red
    const svg = `<svg class="br__lines" width="${b.size[0]}" height="${b.size[1]}" aria-hidden="true">${
      paths.sort((a, c) => a.us - c.us).map((p) => `<path class="halo" d="${p.d}"/><path class="${p.us ? "us" : ""}" d="${p.d}"/>`).join("")}</svg>`;
    const labels = (b.labels || []).map((l) => `<h4 class="br__label" style="left:${+l.x}px;top:${+l.y}px">${esc(l.t)}${l.bo ? `<small>${esc(l.bo)}</small>` : ""}</h4>`).join("");
    return `<div class="br">
      <div class="st__head"><span>${esc(b.title)}${b.dates ? ` · ${esc(b.dates)}` : ""}</span>${b.result ? `<span class="br__res">${esc(b.result)}</span>` : ""}</div>
      <div class="br__scroll"><div class="br__board" style="width:${b.size[0]}px;height:${b.size[1]}px">${svg}${labels}${b.matches.map(card).join("")}</div></div>
    </div>`;
  }

  function renderStandings(season) {
    const box = $("#rc-standings");
    const st = STANDINGS && STANDINGS.seasons && STANDINGS.seasons[season];
    if (!st || !Array.isArray(st.rows) || !st.rows.length) {
      box.innerHTML = `<p class="rc-empty">No standings available for this season yet.</p>`;
      return;
    }
    const hasPts = st.rows.some((r) => r.pts != null);
    const zone = st.zone && st.zone.to;
    const sign = (n) => (n > 0 ? "+" + n : String(n));
    box.innerHTML = `
      <div class="st__head"><span>${esc(st.title || "Standings")}</span>${zone ? `<span class="st__key"><i></i>${esc(st.zone.label)}</span>` : ""}</div>
      <div class="st__wrap"><table class="st__table">
        <thead><tr><th scope="col" class="c">#</th><th scope="col">Team</th><th scope="col" class="n">P</th><th scope="col" class="n">W</th><th scope="col" class="n">L</th><th scope="col" class="n">RD</th>${hasPts ? '<th scope="col" class="n">Pts</th>' : ""}</tr></thead>
        <tbody>${st.rows.map((r) => {
          const us = /^masq$/i.test(String(r.team).trim());
          return `<tr class="${us ? "us" : ""}${zone && r.pos <= zone ? " zone" : ""}${zone && r.pos === zone ? " zone-end" : ""}">
            <td class="c">${esc(r.pos)}</td>
            <td class="t">${teamMark(r, us)}${esc(r.team)}</td>
            <td class="n">${esc(r.p)}</td><td class="n">${esc(r.w)}</td><td class="n">${esc(r.l)}</td>
            <td class="n ${r.rd > 0 ? "pos" : r.rd < 0 ? "neg" : ""}">${esc(sign(r.rd))}</td>
            ${hasPts ? `<td class="n b">${esc(r.pts ?? "")}</td>` : ""}
          </tr>`;
        }).join("")}</tbody>
      </table></div>
      <p class="st__src">Regular season table from <a href="${esc(st.url || "https://liga.dust2.dk")}" target="_blank" rel="noopener">liga.dust2.dk ↗</a>${STANDINGS.updated ? ", checked " + esc(new Date(STANDINGS.updated).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })) : ""}.</p>`;
    if (st.bracket) box.insertAdjacentHTML("beforeend", renderBracket(st));
  }
  const isPo = (m) => /playoff/i.test(m.stage || "");
  const fullDate = (d) => (d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Copenhagen" }) : "");
  $$("#rc-filters button").forEach((btn) => btn.addEventListener("click", () => { filter = btn.dataset.f; expanded = false; render(STATS); }));
  $("#rc-more").addEventListener("click", () => { expanded = !expanded; render(STATS); });

  function render(data) {
    const list = seasonsOf(data);
    const sea = list.find((x) => x.season === selected) || list[0] || { matches: [] };
    const isCurrent = sea === list[0];
    const matches = Array.isArray(sea.matches) ? sea.matches : [];
    const wins = matches.filter((m) => +m.us > +m.them).length;
    const rate = matches.length ? Math.round((wins / matches.length) * 100) : 0;
    const finish = SEASON_FINISH[sea.season];
    $("#rc-record").innerHTML = (matches.length
      ? `${wins} W <span>/</span> ${matches.length - wins} L <span>· ${rate}%</span>`
      : "") + (finish ? ` <em class="rc-finish">Finished ${esc(finish)}</em>` : "");

    const hasPo = matches.some(isPo);
    $("#rc-matches").hidden = view !== "matches";
    $("#rc-standings").hidden = view !== "standings";
    if (view === "standings") renderStandings(sea.season);
    $("#rc-filters").hidden = !hasPo || view !== "matches";
    if (!hasPo) filter = "all";
    $$("#rc-filters button").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.f === filter)));

    const shown = matches.filter((m) => filter === "all" || (filter === "playoff" ? isPo(m) : !isPo(m))).slice().reverse();
    let cards = shown.map((m) => {
      const w = +m.us > +m.them, po = isPo(m);
      const fmt = m.bo3 ? "Bo3" : (m.map || "");
      return `<article class="rc-card ${w ? "w" : "l"}">
        <span class="rc-wm" aria-hidden="true">${esc(m.map || (m.bo3 ? "Bo3" : ""))}</span>
        <div class="rc-top"><span>${esc(fullDate(m.date))}</span><span class="rc-chip${po ? " rc-chip--po" : ""}">${po ? "Playoffs" : "League"}${fmt ? " · " + esc(fmt) : ""}</span></div>
        <div class="rc-opp"><small>MASQ vs</small>${esc(m.opponent)}</div>
        <div class="rc-score" aria-label="${esc(`${w ? "Win" : "Loss"} ${m.us}–${m.them}`)}"><span class="${w ? "" : "lo"}">${esc(m.us)}</span><span class="lo">–</span><span class="${w ? "lo" : ""}">${esc(m.them)}</span><b class="rc-res">${w ? "WIN" : "LOSS"}</b></div>
      </article>`;
    }).join("");

    if (isCurrent && sea.next && sea.next.opponent && filter !== "playoff") {
      const d = sea.next.date ? new Date(sea.next.date) : null;
      const when = d && !isNaN(d) ? d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Copenhagen" }) : "Date TBA";
      cards = `<article class="rc-card rc-next">
        <div class="rc-top"><span>${esc(when)}</span><span class="rc-chip rc-chip--po">Next match</span></div>
        <div class="rc-opp"><small>MASQ vs</small>${esc(sea.next.opponent)}</div>
        <div class="rc-score"><span class="lo">vs</span></div>
      </article>` + cards;
    }
    const grid = $("#rc-grid");
    grid.innerHTML = cards || `<p class="rc-empty">No matches recorded yet.</p>`;
    // on phones, keep the list short until asked
    const total = grid.children.length, small = matchMedia("(max-width: 640px)").matches;
    const more = $("#rc-more");
    if (small && total > SHOW_FIRST) {
      [...grid.children].forEach((c, i) => { c.hidden = !expanded && i >= SHOW_FIRST; });
      more.hidden = false;
      more.textContent = expanded ? "Show fewer" : `Show all ${total} matches`;
    } else { more.hidden = true; }

    if (data.updated) {
      const d = new Date(data.updated);
      if (!isNaN(d)) $("#stats-updated").textContent = `Stats from ${data.source || "PowerStats.dk"}, updated ${d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Copenhagen" })}.`;
    }
  }

  seasonSelect.addEventListener("change", () => { selected = seasonSelect.value; expanded = false; render(STATS); });
  matchMedia("(max-width: 640px)").addEventListener("change", () => render(STATS));
  fillSeasons(FALLBACK);
  render(FALLBACK);
  fetch("data/stats.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((d) => {
      if (d && (seasonsOf(d)[0].matches || []).length) { STATS = d; fillSeasons(d); render(d); if (typeof renderEvents === "function") renderEvents(); }
      else if (d && d.players) { STATS = Object.assign({}, FALLBACK, { players: d.players, updated: d.updated }); }
    })
    .catch(() => {});

  /* ---------- player modal ---------- */
  const modal = $("#player-modal");
  const STAT_LABELS = [["rating", "Rating 3.0"], ["maps", "Maps"], ["adr", "ADR"], ["kd", "K/D"], ["hs", "HS %"], ["kast", "KAST %"], ["opening", "Opening duels won %"]];
  const xIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';

  function openPlayer(id) {
    const p = PLAYERS[id];
    if (!p) return;
    const img = $("#pm-img");
    img.src = `assets/img/players/${id}.webp${IMG_V}`;
    img.alt = p.name;
    $("#pm-role").textContent = p.role;
    $("#pm-name").textContent = p.name;
    $("#pm-flag").innerHTML = `<i class="flag flag--${esc(p.flag)}"></i>${esc(p.country)}${p.born ? `<span class="modal__age"><small>Age</small>${ageOf(p.born)}</span>` : ""}`;
    $("#pm-bio").textContent = p.bio;
    const ps = (STATS.players || {})[id] || {};
    const fmt = (k, v) => (k === "rating" || k === "kd" ? Number(v).toFixed(2) : k === "maps" || k === "kills" ? v : Number(v).toFixed(1));
    const rows = STAT_LABELS.filter(([k]) => ps[k] != null && ps[k] !== "")
      .map(([k, l]) => `<div class="${k === "rating" ? "is-key" : ""}"><dt>${l}</dt><dd>${esc(fmt(k, ps[k]))}</dd></div>`).join("");
    $("#pm-stats").innerHTML = rows;
    $("#pm-statnote").textContent = rows
      ? `${STATS.statsScope || "Power Ligaen " + (STATS.season || "")} · Source: PowerStats.dk`
      : (id === "nikiodoz" ? "" : "No Power Ligaen stats for MASQ yet this season · PowerStats.dk");
    // earlier POWER Ligaen seasons (league + playoffs only, no divisions or qualifiers)
    const hist = ((STATS.history || {})[id] || []).slice().sort((a, b) => String(b.season).localeCompare(String(a.season), undefined, { numeric: true }));
    const hb = $("#pm-hist");
    hb.hidden = !hist.length;
    hb.innerHTML = hist.length ? `<h4>Previous POWER Ligaen seasons</h4>
      <table><thead><tr><th>Season</th><th>Team</th><th class="n">Maps</th><th class="n">Rating</th><th class="n">K/D</th></tr></thead><tbody>${
        hist.map((h) => `<tr><td>${esc(String(h.season).replace(/^S/, "Season "))}</td><td>${esc(h.team || "")}</td><td class="n">${esc(h.maps)}${h.playoffMaps ? `<small> (${esc(h.playoffMaps)} playoff)</small>` : ""}</td><td class="n">${h.rating != null ? Number(h.rating).toFixed(2) : "–"}</td><td class="n">${h.kd != null ? Number(h.kd).toFixed(2) : "–"}</td></tr>`).join("")
      }</tbody></table>` : "";
    $("#pm-links").innerHTML = p.links.map((l, i) =>
      `<a class="btn ${i === 0 ? "btn--light" : "btn--ghost"}" href="${esc(l.href)}" target="_blank" rel="noopener">${l.x ? xIcon : ""}${esc(l.label)}</a>`).join("");
    // Twitch clip highlight (the embed only plays on the site's own domain, so "parent" is filled in here)
    const clipBox = $("#pm-clip"), clipFrame = $("#pm-clipframe");
    clipFrame.innerHTML = "";
    const vidBox = $("#pm-video");
    vidBox.innerHTML = p.video ? `<video controls playsinline preload="none" poster="${esc(p.video.poster)}" title="${esc(p.video.title || p.name)}"><source src="${esc(p.video.src)}" type="video/mp4"></video>` : "";
    vidBox.hidden = !p.video;
    clipFrame.hidden = !p.clip;
    $("#pm-cliplink").hidden = !p.clip;
    $("#pm-cliphead").textContent = p.video && p.clip ? "Highlights" : "Highlight";
    clipBox.hidden = !p.clip && !p.video;
    if (p.clip) {
      const clipUrl = "https://clips.twitch.tv/" + encodeURIComponent(p.clip);
      $("#pm-cliplink").href = clipUrl;
      // poster first; the Twitch player loads only when the visitor presses play
      clipFrame.innerHTML = `<a class="modal__clipfallback" href="${clipUrl}" target="_blank" rel="noopener"><span>▶</span>Play ${esc(p.name)}'s highlight</a>`;
      const host = location.hostname;
      if (host) {
        $("a", clipFrame).addEventListener("click", (e) => {
          e.preventDefault();
          const parents = [host, host.startsWith("www.") ? host.slice(4) : "www." + host].map((h) => "&parent=" + encodeURIComponent(h)).join("");
          const f = document.createElement("iframe");
          f.src = `https://clips.twitch.tv/embed?clip=${encodeURIComponent(p.clip)}${parents}&autoplay=true`;
          f.title = `${p.name} highlight`;
          f.allow = "autoplay; fullscreen"; f.setAttribute("allowfullscreen", ""); f.setAttribute("scrolling", "no");
          clipFrame.innerHTML = ""; clipFrame.appendChild(f);
        });
      }
    }
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
  }
  $$(".card[data-player]").forEach((c) => c.addEventListener("click", () => openPlayer(c.dataset.player)));
  modal.addEventListener("close", () => { $("#pm-clipframe").innerHTML = ""; $("#pm-video").innerHTML = ""; });
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) modal.close ? modal.close() : modal.removeAttribute("open");
  });

  /* ---------- hero crack: red ember only while the cursor is on the crack ---------- */
  const hero = $(".hero");
  const spine = $("#crk-spine path"); // main fracture line
  const crackSvg = $(".hero__crack");
  if (hero && spine && crackSvg && matchMedia("(hover: hover)").matches) {
    // sample the fracture line once (in SVG units)
    const len = spine.getTotalLength();
    const pts = Array.from({ length: 160 }, (_, i) => spine.getPointAtLength((len * i) / 159));
    let target = 0, cur = 0, raf = 0;
    const tick = () => {
      cur += (target - cur) * (target > cur ? .22 : .08); // quick to ignite, slow to cool
      hero.style.setProperty("--heat", cur.toFixed(3));
      raf = Math.abs(target - cur) > .003 ? requestAnimationFrame(tick) : 0;
      if (!raf) hero.style.setProperty("--heat", target.toFixed(3));
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    hero.addEventListener("pointermove", (e) => {
      const m = crackSvg.getScreenCTM();
      if (!m) return;
      let best = Infinity;
      for (const p of pts) {
        const x = m.a * p.x + m.c * p.y + m.e, y = m.b * p.x + m.d * p.y + m.f;
        const d = (x - e.clientX) ** 2 + (y - e.clientY) ** 2;
        if (d < best) best = d;
      }
      target = Math.max(0, 1 - Math.sqrt(best) / 45); // lit within ~45px of the crack
      kick();
    });
    hero.addEventListener("pointerleave", () => { target = 0; kick(); });
  }

  /* ---------- sponsor ticker: always full, at any screen width ---------- */
  const track = $(".ticker__track");
  if (track) {
    const base = $(".ticker__set", track);
    const fill = () => {
      $$(".ticker__set", track).slice(1).forEach((n) => n.remove());
      const w = base.getBoundingClientRect().width;
      if (!w) return;
      const copies = Math.ceil(window.innerWidth / w) + 1;
      for (let i = 0; i < copies; i++) {
        const c = base.cloneNode(true);
        c.setAttribute("aria-hidden", "true");
        $$("img", c).forEach((im) => (im.alt = ""));
        $$("a", c).forEach((a) => { a.tabIndex = -1; });
        track.appendChild(c);
      }
      track.style.setProperty("--set-w", w + "px");
      track.style.setProperty("--tick-dur", Math.round(w / 40) + "s"); // ~40px per second
    };
    const imgs = $$("img", base);
    Promise.all(imgs.map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))).then(fill);
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fill, 150); });
  }

  /* ---------- Twitch: pop-up while MASQ_Official is live ----------
     Live status comes from DecAPI (public, no key, CORS-enabled), checked on load and every 2 min.
     Add #live-demo to the URL to preview the pop-up. */
  const TWITCH = "masq_official";
  const live = $("#live");
  if (live) {
    let shown = false, dismissed = false;
    try { dismissed = sessionStorage.getItem("masq-live-dismissed") === "1"; } catch {}
    const txt = (path) => fetch(`https://decapi.me/twitch/${path}/${TWITCH}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : Promise.reject())).then((t) => t.trim());
    const isErr = (t) => !t || /offline|not found|error|invalid|no user|could not/i.test(t);

    const showLive = (title, game, uptime) => {
      document.body.classList.add("is-live");
      if (title && !isErr(title)) $("#live-title").textContent = title;
      $("#live-meta").textContent = [game && !isErr(game) ? game : "", uptime ? "Live for " + uptime : "twitch.tv/MASQ_Official"].filter(Boolean).join(" · ");
      if (dismissed || shown) return;
      const host = location.hostname;
      if (host && matchMedia("(min-width: 641px)").matches && !$("iframe", $("#live-player"))) {
        const f = document.createElement("iframe");
        const parents = [host, host.startsWith("www.") ? host.slice(4) : "www." + host].map((h) => "&parent=" + encodeURIComponent(h)).join("");
        f.src = `https://player.twitch.tv/?channel=${TWITCH}${parents}&muted=true&autoplay=true`;
        f.title = "MASQ live on Twitch"; f.allow = "autoplay; fullscreen"; f.loading = "lazy";
        $("#live-player").appendChild(f);
      }
      live.hidden = false; shown = true;
    };
    const hideLive = () => {
      document.body.classList.remove("is-live");
      live.hidden = true; shown = false; $("#live-player").innerHTML = "";
    };
    $("[data-live-close]", live).addEventListener("click", () => {
      live.hidden = true; $("#live-player").innerHTML = ""; dismissed = true;
      try { sessionStorage.setItem("masq-live-dismissed", "1"); } catch {}
    });

    const check = async () => {
      try {
        const up = await txt("uptime");
        if (isErr(up)) return hideLive();
        const [title, game] = await Promise.all([txt("title").catch(() => ""), txt("game").catch(() => "")]);
        showLive(title, game, up);
      } catch { /* service unreachable: leave the page as it is */ }
    };
    if (location.hash === "#live-demo") {
      showLive("MASQ vs EAC EXTRA — POWER Ligaen", "Counter-Strike", "1 hour, 12 minutes");
    } else {
      check();
      setInterval(() => { if (!document.hidden) check(); }, 120000);
    }
  }

  /* ---------- social: latest X / Instagram posts ----------
     Post links live in data/social.json. Nothing loads from X or Instagram until the visitor
     clicks "Show posts" (those embeds can set cookies); the choice is remembered per platform. */
  const SOCIAL_FALLBACK = {"updated": "2026-12-09", "x": ["https://x.com/MASQ_CS2/status/2130024535135318465", "https://x.com/MASQ_CS2/status/2130014591820165357", "https://x.com/MASQ_CS2/status/2127474587554497000", "https://x.com/MASQ_CS2/status/2127387171677999320"], "instagram": ["https://www.instagram.com/reel/DaKgy9Ao4Eh/", "https://www.instagram.com/p/DZz2gHcoUj-/", "https://www.instagram.com/reel/DZmMJvII808/", "https://www.instagram.com/p/DZknMqrCIh8/", "https://www.instagram.com/p/DYKlbiFiL7f/", "https://www.instagram.com/p/DX6xWZ7DLA3/"]};
  const PLAT = {
    x: { name: "X", profile: "https://x.com/MASQ_CS2", script: "https://platform.twitter.com/widgets.js",
         block: (u) => `<blockquote class="twitter-tweet" data-theme="dark" data-dnt="true" data-conversation="none"><a href="${esc(u)}"></a></blockquote>`,
         run: () => window.twttr && window.twttr.widgets && window.twttr.widgets.load() },
    instagram: { name: "Instagram", profile: "https://www.instagram.com/masq_cs2/", script: "https://www.instagram.com/embed.js",
         // no caption: the white Instagram header/footer is cropped away by .ig__frame, leaving only the media
         block: (u) => `<div class="ig__frame"><blockquote class="instagram-media" data-instgrm-permalink="${esc(u)}" data-instgrm-version="14"></blockquote></div>
           <a class="ig__bar" href="${esc(u)}" target="_blank" rel="noopener"><span>${/\/reel\//.test(u) ? "Reel" : "Post"} · @masq_cs2</span>View on Instagram ↗</a>`,
         run: () => window.instgrm && window.instgrm.Embeds && window.instgrm.Embeds.process() },
  };
  const feeds = { x: $("#social-x"), instagram: $("#social-instagram") };
  if (feeds.x) {
    let SOCIAL = SOCIAL_FALLBACK;
    const loadedScripts = {};
    const consent = (k, v) => { try { if (v) localStorage.setItem("masq-embed-" + k, "1"); return localStorage.getItem("masq-embed-" + k) === "1"; } catch { return !!v; } };
    const footer = (k) => `<p class="feed__more"><a class="btn btn--ghost" href="${PLAT[k].profile}" target="_blank" rel="noopener">See all on ${PLAT[k].name}</a></p>`;

    function gate(k) {
      const n = (SOCIAL[k] || []).length;
      feeds[k].innerHTML = n
        ? `<div class="feed__gate"><p class="feed__gatetitle">${n} recent ${PLAT[k].name} posts</p>
             <p>Posts are loaded from ${PLAT[k].name}, which may set cookies.</p>
             <button class="btn btn--light" data-show="${k}">Show posts</button></div>${footer(k)}`
        : "";
      if (!n) return drop(k);
      const b = $("[data-show]", feeds[k]);
      if (b) b.addEventListener("click", () => { consent(k, true); show(k); });
    }

    // a platform that can't show previews is removed; with none left the section goes too
    function drop(k) {
      const tab = $(`.tab[data-tab="${k}"]`);
      if (tab) tab.remove();
      feeds[k].remove(); delete feeds[k];
      const left = Object.keys(feeds);
      if (!left.length) {
        $("#social").hidden = true;
        $$('a[href="#social"]').forEach((l) => l.remove());
      } else select(left[0]);
    }

    function show(k) {
      const list = SOCIAL[k] || [];
      if (!list.length) return drop(k);
      feeds[k].innerHTML = `<div class="feed__grid feed__grid--${k}">${list.map((u) => `<div class="feed__item">${PLAT[k].block(u)}</div>`).join("")}</div>${footer(k)}`;
      const after = () => {
        PLAT[k].run();
        // give the embeds time to render; if no preview appeared, remove this platform
        setTimeout(() => {
          if (!feeds[k]) return;
          const ok = $$("iframe", feeds[k]).some((f) => f.getBoundingClientRect().height > 60);
          if (!ok) drop(k);
        }, 7000);
      };
      if (loadedScripts[k]) return after();
      const sc = document.createElement("script");
      sc.src = PLAT[k].script; sc.async = true;
      sc.onload = () => { loadedScripts[k] = true; after(); };
      sc.onerror = () => drop(k);
      document.body.appendChild(sc);
    }

    const ready = {};
    const open = (k) => { if (ready[k]) return; ready[k] = true; consent(k) ? show(k) : gate(k); };

    // tabs
    const select = (k, focus) => {
      $$(".tab[data-tab]").forEach((t) => {
        const on = t.dataset.tab === k;
        t.classList.toggle("is-active", on);
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      Object.entries(feeds).forEach(([p, el]) => { el.hidden = p !== k; });
      if (feeds[k]) open(k);
    };
    $$(".tab[data-tab]").forEach((t) => {
      t.addEventListener("click", () => select(t.dataset.tab));
      t.addEventListener("keydown", (e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const all = $$(".tab[data-tab]"), i = all.indexOf(t);
        const n = all[(i + (e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length];
        select(n.dataset.tab, true);
      });
    });

    fetch("data/social.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-cache" })
      .then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { if (d) SOCIAL = d; })
      .catch(() => {})
      .finally(() => {
        Object.keys(feeds).forEach((k) => { if (!(SOCIAL[k] || []).length) drop(k); });
        const first = Object.keys(feeds)[0];
        if (first) select(first);
      });
  }

  /* ---------- reveal ---------- */

  /* ---------- next match + upcoming tournaments (data/events.json) ---------- */
  let EVENTS = {"updated":"2026-12-20","tournaments":[{"id":"prime-circuit-s1","name":"PRIME CIRCUIT","edition":"Series 1","logo":"assets/img/events/prime-circuit-series1.png","mark":"assets/img/events/prime-circuit-mark.png","start":"2026-12-10","end":"2026-12-14","region":"Europe · Online","format":"16 teams · Single elimination · All Bo3","prize":{"total":"$5,000","split":[["1st","$3,000"],["2nd","$1,000"],["3rd","$500"],["4th","$500"]]},"links":{"x":"https://x.com/prime_circuit01","stream":"https://www.twitch.tv/prime_community_a"},"matches":[{"stage":"Round of 16","bo":3,"time":"2026-12-10T21:00:00+01:00","opponent":"Banger Gang","opponentLogo":"assets/img/teams/banger-gang.png","stream":"https://www.twitch.tv/prime_community_a","opponentFlag":"tr","opponentCountry":"Turkey","result":{"us":1,"them":2,"maps":[{"us":8,"them":13},{"us":13,"them":9},{"us":9,"them":13}]},"lineup":["bl4ze","crax","deeque","superflik","joker"]}],"out":"Round of 16","road":true,"next":[{"stage":"Quarter-final","time":"2026-12-12T12:00:00+01:00"},{"stage":"Semi-final","time":"2026-12-13T15:00:00+01:00"},{"stage":"Grand final","time":"2026-12-14T15:00:00+01:00","final":true}]},{"id":"cct-contenders-eu12","name":"CCT Contenders","edition":"Europe #12","logo":"assets/img/events/cct-logo.png","mark":"assets/img/events/cct-mark.png","start":"2026-12-13","end":"2026-12-21","region":"Europe · Online","format":"16 teams · Double elimination · All Bo3","vrs":true,"prize":{"total":"$2,500","split":[["1st","$1,250"],["2nd","$750"],["3rd","$500"]]},"links":{"x":"https://x.com/CCT_CS","stream":"https://kick.com/cct_cs3"},"matches":[{"stage":"Round of 16","bo":3,"time":"2026-12-13T20:00:00+01:00","opponent":"DNK","opponentLogo":"assets/img/teams/dnk.png","opponentFlag":"kz","opponentCountry":"Kazakhstan","stream":"https://kick.com/cct_cs3","sponsor":"vitaminwell","maps":[{"name":"Cache","pick":"DNK","us":4,"them":13},{"name":"Ancient","pick":"MASQ","us":13,"them":11},{"name":"Anubis","pick":"Decider","us":4,"them":13}],"result":{"us":1,"them":2,"maps":[{"us":4,"them":13},{"us":13,"them":11},{"us":4,"them":13}]},"lineup":["bl4ze","crax","deeque","superflik","nikiodoz"]},{"stage":"Lower bracket R1","bo":3,"time":"2026-12-16T20:00:00+01:00","opponent":"1wing lab","stream":"https://kick.com/cct_cs3","sponsor":"barebells","opponentFlag":"by","opponentCountry":"Belarus","maps":[{"name":"Anubis","pick":"1wing lab","us":8,"them":13},{"name":"Nuke","pick":"MASQ","us":10,"them":13}],"result":{"us":0,"them":2,"maps":[{"us":8,"them":13},{"us":10,"them":13}]},"lineup":["bl4ze","crax","deeque","superflik","nikiodoz"]}],"next":[],"road":true,"out":"Lower bracket R1"},{"id":"power-ligaen-s34-qual","name":"POWER Ligaen","edition":"Season 34 Open Qualifiers","start":"2027-01-03","end":"2027-01-15","region":"Denmark · Online","format":"4 open qualifiers · 2 POWER Ligaen spots each · Double elimination · Bo1, Bo3 deciders","links":{"stream":"https://www.twitch.tv/dust2tv"},"next":[{"stage":"Open Qualifier 2","bo":1,"time":"2027-01-08T12:00:00+01:00","dateText":"8–9 Jan","note":"If not through yet"},{"stage":"Open Qualifier 3","bo":1,"time":"2027-01-10T12:00:00+01:00","dateText":"10 Jan","note":"If not through yet"},{"stage":"Open Qualifier 4","bo":1,"time":"2027-01-14T12:00:00+01:00","dateText":"14–15 Jan","note":"If not through yet"},{"stage":"POWER Ligaen Season 34","time":"2027-01-18T12:00:00+01:00","dateText":"18 Jan – 20 Mar","note":"If we qualify","final":true}],"logo":"assets/img/events/power-ligaen.png","mark":"assets/img/events/power-ligaen.png","road":true,"roadTitle":"Road to POWER Ligaen","matches":[{"stage":"Open Qualifier 1","bo":1,"time":"2027-01-03T20:00:00+01:00","dateText":"3 Jan","timeTBA":true,"opponent":"TBA","opponentFlag":"dk","opponentCountry":"Denmark"}],"prize":{"total":"95.000 DKK"}},{"id":"power-ligaen-s33","name":"POWER Ligaen","edition":"Season 33","start":"2026-09-14","end":"2026-11-09","region":"Denmark · Online","format":"8 teams · Double round-robin (Bo1) · Top 4 to the LAN finals","resultText":"Eliminated in the group stage · 8th","links":{"site":"https://liga.dust2.dk/hold/33/power-ligaen","stream":"https://www.twitch.tv/dust2tv"},"matches":[{"stage":"Open Qualifier 4","time":"2026-08-20T12:00:00+02:00","dateText":"Online","badge":{"text":"Qualified","kind":"w"}},{"stage":"Group stage","time":"2026-09-14T16:00:00Z","dateText":"14 Sep – 9 Nov","badge":{"text":"4–10 · 8th","kind":"l"},"out":true}],"next":[{"stage":"LAN finals","time":"2026-11-20T12:00:00+01:00","dateText":"20–21 Nov","final":true}],"logo":"assets/img/events/power-ligaen.png","mark":"assets/img/events/power-ligaen.png","prize":{"total":"95.000 DKK"}},{"id":"power-ligaen-s32","name":"POWER Ligaen","edition":"Season 32","start":"2026-04-20","end":"2026-06-13","region":"Denmark · Online + LAN in Odense","format":"Open qualifier · Online stage (Bo3) · 8-team LAN finals","resultText":"Finished 4th","prize":{"total":"100.000 DKK"},"links":{"site":"https://www.hltv.org/events/9145/power-ligaen-season-32","stream":"https://www.twitch.tv/dust2tv"},"matches":[{"stage":"Open Qualifier 1","time":"2026-04-01T12:00:00+02:00","dateText":"Online","badge":{"text":"Qualified","kind":"w"}},{"stage":"Online stage","time":"2026-04-27T20:00:00Z","dateText":"27 Apr – 4 Jun","badge":{"text":"3–2 · to the LAN finals","kind":"w"}},{"stage":"Upper bracket R1","bo":1,"time":"2026-06-12T18:00:00Z","opponent":"XI Esport","opponentFlag":"dk","opponentCountry":"Denmark","maps":[{"name":"Nuke","us":13,"them":8}],"result":{"us":13,"them":8,"maps":[{"us":13,"them":8}]},"lineup":["inspire","superflik","redeye","z1noz","toby"]},{"stage":"Upper semi-final","bo":3,"time":"2026-06-12T19:45:00Z","opponent":"MASONIC","opponentFlag":"dk","opponentCountry":"Denmark","maps":[{"name":"Inferno","pick":"MASQ","us":19,"them":17},{"name":"Overpass","pick":"MASONIC","us":10,"them":13},{"name":"Ancient","pick":"Decider","us":16,"them":13}],"result":{"us":2,"them":1,"maps":[{"us":19,"them":17},{"us":10,"them":13},{"us":16,"them":13}]},"lineup":["inspire","superflik","redeye","z1noz","toby"]},{"stage":"Semi-final","bo":3,"time":"2026-06-13T14:15:00Z","opponent":"Washed","opponentFlag":"dk","opponentCountry":"Denmark","result":{"us":0,"them":2,"maps":[{"us":7,"them":13},{"us":7,"them":13}]},"lineup":["inspire","superflik","redeye","z1noz","toby"],"maps":[{"name":"Mirage","pick":"MASQ","us":7,"them":13},{"name":"Nuke","pick":"Washed","us":7,"them":13}]},{"stage":"3rd place decider","bo":3,"time":"2026-06-13T18:30:00Z","opponent":"STATE","opponentFlag":"dk","opponentCountry":"Denmark","result":{"us":1,"them":2,"maps":[{"us":4,"them":13},{"us":13,"them":10},{"us":8,"them":13}]},"lineup":["inspire","superflik","redeye","z1noz","toby"],"maps":[{"name":"Mirage","pick":"MASQ","us":4,"them":13},{"name":"Nuke","pick":"STATE","us":13,"them":10},{"name":"Inferno","pick":"Decider","us":8,"them":13}]}],"next":[{"stage":"Grand final","time":"2026-06-13T21:00:00Z","dateText":"13 Jun","final":true}],"logo":"assets/img/events/power-ligaen.png","mark":"assets/img/events/power-ligaen.png"}]}; // fallback copy of data/events.json
  const TZ = "Europe/Copenhagen";
  // a match counts as live for 1 hour per map in the series: Bo1 = 1 h, Bo3 = 3 h, Bo5 = 5 h
  const matchLen = (m) => (Number(m && m.bo) || 3) * 3600e3;
  const NEXT_LEAD = 15 * 60e3; // the next match takes over no later than 15 minutes before it starts
  const fmtDay = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).format(d);
  const fmtTime = (d) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(d);
  const fmtRange = (a, b) => {
    const o = { timeZone: TZ, day: "numeric", month: "short" }, A = new Date(a + "T12:00:00Z"), B = new Date(b + "T12:00:00Z");
    const f = (x, opt) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...opt }).format(x);
    if (f(A, { month: "short" }) !== f(B, { month: "short" })) return `${f(A, o)} – ${f(B, { ...o, year: "numeric" })}`;
    return `${f(A, { day: "numeric" })}–${f(B, { ...o, year: "numeric" })}`;
  };
  const prizeBlock = (t, big) => t.prize ? `<div class="prize${big ? " prize--big" : ""}"><small>Total prize pool</small><strong>${esc(t.prize.total)}</strong>${
    ""}</div>` : "";
  let nmTimer = null;
  // game sponsor: set per match in data/events.json ("sponsor"), otherwise picked at random from the
  // partner pool, seeded by the match so every visitor sees the same one and it never changes on reload
  const GAME_SPONSORS = {
    iam: { name: "IAM Design In Progress", logo: "assets/img/sponsors/iam.png", href: "https://www.iamdip.com/" },
    vitaminwell: { name: "Vitamin Well", logo: "assets/img/sponsors/vitaminwell.png", href: "https://www.vitaminwell.com/" },
    barebells: { name: "Barebells", logo: "assets/img/sponsors/barebells.png", href: "https://barebells.com/" },
    nocco: { name: "NOCCO", logo: "assets/img/sponsors/nocco.png", href: "https://nocco.com/" },
  };
  // players who may not be shown next to an energy-drink sponsor (under 18): never paired with NOCCO
  const NO_NOCCO = new Set(["bl4ze"]);
  const noccoOnly = (m) => !!(m && m.sponsor === "nocco");
  const sponsorFor = (m, at, pk) => {
    if (m && GAME_SPONSORS[m.sponsor] && !(m.sponsor === "nocco" && NO_NOCCO.has(pk))) return GAME_SPONSORS[m.sponsor];
    const keys = Object.keys(GAME_SPONSORS).filter((k) => !(k === "nocco" && NO_NOCCO.has(pk)));
    const seed = String(at) + String((m && m.opponent) || "");
    let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return GAME_SPONSORS[keys[h % keys.length]];
  };
  const sponsorTag = (sp) => sp ? `<a class="nm__spon" href="${esc(sp.href)}" target="_blank" rel="noopener" aria-label="Presented by ${esc(sp.name)} (opens their website)"><small>Presented by</small><img src="${esc(sp.logo)}" alt="${esc(sp.name)}" height="30"></a>` : "";
  // map-by-map strip: [{ name, pick, us, them }]; a map without a score is the one being played (or still to come)
  const mapStrip = (maps, live) => {
    let cur = false;
    return `<ol class="mp">${maps.map((x) => {
      const done = x.us != null && x.them != null;
      const state = done ? (+x.us > +x.them ? "w" : "l") : (live && !cur ? (cur = true, "live") : "tbd");
      const pick = x.pick ? (/^decider$/i.test(x.pick) ? "Decider" : `${esc(x.pick)} pick`) : "";
      return `<li class="mp__map mp__map--${state}"><span class="mp__name">${esc(x.name || "TBA")}</span>${pick ? `<span class="mp__pick">${pick}</span>` : ""}<b class="mp__score">${done ? `<span class="${+x.us > +x.them ? "mp__win" : "mp__lose"}">${esc(x.us)}</span><i>–</i><span class="${+x.them > +x.us ? "mp__win" : "mp__lose"}">${esc(x.them)}</span>` : state === "live" ? `<span class="mp__live"><i></i>Live</span>` : "–"}</b></li>`;
    }).join("")}</ol>`;
  };
  const seriesOf = (maps) => maps.reduce((s, x) => (x.us != null && x.them != null ? (+x.us > +x.them ? s[0]++ : s[1]++, s) : s), [0, 0]);
  const TW_ICON = `<span class="nm__tw"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.3 3 3 6.4v13.2h4.6V22h2.6l2.4-2.4h3.7L21 14.9V3H4.3zm15 11.1-2.9 2.9h-4.6l-2.4 2.4V17H5.6V4.7h13.7v9.4zM16.4 8v4.9h-1.7V8h1.7zm-4.6 0v4.9h-1.7V8h1.7z"/></svg></span>`;
  const KICK_ICON = `<span class="nm__tw nm__tw--kick"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h6.5v5H12V5.5h2.5V3H21v6.5h-2.5V12h-2.5v0h2.5v2.5H21V21h-6.5v-2.5H12V16H9.5v5H3z"/></svg></span>`;
  const streamIcon = (u) => /kick\.com/i.test(u || "") ? KICK_ICON : /twitch\.tv/i.test(u || "") ? TW_ICON : "";
  // two possible opponents (e.g. "loser of" a match still to be played): both crests, both names
  const duoTeam = (m) => {
    const crest = (o) => `<span class="nm__crest nm__crest--sm">${o.logo ? `<img src="${esc(o.logo)}" alt="" width="110" height="104">` : `<b>?</b>`}</span>`;
    const line = (o) => `<span class="nm__duo-name"><b>${esc(o.name)}</b>${o.flag ? `<i class="flag flag--${esc(o.flag)}" title="${esc(o.country || "")}"></i>` : ""}</span>`;
    const [a, b] = m.opponents;
    return `<div class="nm__team nm__team--r nm__team--duo"><span class="nm__duo-crests">${crest(a)}${crest(b)}</span><div>${line(a)}<span class="nm__duo-or">or</span>${line(b)}${m.opponentNote ? `<span class="nm__nat">${esc(m.opponentNote)}</span>` : ""}</div></div>`;
  };
  const streamName = (u) => /kick\.com/i.test(u || "") ? "Kick" : /youtu/i.test(u || "") ? "YouTube" : "Twitch";

  // ---- last game: newest played match, from a result in data/events.json or from PowerStats ----
  const logoFor = (name) => {
    const n = String(name || "").toLowerCase();
    for (const sea of Object.values((STANDINGS && STANDINGS.seasons) || {})) for (const r of sea.rows || [])
      if (String(r.team).toLowerCase() === n && r.logo) return `assets/img/teams/${String(r.logo).replace(/[^a-z0-9]/gi, "")}.png`;
    return null;
  };
  let nmView = null;
  function setMatchView(v) {
    nmView = v;
    const next = v === "next";
    $("#nm").hidden = !next; $("#nl").hidden = next;
    [["#tab-next", next], ["#tab-last", !next]].forEach(([sel, on]) => { const b = $(sel); b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; });
    $("#next-title").textContent = next ? "Next game" : "Last game";
  }
  $("#tab-next") && $("#tab-next").addEventListener("click", () => setMatchView("next"));
  $("#tab-last") && $("#tab-last").addEventListener("click", () => setMatchView("last"));
  $("#nm-tabs") && $("#nm-tabs").addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { const v = nmView === "next" ? "last" : "next"; setMatchView(v); $(v === "next" ? "#tab-next" : "#tab-last").focus(); }
  });
  // game graphic for one played match (Last game card, and the pop-up from Past tournaments)
  const gameOf = (t, m) => ({ t, m: m.opponentLogo ? m : { ...m, opponentLogo: logoFor(m.opponent) }, at: new Date(m.time).getTime(), us: m.result.us, them: m.result.them, maps: m.result.maps || [], named: (m.maps || m.result.maps || []).some((x) => x.name) ? (m.maps || m.result.maps) : null });
  function gameCard(g) {
    const { t, m, at } = g, d = new Date(at), win = +g.us > +g.them;
    if (!renderEvents.pick || !PLAYERS[renderEvents.pick]) {
      let last = null; try { last = localStorage.getItem("masq-nm-pick"); } catch (e) {}
      const pool = Object.keys(PLAYERS).filter((k) => k !== last);
      renderEvents.pick = pool[Math.floor(Math.random() * pool.length)];
      try { localStorage.setItem("masq-nm-pick", renderEvents.pick); } catch (e) {}
    }
    // the featured player must have played this game: pick from the match lineup when we have it
    const lineup = ((g.m && g.m.lineup) || []).filter((id) => PLAYERS[id] || FORMER_PLAYERS[id]);
    let pk = renderEvents.pick;
    if (noccoOnly(g.m) && NO_NOCCO.has(pk)) pk = Object.keys(PLAYERS).find((k) => !NO_NOCCO.has(k));
    let pl = PLAYERS[pk], photo = `assets/img/players/${pk}.webp`;
    if (lineup.length) {
      if (renderEvents.seed == null) renderEvents.seed = Math.floor(Math.random() * 1000);
      let h = renderEvents.seed; for (const ch of String(at) + (g.m.opponent || "")) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
      const ok = noccoOnly(g.m) ? lineup.filter((id) => !NO_NOCCO.has(id)) : lineup;
      pk = (ok.length ? ok : lineup)[h % (ok.length ? ok : lineup).length];
      const former = !PLAYERS[pk] || FORMER_PLAYERS[pk] && FORMER_PLAYERS[pk].prefer;
      pl = former ? FORMER_PLAYERS[pk] : PLAYERS[pk];
      photo = former ? `assets/img/former/${pk}.webp` : `assets/img/players/${pk}.webp`;
    }
    const maps = g.maps.length ? g.maps.map((x) => `<li class="${+x.us > +x.them ? "w" : "l"}">${esc(x.us)}–${esc(x.them)}</li>`).join("") : g.map ? `<li>${esc(g.map)}</li>` : "";
    return `<article class="nm nl ${win ? "is-win" : "is-loss"}">
      <div class="nm__glow" aria-hidden="true"></div>
      <img class="nm__player" src="${esc(photo)}${IMG_V}" alt="" width="900" height="1213">
      <div class="nm__top">
        <div><p class="nm__kick">Final · ${esc(m.stage)}</p>${sponsorTag(sponsorFor(m, at, pk))}</div>
        <div class="nm__event">
          ${t.logo ? `<img class="nm__logo" src="${esc(t.logo)}" alt="${esc(t.name)} ${esc(t.edition || "")}" width="390" height="101">` : `<strong class="nm__evname">${esc(t.name)}</strong>`}
          <p>${esc(m.stage)} · Best of ${esc(m.bo || 1)}${t.vrs ? ` · <span class="vrs" title="Valve Regional Standings ranked event">VRS</span>` : ""}</p>
        </div>
      </div>
      <div class="nm__vs">
        <div class="nm__team"><span class="nm__crest nm__crest--us"><img src="assets/img/brand/mask.webp?v=3" alt="" width="70" height="94"></span><div><b>MASQ</b><span class="nm__nat"><i class="flag flag--dk"></i>Denmark</span></div></div>
        <div class="nl__score"><span class="nl__num" aria-label="${win ? "Win" : "Loss"} ${esc(g.us)} to ${esc(g.them)}"><b class="${win ? "w" : ""}">${esc(g.us)}</b><i>–</i><b class="${win ? "" : "w"}">${esc(g.them)}</b></span></div>
        <div class="nm__team nm__team--r"><span class="nm__crest">${m.opponentLogo ? `<img src="${esc(m.opponentLogo)}" alt="" width="110" height="83">` : `<b>?</b>`}</span><div><b>${esc(m.opponent || "")}</b>${m.opponentCountry ? `<span class="nm__nat">${m.opponentFlag ? `<i class="flag flag--${esc(m.opponentFlag)}"></i>` : ""}${esc(m.opponentCountry)}</span>` : ""}</div></div>
      </div>
      <p class="nm__tag"><b>${esc(pl.name)}</b> · ${esc(pl.role)}</p>
      <div class="nm__bar">
        <div class="nm__when nl__when"><small>Played</small><strong>${esc(fmtDay(d))}</strong></div>
        ${g.named || g.maps.length ? `<div class="nl__maps"><small>Maps</small>${mapStrip(g.named || g.maps.map((x, i) => ({ ...x, name: `Map ${i + 1}` })), false)}</div>` : (maps ? `<div class="nl__maps"><small>Map</small><ol>${maps}</ol></div>` : `<div class="nl__maps"><small>Series</small><strong>${win ? "Won" : "Lost"} ${esc(g.us)}–${esc(g.them)}</strong></div>`)}
        <div class="nm__watch"><small>${t.resultText ? esc(t.resultText) : t.out ? `Eliminated in the ${esc(t.out)}` : "More"}</small>
          <div class="nm__btns">${t.links && (t.links.x || t.links.site) ? `<a class="btn btn--ghost" href="${esc(t.links.x || t.links.site)}" target="_blank" rel="noopener">${t.id ? "Tournament" : "League"} ↗</a>` : ""}</div></div>
      </div>
    </article>`;
  }
  function renderLast(list, now, hasNext) {
    const games = [];
    list.forEach((t) => (t.matches || []).forEach((m) => { if (m.result) games.push({ t, m, at: new Date(m.time).getTime(), us: m.result.us, them: m.result.them, maps: m.result.maps || [], named: (m.maps || m.result.maps || []).some((x) => x.name) ? (m.maps || m.result.maps) : null }); }));
    ((STATS && STATS.matches) || []).forEach((p) => games.push({
      t: { name: "POWER Ligaen", logo: "assets/img/events/power-ligaen.png", links: { x: "https://liga.dust2.dk" } },
      m: { stage: p.stage === "Playoff" ? "POWER Ligaen · Playoffs" : "POWER Ligaen", opponent: p.opponent, bo: p.bo3 ? 3 : 1, opponentLogo: logoFor(p.opponent) },
      at: new Date(p.date).getTime(), us: p.us, them: p.them, maps: [], map: p.map,
    }));
    const g = games.filter((x) => x.at <= now).sort((a, b) => b.at - a.at)[0];
    const sec = $("#next"), box = $("#nl"), tabs = $("#nm-tabs");
    if (!g) { box.innerHTML = ""; tabs.hidden = true; sec.hidden = !hasNext; if (hasNext) setMatchView("next"); return; }
    box.innerHTML = gameCard(g);
    tabs.hidden = !hasNext;
    sec.hidden = false;
    if (!hasNext) setMatchView("last");
    else if (!nmView) setMatchView("next");
    else setMatchView(nmView);
  }

  // full road through a tournament: played games, the next one, and every round still possible
  // past: the step where MASQ went out gets the red dot, later rounds show "Not reached"
  const roadBlock = (t, ms, now, clickAttr, past) => {
    let up = false;
    let outAt = -1;
    if (past) ms.forEach((m, i) => { if (m.result || m.out) outAt = i; });
    const steps = ms.map((m, i) => {
      const d = new Date(m.time), done = !!m.result || !!m.badge || d.getTime() + matchLen(m) < now;
      const miss = past && i > outAt;
      const cls = miss ? "miss" : done ? "done" : (!up && (up = true)) ? "up" : "";
      const when = m.dateText ? esc(m.dateText) : `${esc(fmtDay(d))} · ${esc(fmtTime(d))}`;
      const opp = m.opponent ? `vs ${esc(m.opponent)}${m.opponentFlag ? ` <i class="flag flag--${esc(m.opponentFlag)}"></i>` : ""}` : m.vs ? `vs ${esc(m.vs)}` : "";
      const badge = m.result ? `<i class="road__res road__res--${+m.result.us > +m.result.them ? "w" : "l"}">${+m.result.us > +m.result.them ? "Won" : "Lost"} ${esc(m.result.us)}–${esc(m.result.them)}</i>`
        : m.badge ? `<i class="road__res road__res--${esc(m.badge.kind || "")}">${esc(m.badge.text)}</i>`
        : miss ? `<i class="road__res">Not reached</i>`
        : cls === "up" ? `<i class="road__res road__res--next">Next game</i>` : `<i class="road__res">${esc(m.note || "if we advance")}</i>`;
      const ca = clickAttr && m.result ? clickAttr(t, m) : "";
      return `<li class="road__step ${cls}${i === outAt ? " is-out" : ""}${m.final ? " road__step--final" : ""}${ca ? " is-click" : ""}"${ca}><span class="road__dot"></span><small>${esc(m.stage)}</small><b>${when}</b><em>${opp}</em>${badge}</li>`;
    }).join("");
    return `<div class="road"><p class="road__title">${past ? "Our run" : t.roadTitle && up ? esc(t.roadTitle) : up ? "Road to the grand final" : "Our results"}</p><ol class="road__list" style="--n:${ms.length}">${steps}</ol></div>`;
  };


  // pop-up game graphic for a played match in Past tournaments
  let gmLastFocus = null;
  function closeGame() {
    const gm = $("#gm"); if (!gm) return;
    gm.remove(); document.documentElement.classList.remove("gm-open");
    if (gmLastFocus) gmLastFocus.focus();
  }
  function openGame(g, from) {
    closeGame(); gmLastFocus = from || null;
    const gm = document.createElement("div");
    gm.id = "gm"; gm.className = "gm"; gm.setAttribute("role", "dialog"); gm.setAttribute("aria-modal", "true"); gm.setAttribute("aria-label", `MASQ vs ${g.m.opponent || ""}`);
    gm.innerHTML = `<div class="gm__box"><button type="button" class="gm__x" aria-label="Close">×</button>${gameCard(g)}</div>`;
    document.body.appendChild(gm); document.documentElement.classList.add("gm-open");
    gm.addEventListener("click", (e) => { if (e.target === gm || e.target.closest(".gm__x")) closeGame(); });
    gm.querySelector(".gm__x").focus();
  }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#gm")) closeGame(); });
  const pastBox = $("#ev-past");
  if (pastBox) {
    const pick = (e) => { const el = e.target.closest("[data-game]"); const g = el && renderEvents.games && renderEvents.games[+el.dataset.game]; if (g) { e.preventDefault(); openGame(g, el); } };
    pastBox.addEventListener("click", pick);
    pastBox.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") pick(e); });
  }
  function setEvTab(v) {
    renderEvents.evTab = v;
    const upOn = v === "up";
    $("#ev-list").hidden = !upOn; $("#ev-past").hidden = upOn;
    [["#tab-evup", upOn], ["#tab-evpast", !upOn]].forEach(([sel, on]) => { const b = $(sel); if (b) { b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; } });
    $("#ev-title").textContent = upOn ? "Tournaments" : "Past tournaments";
    $("#ev-eyebrow").textContent = upOn ? "Upcoming" : "Results";
    $("#ev-aside").textContent = upOn ? "Where MASQ competes next, with format and prize pool." : "Where MASQ has competed and how far we went.";
  }
  $("#tab-evup") && $("#tab-evup").addEventListener("click", () => setEvTab("up"));
  $("#tab-evpast") && $("#tab-evpast").addEventListener("click", () => setEvTab("past"));
  function renderEvents() {
    const now = Date.now(), list = (EVENTS && EVENTS.tournaments) || [];
    // next match: first match not finished yet (start + 3 h) across all tournaments
    const all = [];
    list.forEach((t) => (t.matches || []).forEach((m) => all.push({ t, m, at: new Date(m.time).getTime() })));
    // POWER Ligaen: the next fixture from PowerStats joins the schedule
    const psNext = STATS && STATS.next;
    if (psNext && psNext.date && psNext.opponent) {
      const at = new Date(psNext.date).getTime();
      if (!all.some((x) => Math.abs(x.at - at) < 3600e3)) all.push({
        t: { id: "power-ligaen", name: "POWER Ligaen", edition: "", logo: "assets/img/events/power-ligaen.png", links: { stream: "https://www.twitch.tv/dust2tv" } },
        m: { stage: psNext.stage || "POWER Ligaen", bo: psNext.bo || 1, time: psNext.date, opponent: psNext.opponent, ps: true },
        at,
      });
    }
    all.sort((a, b) => a.at - b.at);
    // finished early: a result was entered for the match, or PowerStats already has the score
    const played = (STATS && STATS.matches) || [];
    const finished = (x) => !!(x.m.result || (played.some((p) => p.opponent && x.m.opponent
      && p.opponent.toLowerCase() === String(x.m.opponent).toLowerCase()
      && Math.abs(new Date(p.date).getTime() - x.at) < 8 * 3600e3)));
    let i = all.findIndex((x) => x.at + matchLen(x.m) > now && !finished(x));
    // if the following match starts within 15 minutes (or already has), show that one instead
    while (i >= 0 && i + 1 < all.length && now >= all[i + 1].at - NEXT_LEAD) i++;
    const nx = i >= 0 ? all[i] : null;
    const nmSec = $("#next"), nm = $("#nm");
    clearInterval(nmTimer);
    if (nx && nm) {
      const { t, m, at } = nx, d = new Date(at), live = now >= at;
      const stream = m.stream || (t.links && t.links.stream);
      // featured player or coach: a new random pick on every page load (kept while the page is open)
      const keys = Object.keys(PLAYERS);
      if (!renderEvents.pick || !PLAYERS[renderEvents.pick]) {
        let last = null; try { last = localStorage.getItem("masq-nm-pick"); } catch (e) {}
        const pool = keys.filter((k) => k !== last); // never the same face twice in a row
        renderEvents.pick = pool[Math.floor(Math.random() * pool.length)];
        try { localStorage.setItem("masq-nm-pick", renderEvents.pick); } catch (e) {}
      }
      let pk = renderEvents.pick;
      if (noccoOnly(m) && NO_NOCCO.has(pk)) pk = keys.find((k) => !NO_NOCCO.has(k) && k !== renderEvents.pick) || pk;
      const pl = PLAYERS[pk];
      const dayKey = (x) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(x);
      const tmr = new Date(); tmr.setDate(tmr.getDate() + 1);
      const when = dayKey(d) === dayKey(new Date()) ? "Today" : dayKey(d) === dayKey(tmr) ? "Tomorrow" : "";
      const kickText = live ? `Live now · ${m.stage}` : when ? `${when} · ${m.stage}` : m.stage;
      const series = m.maps && m.maps.length ? seriesOf(m.maps) : null;
      nm.innerHTML = `<article class="nm${live ? " is-live" : ""}${series ? " nm--series" : ""}">
        <div class="nm__glow" aria-hidden="true"></div>
        <img class="nm__player" src="assets/img/players/${esc(pk)}.webp${IMG_V}" alt="" width="900" height="1213">
        <div class="nm__top">
          <div>${live && stream
            ? `<a class="nm__kick nm__kick--live" href="${esc(stream)}" target="_blank" rel="noopener">${streamIcon(stream)}${esc(kickText)}</a>`
            : `<p class="nm__kick">${esc(kickText)}</p>`}${sponsorTag(sponsorFor(m, at, pk))}</div>
          <div class="nm__event">
            ${t.logo ? `<img class="nm__logo" src="${esc(t.logo)}" alt="${esc(t.name)} ${esc(t.edition || "")}" width="390" height="101">` : `<strong>${esc(t.name)}</strong>`}
            <p>${esc(m.stage)} · Best of ${esc(m.bo || 3)}${t.vrs ? ` · <span class="vrs" title="Valve Regional Standings ranked event">VRS</span>` : ""}</p>
          </div>
        </div>
        <div class="nm__vs">
          <div class="nm__team"><span class="nm__crest nm__crest--us"><img src="assets/img/brand/mask.webp?v=3" alt="" width="70" height="94"></span><div><b>MASQ</b><span class="nm__nat"><i class="flag flag--dk"></i>Denmark</span></div></div>
          ${series ? `<div class="nl__score"><span class="nl__num" aria-label="Series ${series[0]} to ${series[1]}"><b class="${series[0] >= series[1] ? "w" : ""}">${series[0]}</b><i>–</i><b class="${series[1] >= series[0] ? "w" : ""}">${series[1]}</b></span></div>` : `<span class="nm__x">VS</span>`}
          ${m.opponents && m.opponents.length > 1 ? duoTeam(m) : `<div class="nm__team nm__team--r"><span class="nm__crest">${m.opponentLogo ? `<img src="${esc(m.opponentLogo)}" alt="" width="110" height="83">` : `<b>?</b>`}</span><div><b>${esc(m.opponent || "TBD")}</b>${m.opponentNote ? `<span class="nm__nat">${esc(m.opponentNote)}</span>` : ""}${m.opponentCountry ? `<span class="nm__nat">${m.opponentFlag ? `<i class="flag flag--${esc(m.opponentFlag)}"></i>` : ""}${esc(m.opponentCountry)}</span>` : ""}</div></div>`}
        </div>
        <p class="nm__tag"><b>${esc(pl.name)}</b> · ${esc(pl.role)}</p>
        <div class="nm__bar">
          <div class="nm__when">
            <small>${m.dateText && !m.timeTBA ? esc(m.dateText) : esc(new Intl.DateTimeFormat("en-GB", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" }).format(d))}</small>
            <strong>${m.timeTBA ? "Time TBA" : `${esc(fmtTime(d))}<em>CET</em>`}</strong>
            ${live ? `<span class="nm__live"><i></i>Live now</span>` : m.timeTBA ? "" : m.dateTBC ? `<span class="nm__count nm__count--tbc">Day to be confirmed</span>` : `<span class="nm__count" id="nm-count" aria-live="off"></span>`}
          </div>
          ${series ? `<div class="nl__maps"><small>Maps</small>${mapStrip(m.maps, live)}</div>` : `<div class="nm__prize">${t.prize ? `<small>Total prize pool</small><strong>${esc(t.prize.total)}</strong>` : ""}</div>`}
          <div class="nm__watch">
            <small>${live ? "Watch live" : "Watch"}</small>
            <div class="nm__btns">
              ${stream ? `<a class="btn btn--red${live ? " btn--live" : ""}" href="${esc(stream)}" target="_blank" rel="noopener">${live ? `${streamIcon(stream)}Watch live` : `${streamName(stream)} ↗`}</a>` : ""}
              ${t.links && t.links.x ? `<a class="btn btn--ghost" href="${esc(t.links.x)}" target="_blank" rel="noopener">Tournament ↗</a>` : ""}
            </div>
          </div>
        </div>
      </article>`;
      const c = $("#nm-count");
      if (c) {
        const tick = () => {
          let s = Math.max(0, Math.round((at - Date.now()) / 1000));
          if (s <= 0) { renderEvents(); return; }
          const dd = Math.floor(s / 86400), hh = Math.floor(s / 3600) % 24, mm = Math.floor(s / 60) % 60, ss = s % 60;
          const p = (n) => String(n).padStart(2, "0");
          c.innerHTML = dd ? `${dd}<i>d</i> ${p(hh)}<i>h</i> ${p(mm)}<i>m</i>` : `${p(hh)}<i>h</i> ${p(mm)}<i>m</i> ${p(ss)}<i>s</i>`;
        };
        tick(); nmTimer = setInterval(tick, 1000);
      } else if (live) {
        nmTimer = setInterval(renderEvents, 60e3);
        // while a match is live, look for a final score every 3 minutes so the next match can take over
        if (!renderEvents.poll) renderEvents.poll = setInterval(() => {
          fetch("data/stats.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => {
            if (d && d.matches) { STATS = d; renderEvents(); }
          }).catch(() => {});
          fetch("data/events.json?t=" + Date.now(), { cache: "no-store" }).then((r) => (r.ok ? r.json() : null)).then((d) => {
            if (d && d.tournaments) { EVENTS = d; renderEvents(); }
          }).catch(() => {});
        }, 180e3);
      }
    } else if (nm) nm.innerHTML = "";
    renderLast(list, now, !!nx);

    // upcoming / ongoing tournaments stay until the day after their last scheduled day;
    // after that, or once MASQ is out, they move to the Past tab
    const isPast = (t) => !!t.out || new Date(t.end + "T23:59:59+01:00").getTime() < now;
    const up = list.filter((t) => !isPast(t)).sort((a, b) => a.start.localeCompare(b.start));
    const past = list.filter(isPast).sort((a, b) => b.end.localeCompare(a.end));
    const evSec = $("#tournaments"), box = $("#ev-list"), pbox = $("#ev-past"), etabs = $("#ev-tabs");
    if ((!up.length && !past.length) || !box) { if (evSec) evSec.hidden = true; return; }
    const GAMES = [];
    const gameAttr = (t, m) => { GAMES.push(gameOf(t, m)); return ` data-game="${GAMES.length - 1}" role="button" tabindex="0" aria-label="Show game vs ${esc(m.opponent || "")}"`; };
    const card = (t, done) => {
      const done0 = done;
      const on = !done && new Date(t.start + "T00:00:00+01:00").getTime() <= now;
      const ms = (t.matches || []).concat(t.next || []).filter((m) => m.time).sort((a, b) => a.time.localeCompare(b.time));
      const tag = done ? (t.resultText ? esc(t.resultText) : t.out ? `Eliminated in the ${esc(t.out)}` : "Finished") : on ? "<i></i>Ongoing" : "Upcoming";
      return `<article class="ev${on ? " is-on" : ""}${done ? " is-past" : ""}">
        <div class="ev__brand">${t.mark ? `<img src="${esc(t.mark)}" alt="" width="112" height="92">` : ""}</div>
        <div class="ev__main">
          <span class="ev__tag">${tag}</span>${t.vrs ? `<span class="ev__vrs" title="Valve Regional Standings ranked event">VRS ranked</span>` : ""}
          <h3>${esc(t.name)}${t.edition ? ` <span>${esc(t.edition)}</span>` : ""}</h3>
          <p class="ev__meta">${esc(fmtRange(t.start, t.end))} · ${esc(t.region || "")}</p>
          <p class="ev__meta">${esc(t.format || "")}</p>
          ${ms.length && !t.road && !done0 ? `<ol class="ev__path">${(() => { let up = false; return ms.map((m) => {
            const d = new Date(m.time), done = !!m.result || d.getTime() + matchLen(m) < now;
            const cls = done ? "done" : (!up && (up = true)) ? "up" : "";
            const ca = done0 && m.result ? gameAttr(t, m) : "";
            return `<li class="${cls}${ca ? " is-click" : ""}"${ca}><span>${esc(m.stage)}</span><b>${m.dateText ? esc(m.dateText) : `${esc(fmtDay(d))} · ${esc(fmtTime(d))}`}</b>${m.opponent ? `<em>vs ${esc(m.opponent)}${m.opponentFlag ? ` <i class="flag flag--${esc(m.opponentFlag)}"></i>` : ""}</em>` : `<em>${esc(m.note || "if we advance")}</em>`}${m.result ? `<em class="ev__res">${+m.result.us > +m.result.them ? "Won" : "Lost"} ${esc(m.result.us)}–${esc(m.result.them)}</em>` : ""}</li>`;
          }).join(""); })()}</ol>` : ""}
          <div class="ev__links">
            ${t.links && t.links.stream ? `<a href="${esc(t.links.stream)}" target="_blank" rel="noopener">${streamName(t.links.stream)} ↗</a>` : ""}
            ${t.links && t.links.x ? `<a href="${esc(t.links.x)}" target="_blank" rel="noopener">X ↗</a>` : ""}
            ${t.links && t.links.site ? `<a href="${esc(t.links.site)}" target="_blank" rel="noopener">Event page ↗</a>` : ""}
          </div>
        </div>
        ${prizeBlock(t, true)}
        ${(t.road || done0) && ms.length ? roadBlock(t, ms, now, done0 ? gameAttr : null, done0) : ""}
      </article>`;
    };
    box.innerHTML = up.length ? up.map((t) => card(t, false)).join("") : `<p class="ev__empty">No tournaments scheduled right now.</p>`;
    if (pbox) pbox.innerHTML = past.map((t) => card(t, true)).join("");
    renderEvents.games = GAMES;
    if (etabs) {
      etabs.hidden = !past.length;
      if (!renderEvents.evTab) setEvTab(up.length ? "up" : "past");
    }
    evSec.hidden = false;
  }
  renderEvents();
  fetch("data/events.json?t=" + Math.floor(Date.now() / 60000), { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => { EVENTS = d; renderEvents(); }).catch(() => {});

  const revealTargets = $$(".sec-head, .card, .nm, .ev, .results__bar, .rc-grid, .about__copy, .pillar, .person, .logos li, .cta__grid > *");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach((el, i) => { el.classList.add("reveal"); el.style.transitionDelay = (i % 6) * 60 + "ms"; });
    const rio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); rio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach((el) => rio.observe(el));
  }

  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
