/* MASQ Gaming — site script
   - nav state + mobile menu
   - results/stats rendering (from data/stats.json, kept fresh by a GitHub Action)
   - player modal
   - scroll reveal */
(() => {
  "use strict";

  /* ---------- fallback data (POWER Ligaen season 33, from Dust2.dk) ---------- */
  const FALLBACK = {
    updated: null,
    source: "Dust2.dk",
    season: "S33",
    division: "POWER Ligaen",
    matches: [
      { opponent: "EAC EXTRA", us: 13, them: 11 },
      { opponent: "Linx Legacy", us: 4, them: 13 },
      { opponent: "STATE", us: 6, them: 13 },
      { opponent: "ECSTATIC", us: 1, them: 13 },
      { opponent: "XI Esport", us: 13, them: 7 },
      { opponent: "MASONIC", us: 3, them: 13 },
      { opponent: "struggletony", us: 13, them: 11 },
      { opponent: "XI Esport", us: 6, them: 13 },
      { opponent: "struggletony", us: 7, them: 13 },
      { opponent: "ECSTATIC", us: 13, them: 11 },
      { opponent: "Linx Legacy", us: 7, them: 13 },
      { opponent: "MASONIC", us: 2, them: 13 },
      { opponent: "STATE", us: 5, them: 13 },
      { opponent: "EAC EXTRA", us: 7, them: 13 }
    ],
    next: null,
    players: {}
  };

  /* ---------- player profiles ---------- */
  const X = (h) => ({ label: "@" + h, href: "https://x.com/" + h, x: true });
  const PLAYERS = {
    bl4ze:     { num: "01", name: "Bl4ze",     role: "AWP", flag: "dk", country: "Denmark",     links: [X("Bl4zE_10cs"), { label: "HLTV", href: "https://www.hltv.org/player/25484/bl4ze" }],
                 bio: "The AWPer of the MASQ starting five in POWER Ligaen." },
    joker:     { num: "02", name: "Joker",     role: "In-game leader", flag: "fr", country: "France",     links: [X("JokerMatlej"), { label: "HLTV", href: "https://www.hltv.org/player/25015/joker" }],
                 bio: "The in-game leader who calls the shots for the MASQ starting five in POWER Ligaen." },
    crax:      { num: "03", name: "Crax",      role: "Anchor & lurk", flag: "dk", country: "Denmark",     links: [X("craxcs2")],
                 bio: "Holds sites as an anchor and works the map as a lurker for the MASQ starting five." },
    deeque:    { num: "04", name: "DeeQue",    role: "Rifler", flag: "dk", country: "Denmark",     links: [X("deequecs")],
                 bio: "Rifler in the MASQ starting five in POWER Ligaen." },
    superflik: { num: "05", name: "Superflik", role: "Rifler", flag: "rs", country: "Serbia",     links: [X("superflikCS2")],
                 bio: "Rifler in the MASQ starting five in POWER Ligaen." },
    nikiodoz:  { num: "HC", name: "nikiodoz",  role: "Head coach", flag: "dk", country: "Denmark", links: [X("nikiodoz_")],
                 bio: "Niki Tamjidi — head coach and Chief Sports Officer. A former professional basketball player and former CS2 in-game leader, he owns MASQ's competitive strategy and player development." }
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
  let STATS = FALLBACK;

  function render(data) {
    const matches = Array.isArray(data.matches) ? data.matches : [];
    const wins = matches.filter((m) => +m.us > +m.them).length;
    const rounds = matches.reduce((n, m) => n + (+m.us || 0), 0);
    const set = (k, v) => { const el = $(`[data-stat="${k}"]`); if (el) el.textContent = v; };
    set("season", data.season || "—");
    set("played", data.played ?? matches.length);
    set("wins", data.wins ?? wins);
    set("rounds", data.roundsWon ?? rounds);

    // form: last 5, most recent last
    const last = matches.slice(-5);
    $("#form").innerHTML = last.map((m) => {
      const w = +m.us > +m.them;
      return `<b class="${w ? "w" : "l"}" title="${esc(m.opponent)} ${m.us}–${m.them}">${w ? "W" : "L"}</b>`;
    }).join("") || "<span class='next__meta'>No matches yet</span>";

    // match list, most recent first
    $("#matches").innerHTML = matches.map((m, i) => ({ m, i })).reverse().map(({ m, i }) => {
      const w = +m.us > +m.them;
      const label = m.label || `Match ${i + 1}`;
      const date = m.date ? new Date(m.date).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : (data.division || "");
      const inner = `
        <span class="match__round">${esc(label)}<small>${esc(date)}</small></span>
        <span class="match__opp"><span class="match__vs">vs</span>${esc(m.opponent)}</span>
        <span class="match__score"><span class="us">${esc(m.us)}</span><span class="them">${esc(m.them)}</span><span class="res ${w ? "res--w" : "res--l"}">${w ? "W" : "L"}</span></span>`;
      return `<li class="match ${w ? "is-win" : "is-loss"}">${inner}</li>`;
    }).join("");

    if (data.next && data.next.opponent) {
      $("#next-opp").textContent = "vs " + data.next.opponent;
      const d = data.next.date ? new Date(data.next.date) : null;
      $("#next-meta").textContent = d && !isNaN(d)
        ? d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) + (data.division ? " · " + data.division : "")
        : (data.division || "");
    }

    if (data.updated) {
      const d = new Date(data.updated);
      if (!isNaN(d)) $("#stats-updated").textContent = `Stats updated ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.`;
    }
  }

  render(FALLBACK);
  fetch("data/stats.json", { cache: "no-cache" })
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((d) => {
      if (d && Array.isArray(d.matches) && d.matches.length) { STATS = d; render(d); }
      else if (d && d.players) { STATS = Object.assign({}, FALLBACK, { players: d.players, updated: d.updated }); }
    })
    .catch(() => {});

  /* ---------- player modal ---------- */
  const modal = $("#player-modal");
  const STAT_LABELS = [["rating", "Rating"], ["kd", "K/D"], ["adr", "ADR"], ["hs", "HS %"], ["kast", "KAST %"], ["maps", "Maps"]];
  const xIcon = '<svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';

  function openPlayer(id) {
    const p = PLAYERS[id];
    if (!p) return;
    $("#pm-num").textContent = p.num;
    const img = $("#pm-img");
    img.src = `assets/img/players/${id}.webp`;
    img.alt = p.name;
    $("#pm-role").textContent = p.role;
    $("#pm-name").textContent = p.name;
    $("#pm-flag").innerHTML = `<i class="flag flag--${esc(p.flag)}"></i>${esc(p.country)}`;
    $("#pm-bio").textContent = p.bio;
    const ps = (STATS.players || {})[id] || {};
    $("#pm-stats").innerHTML = STAT_LABELS.filter(([k]) => ps[k] != null && ps[k] !== "")
      .map(([k, l]) => `<div><dt>${l}</dt><dd>${esc(ps[k])}</dd></div>`).join("");
    $("#pm-links").innerHTML = p.links.map((l, i) =>
      `<a class="btn ${i === 0 ? "btn--light" : "btn--ghost"}" href="${esc(l.href)}" target="_blank" rel="noopener">${l.x ? xIcon : ""}${esc(l.label)}</a>`).join("");
    if (typeof modal.showModal === "function") modal.showModal(); else modal.setAttribute("open", "");
  }
  $$(".card[data-player]").forEach((c) => c.addEventListener("click", () => openPlayer(c.dataset.player)));
  modal.addEventListener("click", (e) => {
    if (e.target === modal || e.target.closest("[data-close]")) modal.close ? modal.close() : modal.removeAttribute("open");
  });

  /* ---------- hero: 3D crack follows the pointer ---------- */
  const hero = $(".hero");
  const crackEl = $(".hero__crack");
  if (hero && crackEl && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let tx = 0, ty = 0, th = 0, cx = 0, cy = 0, ch = 0, raf = 0, idleT = 0;
    const tick = () => {
      cx += (tx - cx) * .09; cy += (ty - cy) * .09; ch += (th - ch) * .08;
      hero.style.setProperty("--mx", cx.toFixed(3));
      hero.style.setProperty("--my", cy.toFixed(3));
      hero.style.setProperty("--heat", ch.toFixed(3));
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) + Math.abs(th - ch) > .002 ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const goLive = () => {
      hero.classList.add("is-live");
      clearTimeout(idleT);
      idleT = setTimeout(() => { hero.classList.remove("is-live"); ["--mx", "--my", "--heat"].forEach((v) => hero.style.removeProperty(v)); tx = ty = th = cx = cy = ch = 0; }, 6000);
    };
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width) * 2 - 1;
      ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      const c = crackEl.getBoundingClientRect();
      const d = Math.abs(e.clientX - (c.left + c.width / 2));
      th = Math.max(0, 1 - d / 260); // hotter and wider near the crack
      goLive(); kick();
    });
    hero.addEventListener("pointerleave", () => { tx = ty = 0; th = 0; kick(); });
    // phones/tablets: tilt with the device where the browser allows it without a prompt
    window.addEventListener("deviceorientation", (e) => {
      if (e.gamma == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 25));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      th = .3 + Math.abs(tx) * .4;
      goLive(); kick();
    });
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
        track.appendChild(c);
      }
      track.style.setProperty("--set-w", w + "px");
      track.style.setProperty("--tick-dur", Math.round(w / 40) + "s"); // ~40px per second
    };
    const imgs = $$("img", base);
    Promise.all(imgs.map((im) => (im.complete ? 0 : new Promise((r) => { im.onload = im.onerror = r; })))).then(fill);
    let rt; window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fill, 150); });
  }

  /* ---------- reveal ---------- */
  const revealTargets = $$(".sec-head, .card, .statboard, .matches, .about__copy, .pillar, .person, .logos li, .cta__grid > *");
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealTargets.forEach((el, i) => { el.classList.add("reveal"); el.style.transitionDelay = (i % 6) * 60 + "ms"; });
    const rio = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); rio.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealTargets.forEach((el) => rio.observe(el));
  }

  const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
