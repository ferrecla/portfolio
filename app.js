/* Claudi Ferreira — portfólio
   Animações com Motion (motion.dev), importado direto do CDN. */

let M = null;
try {
  M = await import("https://cdn.jsdelivr.net/npm/motion@12/+esm");
} catch (err) {
  console.warn("Motion não carregou; a página segue sem animação.", err);
}

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canAnimate = !!(M && M.animate && !reduceMotion);

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const state = {
  lang: (localStorage.getItem("cf_lang") === "en" ? "en" : "pt"),
  filter: "all",
};

const UI = {
  pt: {
    nav: { works: "Trabalhos", about: "Sobre", contact: "Contato" },
    hero: {
      who: "Claudi Ferreira — São Paulo",
      avail: "Disponível para projetos",
      lines: [
        [{ t: "Luz, som" }],
        [{ t: "e" }, { t: "código.", serif: true }],
      ],
      lede: "Artista da cena, técnico de iluminação e som e desenvolvedor web. Faço trabalhos que circulam entre palco, tela e cidade.",
      cta1: "Ver trabalhos",
      cta2: "Falar comigo",
      scroll: "Role para ver",
      place: "São Paulo · Brasil",
    },
    works: {
      kicker: "Portfólio",
      title: "Trabalhos",
      titleEm: "selecionados",
      all: "Todos",
      open: "Ver ficha",
      empty: "Nenhum projeto nesta área.",
      count: (n) => `${n} ${n === 1 ? "projeto" : "projetos"}`,
    },
    about: {
      kicker: "Sobre",
      lead: "Duas frentes, uma mesma",
      leadEm: "pesquisa.",
      tags: ["Artes da cena", "Comunicação & Tech", "Produção cultural"],
      edu: "Formação",
    },
    contact: {
      kicker: "Contato",
      title: "Vamos trabalhar",
      titleEm: "juntos?",
      note: "Respondo em até dois dias úteis. O WhatsApp também está aberto para conversas rápidas.",
      links: [
        { k: "whatsapp", l: "WhatsApp", n: "Mensagem direta" },
        { k: "linkedin", l: "LinkedIn", n: "Perfil profissional" },
        { k: "github", l: "GitHub", n: "Código e projetos" },
        { k: "cargo", l: "Cargo", n: "Portfólio visual" },
        { k: "vera", l: "Vera", n: "Streaming de curtas" },
      ],
      top: "Voltar ao topo",
      foot: (y) => `© ${y} Claudi Ferreira · São Paulo`,
    },
    modal: { facts: "Ficha técnica", links: "Links", close: "Fechar" },
    areas: DATA.ui.pt.areas,
  },
  en: {
    nav: { works: "Work", about: "About", contact: "Contact" },
    hero: {
      who: "Claudi Ferreira — São Paulo",
      avail: "Available for projects",
      lines: [
        [{ t: "Light, sound" }],
        [{ t: "and" }, { t: "code.", serif: true }],
      ],
      lede: "Performing artist, lighting and sound technician and web developer. I make work that moves between stage, screen and city.",
      cta1: "See selected work",
      cta2: "Get in touch",
      scroll: "Scroll to explore",
      place: "São Paulo · Brazil",
    },
    works: {
      kicker: "Portfolio",
      title: "Selected",
      titleEm: "work",
      all: "All",
      open: "View details",
      empty: "No projects in this area.",
      count: (n) => `${n} ${n === 1 ? "project" : "projects"}`,
    },
    about: {
      kicker: "About",
      lead: "Two fronts, one same",
      leadEm: "research.",
      tags: ["Performing arts", "Communication & Tech", "Cultural production"],
      edu: "Education",
    },
    contact: {
      kicker: "Contact",
      title: "Let's work",
      titleEm: "together?",
      note: "I reply within two business days. WhatsApp is also open for quick conversations.",
      links: [
        { k: "whatsapp", l: "WhatsApp", n: "Direct message" },
        { k: "linkedin", l: "LinkedIn", n: "Professional profile" },
        { k: "github", l: "GitHub", n: "Code and projects" },
        { k: "cargo", l: "Cargo", n: "Visual portfolio" },
        { k: "vera", l: "Vera", n: "Short-film streaming" },
      ],
      top: "Back to top",
      foot: (y) => `© ${y} Claudi Ferreira · São Paulo`,
    },
    modal: { facts: "Details", links: "Links", close: "Close" },
    areas: DATA.ui.en.areas,
  },
};

const T = () => UI[state.lang];
const L = (obj) => obj[state.lang];

/* ── Helpers ──────────────────────────────────────────────────────── */

function uniqueBy(list, keyFn) {
  const seen = new Set();
  return list.filter((item) => {
    const k = keyFn(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

function coverIndex(id) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 5;
}

function projectsForFilter() {
  const list = DATA.projects.slice();
  if (state.filter === "all") return list;
  return list.filter((p) => p.areas.includes(state.filter));
}

/* ── Render ───────────────────────────────────────────────────────── */

function renderHead() {
  const t = T();
  $("#navWorks").textContent = t.nav.works;
  $("#navAbout").textContent = t.nav.about;
  $("#navContact").textContent = t.nav.contact;
  document.documentElement.lang = state.lang === "pt" ? "pt-BR" : "en";
  $$(".lang button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === state.lang)));
}

function renderHero() {
  const t = T();
  const h = t.hero;

  $("#heroEyebrow").innerHTML =
    `<span>${esc(h.who)}</span><span class="sep" aria-hidden="true"></span>` +
    `<span class="live"><i aria-hidden="true"></i>${esc(h.avail)}</span>`;

  $("#heroTitle").innerHTML = h.lines
    .map((line) => `<span class="line">${line.map((w) =>
      `<span class="word${w.serif ? " serif" : ""}">${esc(w.t)}</span>`).join(" ")}</span>`)
    .join("");

  $("#heroLede").textContent = h.lede;

  const arrow = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  $("#heroCta1").innerHTML = `${esc(h.cta1)}${arrow}`;
  $("#heroCta2").textContent = h.cta2;
  $("#scrollLabel").textContent = h.scroll;
  $("#heroPlace").textContent = h.place;
}

function renderMarquee() {
  const tools = uniqueBy([...DATA.tools.artes, ...DATA.tools.tech], (x) => x);
  const items = tools.map((name) => `<span class="marquee-item">${esc(name)}</span>`).join("");
  $("#marqueeTrack").innerHTML = items + items;
}

function renderFilters() {
  const t = T();
  const defs = [
    { id: "all", label: t.works.all },
    { id: "artes", label: t.areas.artes },
    { id: "tech", label: t.areas.tech },
  ];
  const box = $("#filters");
  box.innerHTML = defs.map((d) =>
    `<button type="button" class="filter" data-filter="${d.id}" aria-pressed="${d.id === state.filter}">${esc(d.label)}</button>`
  ).join("");
}

function cardHTML(p, index) {
  const t = T();
  const isFeatured = state.filter === "all" && index === 0;
  const media = p.img
    ? `<img src="${esc(p.img)}" alt="${esc(p.title)}" loading="${index < 3 ? "eager" : "lazy"}" decoding="async">`
    : `<div class="cover cover-${coverIndex(p.id)}" aria-hidden="true"><span>${esc(p.year)}</span><strong>${esc(p.title)}</strong></div>`;
  const areas = p.areas.map((a) => t.areas[a]).join(" · ");

  return `
  <article class="card${isFeatured ? " is-featured" : ""}" data-reveal>
    <button type="button" class="card-hit" data-open="${esc(p.id)}" aria-label="${esc(t.works.open)}: ${esc(p.title)}">
      <div class="card-media">${media}</div>
      <div class="card-meta"><span>${esc(p.year)}</span><span class="areas">${esc(areas)}</span></div>
      <h3 class="card-title">${esc(p.title)}</h3>
      <p class="card-role">${esc(L(p.role))}</p>
      <span class="card-more">
        <span>${esc(t.works.open)}</span>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>
      </span>
    </button>
  </article>`;
}

function renderProjects(animateIn = false) {
  const grid = $("#grid");
  const list = projectsForFilter();
  grid.innerHTML = list.map(cardHTML).join("");
  $("#empty").hidden = list.length > 0;
  $("#empty").textContent = T().works.empty;

  if (animateIn && canAnimate) {
    M.animate($$(".card", grid), { opacity: [0, 1], y: [18, 0] }, {
      duration: 0.5, ease: [0.16, 1, 0.3, 1], delay: M.stagger(0.035),
    });
  }
  setupReveal();
}

function renderWorksHeader() {
  const t = T();
  $("#worksKicker").textContent = t.works.kicker;
  $("#worksTitle").innerHTML = `${esc(t.works.title)} <span class="serif">${esc(t.works.titleEm)}</span>`;
  renderFilters();
  renderProjects(false);
}

function renderAbout() {
  const t = T();
  $("#aboutKicker").textContent = t.about.kicker;
  $("#aboutTitle").innerHTML = `${esc(t.about.lead)} <span class="serif">${esc(t.about.leadEm)}</span>`;
  $("#aboutTags").innerHTML = t.about.tags.map((tag) => `<span class="tag">${esc(tag)}</span>`).join("");

  const bio = [...DATA.fronts.artes[state.lang].bio, ...DATA.fronts.tech[state.lang].bio];
  $("#aboutBio").innerHTML = bio.map((p) => `<p>${esc(p)}</p>`).join("");

  $("#eduTitle").textContent = t.about.edu;
  const edu = uniqueBy([...DATA.education.artes, ...DATA.education.tech], (e) => L(e).t);
  $("#eduList").innerHTML = edu.map((e) => {
    const row = L(e);
    const yrMatch = row.s.match(/\b(19|20)\d{2}\b/);
    return `<li><div><strong>${esc(row.t)}</strong><em>${esc(row.s)}</em></div>${yrMatch ? `<span class="yr">${esc(yrMatch[0])}</span>` : ""}</li>`;
  }).join("");
}

function renderContact() {
  const t = T();
  const c = t.contact;
  $("#contactKicker").textContent = c.kicker;
  $("#contactTitle").innerHTML = `${esc(c.title)} <span class="serif">${esc(c.titleEm)}</span>`;

  const email = DATA.contact.email;
  $("#contactEmail").href = `mailto:${email}`;
  $("#contactEmail").innerHTML =
    `<span>${esc(email)}</span>` +
    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>`;
  $("#contactNote").textContent = c.note;

  $("#contactLinks").innerHTML = c.links.map((item) =>
    `<a href="${esc(DATA.contact[item.k])}" target="_blank" rel="noopener"><span style="color:inherit;font-size:inherit">${esc(item.l)}</span><span>${esc(item.n)}</span></a>`
  ).join("");

  $("#footLeft").textContent = c.foot(new Date().getFullYear());
  $("#footTop").textContent = c.top;
}

function renderAll() {
  renderHead();
  renderHero();
  renderMarquee();
  renderWorksHeader();
  renderAbout();
  renderContact();
  setupReveal();
  playHeroIntro();
  setupMarquee();
}

/* ── Motion ───────────────────────────────────────────────────────── */

function setupProgress() {
  if (!canAnimate || !M.scroll) return;
  try {
    M.scroll(M.animate("#progress", { scaleX: [0, 1] }, { ease: "linear" }));
  } catch (err) {
    console.warn(err);
  }
}

function playHeroIntro() {
  if (!canAnimate) return;
  const words = $$("#heroTitle .word");
  const rest = [$("#heroEyebrow"), $("#heroLede"), $(".hero-actions"), $(".hero-foot")];
  M.animate(words, { y: [58, 0], opacity: [0, 1] }, {
    duration: 0.95, ease: [0.16, 1, 0.3, 1], delay: M.stagger(0.07),
  });
  if (rest[0]) M.animate(rest[0], { opacity: [0, 1], y: [12, 0] }, { duration: 0.7, delay: 0.05, ease: [0.16, 1, 0.3, 1] });
  if (rest[1]) M.animate(rest[1], { opacity: [0, 1], y: [16, 0] }, { duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] });
  if (rest[2]) M.animate(rest[2], { opacity: [0, 1], y: [16, 0] }, { duration: 0.8, delay: 0.45, ease: [0.16, 1, 0.3, 1] });
  if (rest[3]) M.animate(rest[3], { opacity: [0, 1] }, { duration: 0.9, delay: 0.6, ease: "easeOut" });
}

let marqueeAnim = null;
function setupMarquee() {
  if (marqueeAnim) { marqueeAnim.stop(); marqueeAnim = null; }
  if (!canAnimate) return;
  const track = $("#marqueeTrack");
  if (!track || !track.children.length) return;
  marqueeAnim = M.animate(track, { x: ["0%", "-50%"] }, { duration: 42, ease: "linear", repeat: Infinity });
  const marquee = $(".marquee");
  if (marquee && !marquee.dataset.bound) {
    marquee.dataset.bound = "1";
    marquee.addEventListener("pointerenter", () => marqueeAnim && marqueeAnim.pause());
    marquee.addEventListener("pointerleave", () => marqueeAnim && marqueeAnim.play());
  }
}

function setupReveal() {
  if (!canAnimate || !M.inView) return;
  $$("[data-reveal]:not([data-seen])").forEach((el) => {
    const stop = M.inView(el, () => {
      el.dataset.seen = "1";
      stop();
      M.animate(el, { opacity: [0, 1], y: [26, 0] }, { duration: 0.7, ease: [0.16, 1, 0.3, 1] });
    }, { amount: 0.1, margin: "0px 0px -6% 0px" });
  });
}

function setupPointer() {
  if (!canAnimate) return;

  // Orbs seguem o ponteiro com mola
  const hero = $(".hero");
  const orbs = $$(".orb");
  if (hero && orbs.length) {
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const r = hero.getBoundingClientRect();
      const dx = e.clientX - r.left - r.width / 2;
      const dy = e.clientY - r.top - r.height / 2;
      orbs.forEach((orb) => {
        const f = parseFloat(orb.dataset.orb) || 0.06;
        M.animate(orb, { x: dx * f, y: dy * f }, { type: "spring", stiffness: 45, damping: 16, mass: 0.8 });
      });
    });
    hero.addEventListener("pointerleave", () => {
      orbs.forEach((orb) => M.animate(orb, { x: 0, y: 0 }, { type: "spring", stiffness: 45, damping: 16 }));
    });
  }

  // Botões magnéticos
  let current = null;
  document.addEventListener("pointermove", (e) => {
    const btn = e.target.closest && e.target.closest(".magnetic");
    if (current && current !== btn) {
      M.animate(current, { x: 0, y: 0 }, { type: "spring", stiffness: 220, damping: 18 });
      current = null;
    }
    if (!btn || e.pointerType === "touch") return;
    const r = btn.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    current = btn;
    M.animate(btn, { x: dx * 0.22, y: dy * 0.3 }, { type: "spring", stiffness: 220, damping: 18 });
  });
}

/* ── Modal de projeto ─────────────────────────────────────────────── */

let lastFocus = null;
let modalOpen = false;

function openModal(id) {
  const p = DATA.projects.find((x) => x.id === id);
  if (!p) return;
  const t = T();
  lastFocus = document.activeElement;

  const media = p.img
    ? `<div class="modal-media"><img src="${esc(p.img)}" alt="${esc(p.title)}"></div>`
    : `<div class="modal-media"><div class="cover cover-${coverIndex(p.id)}" aria-hidden="true"><span>${esc(p.year)}</span><strong>${esc(p.title)}</strong></div></div>`;

  const areas = p.areas.map((a) => t.areas[a]).join(" · ");
  const facts = p.facts ? L(p.facts) : [];
  const links = p.links || [];

  $("#modalScroll").innerHTML = `
    ${media}
    <div class="modal-body">
      <div class="modal-meta"><span>${esc(p.year)}</span><span>${esc(areas)}</span></div>
      <h2 class="modal-title" id="modalTitle">${esc(p.title)}</h2>
      <p class="modal-org">${esc(L(p.org))}</p>
      <span class="modal-role">${esc(L(p.role))}</span>
      <div class="modal-desc">${L(p.desc).map((d) => `<p>${esc(d)}</p>`).join("")}</div>
      ${facts.length ? `<div class="modal-section"><h3>${esc(t.modal.facts)}</h3><dl class="facts">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl></div>` : ""}
      ${links.length ? `<div class="modal-section"><h3>${esc(t.modal.links)}</h3><div class="modal-links">${links.map((l, i) => `<a class="chip${i === 0 ? " primary" : ""}" href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.l)} ↗</a>`).join("")}</div></div>` : ""}
    </div>`;

  const modal = $("#modal");
  const backdrop = $(".modal-backdrop", modal);
  const panel = $("#modalPanel");
  modal.hidden = false;
  modalOpen = true;
  document.body.classList.add("lock");
  $("#modalScroll").scrollTop = 0;

  if (canAnimate) {
    M.animate(backdrop, { opacity: [0, 1] }, { duration: 0.3, ease: "easeOut" });
    M.animate(panel, { opacity: [0, 1], y: [36, 0], scale: [0.98, 1] }, { type: "spring", stiffness: 260, damping: 26 });
  }
  const closeBtn = $(".modal-close", modal);
  closeBtn.setAttribute("aria-label", t.modal.close);
  closeBtn.focus({ preventScroll: true });
}

function closeModal() {
  if (!modalOpen) return;
  modalOpen = false;
  const modal = $("#modal");
  const backdrop = $(".modal-backdrop", modal);
  const panel = $("#modalPanel");

  const finish = () => {
    modal.hidden = true;
    document.body.classList.remove("lock");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  };

  if (canAnimate) {
    M.animate(backdrop, { opacity: 0 }, { duration: 0.22, ease: "easeIn" });
    M.animate(panel, { opacity: 0, y: 24, scale: 0.98 }, { duration: 0.22, ease: "easeIn" }).finished.then(finish).catch(finish);
  } else {
    finish();
  }
}

/* ── Eventos ──────────────────────────────────────────────────────── */

document.addEventListener("click", (e) => {
  const openBtn = e.target.closest && e.target.closest("[data-open]");
  if (openBtn) { openModal(openBtn.dataset.open); return; }

  const closeEl = e.target.closest && e.target.closest("[data-close]");
  if (closeEl) { closeModal(); return; }

  const filterBtn = e.target.closest && e.target.closest(".filter");
  if (filterBtn && filterBtn.dataset.filter !== state.filter) {
    state.filter = filterBtn.dataset.filter;
    $$(".filter").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === state.filter)));
    renderProjects(true);
    return;
  }

  const langBtn = e.target.closest && e.target.closest(".lang button");
  if (langBtn && langBtn.dataset.lang !== state.lang) {
    state.lang = langBtn.dataset.lang;
    localStorage.setItem("cf_lang", state.lang);
    renderAll();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modalOpen) closeModal();
});

/* ── Init ─────────────────────────────────────────────────────────── */

renderAll();
setupProgress();
setupPointer();
