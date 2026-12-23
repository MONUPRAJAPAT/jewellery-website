/* =========================================================
   GEHNE BY JIPPY
   1 Settings + helpers   2 Navigation   3 Hero film
   4 Designs, rail, gallery, viewer   5 Design studio
   6 Diamond grader   7 Reveal + quick contact
========================================================= */
(() => {
  "use strict";

  /* ============ 1 SETTINGS + HELPERS ============ */

  const WHATSAPP = "917710551617";

  // To add designs: drop e.g. ring-88.mp4 in assets/videos/rings, a matching
  // ring-88.jpg in assets/images/posters, then raise the count here.
  // `skip` lists files that are exact copies of another video.
  // `first` sets which designs open the gallery (the studio films on black); the rest follow in order.
  const COLLECTIONS = {
    rings:     { title: "Rings",     file: "ring",     count: 87, skip: [31, 32, 34, 36, 41, 55, 73, 84],
                 first: [58, 87, 74, 69, 83, 60, 72, 81, 57, 76, 71, 59, 75, 82, 80, 38, 77, 70, 86, 40, 39,
                         4, 17, 16, 20, 29, 19, 25, 22, 24, 26, 18, 21, 23, 27, 28, 30, 79, 78, 85, 37] },
    necklaces: { title: "Necklaces", file: "necklace", count: 15 },
    earrings:  { title: "Earrings",  file: "earring",  count: 9 },
    bangles:   { title: "Bangles",   file: "bangle",   count: 3 },
    pendants:  { title: "Pendants",  file: "pendant",  count: 1 }
  };

  // Shown on the black "Watch them catch the light" stage. It opens on number OPENING (0 is the first).
  const OPENING = 3;
  const FEATURED = [
    ["rings", 58], ["bangles", 1], ["rings", 69], ["necklaces", 2], ["rings", 74],
    ["rings", 87], ["bangles", 3], ["rings", 83], ["necklaces", 6], ["rings", 57]
  ];

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  const play = video => { const p = video.play(); if (p) p.catch(() => {}); };

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // A refresh starts again from the top; a shared link such as #faqs still works.
  const [entry] = performance.getEntriesByType("navigation");
  if (entry && entry.type === "reload") {
    history.scrollRestoration = "manual";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    window.scrollTo({ top: 0, behavior: "instant" });
  }


  /* ============ 2 NAVIGATION ============ */

  const nav = $("#nav");
  const menu = $(".menu");
  const navGem = $(".nav-gem video");
  const behind = $$("main, .footer, .dock, .ask"); // out of reach while the menu covers them

  function setMenu(open) {
    if (open === nav.classList.contains("open")) return;
    nav.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    behind.forEach(el => { el.inert = open; });
    if (open) nav.scrollTop = 0;
    if (open && !calm) play(navGem);
    else navGem.pause();
  }

  menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  $(".header").addEventListener("click", e => { if (e.target.closest("a, [data-concierge]")) setMenu(false); });
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menu.focus(); }
  });
  matchMedia("(min-width: 1121px)").addEventListener("change", () => setMenu(false));

  const navLinks = $$("a[href^='#']", nav);
  const sectionSpy = new IntersectionObserver(entries => {
    entries.forEach(({ target, isIntersecting }) => { target.isHere = isIntersecting; });
    // Materials sits inside Customisation: mark only the innermost section.
    const here = navLinks.map(a => $(a.hash)).filter(s => s && s.isHere);
    const inner = here.find(s => !here.some(o => o !== s && s.contains(o)));
    navLinks.forEach(a => a.classList.toggle("here", !!inner && a.hash === `#${inner.id}`));
  }, { rootMargin: "-45% 0px -54% 0px" });
  navLinks.forEach(a => { const s = $(a.hash); if (s) sectionSpy.observe(s); });


  /* ============ 3 HERO FILM ============ */

  const hero = $("[data-hero]");
  // A festival card (festivals.js) may open the films; it is a still, timed like a short film.
  const films = $$(":scope > video, :scope > .fest", hero).map(el => el.matches(".fest") ? still(el, 6) : el);
  const bars = $$(".hero-bars button:not(.hero-pause)", hero);
  const pauseBtn = $(".hero-pause", hero);
  let current = 0, visible = true, paused = calm, failures = 0;

  function syncHero() {
    if (visible && !paused && !document.hidden) play(films[current]);
    else films[current].pause();
    pauseBtn.textContent = paused ? "Play" : "Pause";
  }

  function showFilm(i) {
    films[current].pause();
    current = (i + films.length) % films.length;
    films.forEach((v, k) => v.classList.toggle("on", k === current));
    bars.forEach((b, k) => {
      b.style.setProperty("--p", k < current ? 1 : 0);
      b.setAttribute("aria-current", String(k === current));
    });
    if ("broken" in films[current].dataset && ++failures < films.length) return showFilm(current + 1);
    films[current].currentTime = 0;
    films[(current + 1) % films.length].preload = "auto";
    syncHero();
  }

  function still(el, seconds) {
    let from = 0, at = 0, timer;
    const card = {
      paused: true, duration: seconds, preload: "", dataset: el.dataset, classList: el.classList,
      get currentTime() { return card.paused ? at : at + (performance.now() - from) / 1000; },
      set currentTime(t) { const run = !card.paused; card.pause(); at = t; if (run) card.play(); },
      play() {
        if (!card.paused) return;
        card.paused = false; from = performance.now();
        timer = setTimeout(() => { card.paused = true; at = seconds; el.dispatchEvent(new Event("ended")); }, (seconds - at) * 1000);
      },
      pause() { if (card.paused) return; at = card.currentTime; card.paused = true; clearTimeout(timer); },
      addEventListener: (...a) => el.addEventListener(...a)
    };
    return card;
  }

  films.forEach((video, i) => {
    video.addEventListener("ended", () => { failures = 0; if (i === current) showFilm(i + 1); });
    if (!(video instanceof HTMLMediaElement)) return;
    // A missing file is skipped. With <source> tags the error fires on the last source, not on the video.
    ($("source:last-of-type", video) || video).addEventListener("error", () => {
      video.dataset.broken = "";
      if (i === current && ++failures < films.length) showFilm(i + 1);
    });
  });
  bars.forEach((bar, i) => bar.addEventListener("click", () => showFilm(i)));
  pauseBtn.addEventListener("click", () => { paused = !paused; syncHero(); });

  // Smooth progress line, only while a film is playing.
  (function tick() {
    const v = films[current];
    if (!v.paused && v.duration) bars[current].style.setProperty("--p", v.currentTime / v.duration);
    requestAnimationFrame(tick);
  })();

  // Swipe between films on touch screens.
  let touchX = null;
  hero.addEventListener("touchstart", e => { touchX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) showFilm(current + (dx < 0 ? 1 : -1));
  });

  const heroWatch = new IntersectionObserver(([e]) => { visible = e.isIntersecting; syncHero(); }, { threshold: .2 });
  heroWatch.observe(hero);
  document.addEventListener("visibilitychange", syncHero);
  showFilm(0);


  /* ============ 4 DESIGNS, RAIL, GALLERY, VIEWER ============ */

  const design = (category, n) => {
    const id = `${COLLECTIONS[category].file}-${String(n).padStart(2, "0")}`;
    return {
      id,
      video: `assets/videos/${category}/${id}.mp4`,
      poster: `assets/images/posters/${id}.jpg`
    };
  };

  const designsIn = category => {
    const { count, skip = [], first = [] } = COLLECTIONS[category];
    const all = Array.from({ length: count }, (_, i) => i + 1);
    return [...new Set([...first, ...all])].filter(n => !skip.includes(n)).map(n => design(category, n));
  };

  function designCard(list, i, group) {
    const d = list[i];
    const card = document.createElement("button");
    card.type = "button";
    card.setAttribute("aria-label", `${group}, view design ${i + 1} of ${list.length}`);
    card.innerHTML = `<span class="shot"><img src="${d.poster}" alt="" loading="lazy" decoding="async"></span>`;
    card.addEventListener("click", () => openViewer(list, i));
    card.shot = $(".shot", card);
    card.shot.dataset.video = d.video;
    return card;
  }

  // The poster shows at once; the video is only downloaded while its card is on screen.
  function autoplayer(root) {
    return new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      const old = $("video", target);
      if (isIntersecting && !old) {
        const v = document.createElement("video");
        Object.assign(v, { muted: true, loop: true, playsInline: true, disablePictureInPicture: true, src: target.dataset.video });
        v.tabIndex = -1;
        v.addEventListener("playing", () => v.classList.add("ready"), { once: true });
        target.append(v);
        play(v);
      } else if (!isIntersecting && old) {
        unload(old);
        old.remove();
      }
    }), { root, threshold: .5 });
  }

  function unload(video) {
    video.pause();
    video.removeAttribute("src");
    video.load();
  }

  const rail = $("#rail");
  const featured = FEATURED.map(([c, n]) => design(c, n));
  const railCards = featured.map((_, i) => designCard(featured, i, "Selected designs"));
  let lit = OPENING;
  rail.append(...railCards);
  if (!calm) {
    const railPlayer = autoplayer(null);
    railCards.forEach(c => railPlayer.observe(c.shot));
  }

  // Whichever piece crosses the middle of the stage takes the light.
  const spotlight = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
    target.classList.toggle("lit", isIntersecting);
    if (isIntersecting) lit = railCards.indexOf(target);
  }), { root: rail, rootMargin: "0px -49.9% 0px -49.9%" });
  railCards.forEach(c => spotlight.observe(c));

  function centre(i, behavior) {
    const card = railCards[(i + railCards.length) % railCards.length];
    rail.scrollTo({ left: card.offsetLeft - (rail.clientWidth - card.offsetWidth) / 2, behavior });
  }
  centre(OPENING, "instant");
  $$("[data-rail]").forEach(b => b.addEventListener("click", () => centre(lit + Number(b.dataset.rail), calm ? "instant" : "smooth")));
  $("#rail-view").addEventListener("click", () => openViewer(featured, lit));

  const gallery = $("#gallery");
  const grid = $("#gallery-grid");
  const scroller = $(".gallery-scroll");
  const tabs = $(".gallery-tabs");
  let galleryPlayer = null;

  Object.entries(COLLECTIONS).forEach(([key, c]) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.textContent = c.title;
    tab.dataset.tab = key;
    tab.addEventListener("click", () => fillGallery(key));
    tabs.append(tab);
  });

  function emptyGallery() {
    if (galleryPlayer) galleryPlayer.disconnect();
    $$("video", grid).forEach(unload);
    grid.replaceChildren();
  }

  function fillGallery(key) {
    emptyGallery();
    const list = designsIn(key);
    const cards = list.map((_, i) => designCard(list, i, COLLECTIONS[key].title));
    grid.append(...cards);
    scroller.scrollTop = 0;
    $("#gallery-title").textContent = COLLECTIONS[key].title;
    $$("button", tabs).forEach(t => t.setAttribute("aria-pressed", String(t.dataset.tab === key)));
    if (!calm) {
      galleryPlayer = autoplayer(scroller);
      cards.forEach(c => galleryPlayer.observe(c.shot));
    }
  }

  $$("[data-open]").forEach(b => b.addEventListener("click", () => { fillGallery(b.dataset.open); gallery.showModal(); }));
  gallery.addEventListener("close", emptyGallery);

  const viewer = $("#viewer");
  const viewerVideo = $("#viewer-video");
  let viewing = [], at = 0;

  function showDesign(i) {
    at = (i + viewing.length) % viewing.length;
    const d = viewing[at];
    viewerVideo.poster = d.poster;
    viewerVideo.src = d.video;
    if (!calm) play(viewerVideo);
    $("#viewer-ask").href = waLink(`Hello Gehne by Jippy! I love this design on your website:\n${location.href.split("#")[0]}#${d.id}\n\nI would like to discuss the design, material and available options.`);
  }

  function openViewer(list, i) {
    viewing = list;
    $(".viewer-nav").hidden = list.length < 2;
    showDesign(i);
    viewer.showModal();
  }

  $$("[data-step]").forEach(b => b.addEventListener("click", () => showDesign(at + Number(b.dataset.step))));
  viewer.addEventListener("keydown", e => {
    if (e.target === viewerVideo || viewing.length < 2) return;
    if (e.key === "ArrowLeft") showDesign(at - 1);
    if (e.key === "ArrowRight") showDesign(at + 1);
  });
  viewer.addEventListener("close", () => unload(viewerVideo));
  viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
  $$("[data-close]").forEach(b => b.addEventListener("click", () => b.closest("dialog").close()));

  // The link in a customer's WhatsApp message (…/#ring-58) opens that exact design.
  function openLinked() {
    for (const key of Object.keys(COLLECTIONS)) {
      const list = designsIn(key), i = list.findIndex(d => `#${d.id}` === location.hash);
      if (i >= 0 && !viewer.open) return openViewer(list, i);
    }
  }
  addEventListener("hashchange", openLinked);
  openLinked();


  /* ============ 5 DESIGN STUDIO ============ */

  const builder = $("#builder");

  function updateBrief() {
    const f = new FormData(builder);
    let line = `${f.get("piece")} in ${f.get("metal")}`;
    if (f.get("stone")) line += `, with ${f.get("stone")}`;
    if (f.get("occasion")) line += `, for ${f.get("occasion")}`;
    line += ".";
    const brief = $("#brief");
    if (brief.textContent !== line) brief.textContent = line;

    const note = f.get("note").trim();
    $("#brief-send").href = waLink(
      `Hello Gehne by Jippy! I would like to create a custom piece.\n\n${line}` +
      (f.get("stone") ? "" : "\nPlease help me choose the diamonds.") +
      (note ? `\n\n${note}` : "")
    );
  }

  builder.addEventListener("input", updateBrief);
  builder.addEventListener("submit", e => e.preventDefault());
  updateBrief();


  /* ============ 6 DIAMOND GRADER ============ */

  const grader = $("#grader");

  function grade() {
    const colour = $("input[name=colour]:checked"), clarity = $("input[name=clarity]:checked");
    // style.css reads these two to tint the stone and fill the loupe.
    grader.dataset.colour = colour.value;
    grader.dataset.clarity = clarity.value;
    $("#colour-note").textContent = colour.dataset.note;
    $("#clarity-note").textContent = clarity.dataset.note;
    $("#grade-line").textContent = `${colour.dataset.line}, ${clarity.dataset.line}.`;
    $("#grade-send").href = waLink(
      `Hello Gehne by Jippy! I am interested in a diamond that is ${colour.dataset.ask} and ${clarity.dataset.ask}.\n\nPlease tell me about the natural and lab-grown options.`
    );
  }
  grader.addEventListener("change", grade);
  grade();

  const gem = $("#gem");
  if (!calm) new IntersectionObserver(([e]) => e.isIntersecting ? play(gem) : gem.pause(), { threshold: .2 }).observe(gem);


  /* ============ 7 REVEAL + QUICK CONTACT ============ */

  // The floating buttons step aside wherever the page already offers WhatsApp.
  const dock = $(".dock"), busy = new Set();
  const dockWatch = new IntersectionObserver(entries => {
    entries.forEach(e => busy[e.isIntersecting ? "add" : "delete"](e.target));
    dock.classList.toggle("away", busy.size > 0);
  }, { rootMargin: "-55% 0px 0px 0px" });
  $$(".hero, .idea, .brief, .grader, .contact, .footer").forEach(el => dockWatch.observe(el));


  const revealer = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); revealer.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  $$("[data-reveal]").forEach(el => revealer.observe(el));
})();
