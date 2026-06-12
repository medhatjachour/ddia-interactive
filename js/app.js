/* ============================================================
   DDIA Interactive Guide — App controller
   Routing, navigation, search, theme, progress, viz hydration.
   ============================================================ */
(function () {
  "use strict";

  const content = document.getElementById("content");
  const nav = document.getElementById("nav");
  const main = document.getElementById("main");
  const order = ["home", ...BOOK.chapters.map(c => c.id), "glossary"];
  const visited = new Set(JSON.parse(localStorage.getItem("ddia-visited") || "[]"));

  /* ---------- Build sidebar ---------- */
  function buildNav() {
    nav.innerHTML = "";
    const home = navItem({ ch: { id: "home", num: "★", short: "Home / Overview" } }, true);
    nav.appendChild(home);
    BOOK.parts.forEach(part => {
      nav.appendChild(el("div", "part-label", `Part ${part.num} · ${part.title}`));
      part.chapters.forEach(cid => {
        const ch = BOOK.chapters.find(c => c.id === cid);
        nav.appendChild(navItem({ ch }));
      });
    });
    nav.appendChild(el("div", "part-label", "Reference"));
    nav.appendChild(navItem({ ch: { id: "glossary", num: "📖", short: "Glossary" } }));
  }
  function navItem({ ch }, isHome) {
    const item = document.createElement("button");
    item.className = "nav-item";
    item.dataset.id = ch.id;
    item.innerHTML = `<span class="ch-num">${isHome ? "★" : ch.num}</span><span class="ch-title">${ch.short || ch.title}</span>`;
    item.addEventListener("click", () => { location.hash = ch.id; if (window.innerWidth <= 860) closeSidebar(); });
    return item;
  }
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  /* ---------- Render ---------- */
  function render(id) {
    if (window.VIZ) VIZ.cleanup();
    if (id === "home") renderHome();
    else if (id === "glossary") renderGlossary();
    else {
      const ch = BOOK.chapters.find(c => c.id === id);
      if (!ch) { location.hash = "home"; return; }
      renderChapter(ch);
      visited.add(id);
      localStorage.setItem("ddia-visited", JSON.stringify([...visited]));
    }
    hydrateViz();
    updateActiveNav(id);
    updateFootNav(id);
    updateProgress();
    main.scrollTop = 0;
    window.scrollTo(0, 0);
    document.querySelector(".main").scrollIntoView({ block: "start" });
  }

  function renderHome() {
    const vizTotal = BOOK.chapters.reduce((a, c) => a + ((c.html.match(/data-viz=/g) || []).length), 0);
    const quizTotal = Object.values(BOOK.extras || {}).reduce((a, e) => a + ((e.quiz || []).length), 0);
    const cardTotal = Object.values(BOOK.extras || {}).reduce((a, e) => a + ((e.flashcards || []).length), 0);
    let parts = "";
    BOOK.parts.forEach(part => {
      let cards = "";
      part.chapters.forEach(cid => {
        const ch = BOOK.chapters.find(c => c.id === cid);
        cards += `<button class="ch-card" data-go="${ch.id}">
          <div class="cc-num">Chapter ${ch.num}</div>
          <h4>${ch.title}</h4>
          <p>${ch.lede}</p>
        </button>`;
      });
      parts += `<div class="part-block">
        <div class="part-title"><span class="num">${part.num}</span> Part ${part.num} · ${part.title}</div>
        <div class="ch-cards">${cards}</div>
      </div>`;
    });
    content.innerHTML = `
      <div class="home-hero">
        <span class="book-badge">Interactive Study Guide</span>
        <h1>Designing <span class="grad">Data-Intensive</span> Applications</h1>
        <p>The big ideas of Martin Kleppmann's classic — all 12 chapters explained with <strong>animations, interactive diagrams, and charts</strong> you can play with.</p>
        <p class="by">by Martin Kleppmann · O'Reilly Media · reimagined as an interactive companion</p>
        <div class="home-cta">
          <button class="btn primary" data-go="ch1">Start with Chapter 1 →</button>
          <button class="btn" id="randomViz">Surprise me 🎲</button>
          <button class="btn" data-go="glossary">📖 Glossary</button>
        </div>
      </div>
      <div class="pillars" style="margin-top:36px">
        <div class="pillar live"><div class="p-num">12</div><h4>Chapters</h4><p>From data models to the future of data systems</p></div>
        <div class="pillar live"><div class="p-num">${vizTotal}</div><h4>Interactives</h4><p>Quorum calculators, LSM trees, Raft, MapReduce &amp; more</p></div>
        <div class="pillar live"><div class="p-num">${cardTotal}</div><h4>Flashcards</h4><p>Flip-to-reveal definitions for every key term</p></div>
        <div class="pillar live"><div class="p-num">${quizTotal}</div><h4>Quiz questions</h4><p>Check your understanding chapter by chapter</p></div>
      </div>

      <div class="concept-map">
        <div class="section-divider"><span class="sd-label">🗺️ The big picture</span></div>
        <div id="conceptMapHost"></div>
      </div>

      <div class="parts-overview">${parts}</div>
    `;
    content.querySelectorAll("[data-go]").forEach(b => b.addEventListener("click", () => location.hash = b.dataset.go));
    const rnd = document.getElementById("randomViz");
    if (rnd) rnd.addEventListener("click", () => {
      const withViz = BOOK.chapters.filter(c => /data-viz/.test(c.html));
      location.hash = withViz[Math.floor(Math.random() * withViz.length)].id;
    });
    const cmHost = document.getElementById("conceptMapHost");
    if (cmHost && window.VIZ && VIZ.conceptMap) VIZ.conceptMap(cmHost, id => location.hash = id);
  }

  /* ---------- Glossary page ---------- */
  function renderGlossary() {
    content.innerHTML = `
      <div class="ch-hero">
        <div class="ch-eyebrow"><span class="dot"></span>Reference</div>
        <h1>Glossary</h1>
        <p class="ch-lede">Every key term from the book in one place — search, filter by letter, or jump to the chapter where it's explained.</p>
      </div>
      <div id="glossaryHost"></div>
    `;
    const host = document.getElementById("glossaryHost");
    if (host && window.VIZ && VIZ.glossary) VIZ.glossary(host, id => location.hash = id);
  }

  const DIFFICULTY = { ch1: 1, ch2: 1, ch3: 2, ch4: 2, ch5: 2, ch6: 2, ch7: 3, ch8: 3, ch9: 3, ch10: 2, ch11: 3, ch12: 2 };

  function renderChapter(ch) {
    const ex = (BOOK.extras && BOOK.extras[ch.id]) || {};
    content.innerHTML = `
      <div class="ch-hero">
        <div class="ch-eyebrow"><span class="dot"></span>${ch.part} · Chapter ${ch.num}</div>
        <h1>${ch.title}</h1>
        <p class="ch-lede">${ch.lede}</p>
      </div>
      ${buildChapterMeta(ch, ex)}
      <div id="chToc"></div>
      ${ex.nutshell ? `<div class="nutshell"><div class="ns-ico">💡</div><div class="ns-body"><div class="ns-title">In a nutshell</div>${ex.nutshell}</div></div>` : ""}
      ${ch.html}
      ${buildExtras(ex)}
    `;
    buildTOC();
    if (window.VIZ) {
      const fh = document.getElementById("flashHost");
      if (fh && ex.flashcards && VIZ.flashcards) VIZ.flashcards(fh, ex.flashcards);
      const qh = document.getElementById("quizHost");
      if (qh && ex.quiz && VIZ.quiz) VIZ.quiz(qh, ex.quiz, "Test yourself · Chapter " + ch.num);
    }
    initDeepDives(content);
    linkifyTerms(content);
  }

  function buildChapterMeta(ch, ex) {
    const text = (ch.html + " " + (ex.deepDives || []).map(d => d.html).join(" ")).replace(/<[^>]+>/g, " ");
    const words = (text.match(/\S+/g) || []).length;
    const mins = Math.max(2, Math.round(words / 200));
    const vizCount = (ch.html.match(/data-viz=/g) || []).length;
    const diff = DIFFICULTY[ch.id] || 2;
    const dots = [1, 2, 3].map(d => `<i class="${d <= diff ? "on" : ""}"></i>`).join("");
    const clock = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2" stroke-linecap="round"/></svg>`;
    const play = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>`;
    const cards = (ex.flashcards || []).length, qs = (ex.quiz || []).length;
    return `<div class="ch-meta">
      <span class="meta-chip">${clock}<b>${mins}</b> min read</span>
      ${vizCount ? `<span class="meta-chip">${play}<b>${vizCount}</b> interactive${vizCount > 1 ? "s" : ""}</span>` : ""}
      ${cards ? `<span class="meta-chip">🃏 <b>${cards}</b> flashcards</span>` : ""}
      ${qs ? `<span class="meta-chip">🧠 <b>${qs}</b> quiz questions</span>` : ""}
      <span class="meta-chip">Difficulty <span class="dots">${dots}</span></span>
    </div>`;
  }

  function buildExtras(ex) {
    let html = "";
    if (ex.deepDives && ex.deepDives.length) {
      const items = ex.deepDives.map(d => `
        <div class="deepdive">
          <button class="dd-head"><span class="dd-ico">${d.icon || "🔎"}</span><span>${d.title}</span>
            <svg class="dd-chev" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 6l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </button>
          <div class="dd-body"><div class="dd-inner">${d.html}</div></div>
        </div>`).join("");
      html += `<div class="section-divider" id="go-deeper"><span class="sd-label">🔬 Go deeper</span></div>
        <p class="muted">Optional detail for when you want the full picture — expand any topic below.</p>
        <div class="dd-toolbar"><button class="btn" id="ddExpandAll">Expand all</button></div>
        <div class="deepdives">${items}</div>`;
    }
    if (ex.flashcards && ex.flashcards.length) {
      html += `<div class="section-divider" id="flashcards"><span class="sd-label">🃏 Flashcards</span></div>
        <p class="muted">Click a card to flip it and reveal the definition.</p>
        <div class="flashcards-wrap" id="flashHost"></div>`;
    }
    if (ex.quiz && ex.quiz.length) {
      html += `<div class="section-divider" id="quiz"><span class="sd-label">✅ Knowledge check</span></div>
        <div id="quizHost"></div>`;
    }
    return html;
  }

  function buildTOC() {
    const host = document.getElementById("chToc");
    if (!host) return;
    const heads = [...content.querySelectorAll("h2[id]")];
    if (heads.length < 2) { host.remove(); return; }
    const items = heads.map((hd, i) =>
      `<li><a href="#${currentId()}" data-anchor="${hd.id}"><span class="toc-n">${String(i + 1).padStart(2, "0")}</span>${hd.textContent}</a></li>`).join("");
    const tocNav = el("nav", "ch-toc");
    tocNav.innerHTML = `<div class="toc-title">📑 On this page</div><ol>${items}</ol>`;
    host.replaceWith(tocNav);
    tocNav.querySelectorAll("a").forEach(a => a.addEventListener("click", e => {
      e.preventDefault();
      const t = document.getElementById(a.dataset.anchor);
      if (t) t.scrollIntoView({ behavior: "smooth", block: "start" });
    }));
  }

  function initDeepDives(scope) {
    const dds = [...scope.querySelectorAll(".deepdive")];
    dds.forEach(dd => {
      const head = dd.querySelector(".dd-head");
      const body = dd.querySelector(".dd-body");
      if (!head || !body) return;
      head.addEventListener("click", () => {
        const open = dd.classList.toggle("open");
        body.style.maxHeight = open ? body.scrollHeight + "px" : "0";
      });
    });
    const expandAll = scope.querySelector("#ddExpandAll");
    if (expandAll) expandAll.addEventListener("click", () => {
      const anyClosed = dds.some(dd => !dd.classList.contains("open"));
      dds.forEach(dd => {
        const body = dd.querySelector(".dd-body");
        dd.classList.toggle("open", anyClosed);
        if (body) body.style.maxHeight = anyClosed ? body.scrollHeight + "px" : "0";
      });
      expandAll.textContent = anyClosed ? "Collapse all" : "Expand all";
    });
  }

  /* ---------- Inline glossary term tooltips ---------- */
  const TERMDEFS = ((BOOK.glossary || []).map(g => ({ k: g.term, d: g.def }))).sort((a, b) => b.k.length - a.k.length);
  function linkifyTerms(scope) {
    if (!TERMDEFS.length) return;
    const used = new Set();
    const skip = node => {
      let p = node.parentElement;
      while (p && p !== scope) {
        const t = p.tagName;
        if (t === "A" || t === "CODE" || t === "PRE" || t === "BUTTON" || /^H[1-4]$/.test(t) ||
          p.classList.contains("term") || p.classList.contains("viz") || p.classList.contains("ch-toc") ||
          p.classList.contains("ch-meta") || p.classList.contains("deepdive") || p.classList.contains("nutshell") ||
          p.classList.contains("takeaways")) return true;
        p = p.parentElement;
      }
      return false;
    };
    const walker = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, {
      acceptNode: n => (n.nodeValue.trim().length > 2 && !skip(n)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT
    });
    const targets = [];
    let node; while ((node = walker.nextNode())) targets.push(node);
    targets.forEach(textNode => {
      const text = textNode.nodeValue;
      for (const { k, d } of TERMDEFS) {
        if (used.has(k)) continue;
        const re = new RegExp("\\b" + k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b");
        const m = re.exec(text);
        if (m) {
          used.add(k);
          const span = document.createElement("span");
          span.className = "term"; span.dataset.def = d; span.dataset.term = k; span.textContent = m[0];
          const frag = document.createDocumentFragment();
          if (m.index) frag.appendChild(document.createTextNode(text.slice(0, m.index)));
          frag.appendChild(span);
          const after = text.slice(m.index + m[0].length);
          if (after) frag.appendChild(document.createTextNode(after));
          textNode.parentNode.replaceChild(frag, textNode);
          break;
        }
      }
    });
  }

  /* ---------- Hydrate visualizations ---------- */
  function hydrateViz() {
    content.querySelectorAll("[data-viz]").forEach(node => {
      const id = node.getAttribute("data-viz");
      const body = node.querySelector(".viz-body");
      if (!body) return;
      body.innerHTML = "";
      if (window.VIZ && typeof VIZ[id] === "function") {
        try { VIZ[id](body); }
        catch (e) { console.error("viz error", id, e); body.innerHTML = '<div class="viz-note">This interactive could not load.</div>'; }
      } else {
        body.innerHTML = '<div class="viz-note">Interactive coming soon.</div>';
      }
    });
  }

  /* ---------- Nav / footer / progress ---------- */
  function updateActiveNav(id) {
    nav.querySelectorAll(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.id === id));
  }
  function updateFootNav(id) {
    const i = order.indexOf(id);
    const prev = document.getElementById("prevChapter");
    const next = document.getElementById("nextChapter");
    prev.disabled = i <= 0;
    next.disabled = i >= order.length - 1;
    prev.onclick = () => { if (i > 0) location.hash = order[i - 1]; };
    next.onclick = () => { if (i < order.length - 1) location.hash = order[i + 1]; };
  }
  function updateProgress() {
    const pctDone = Math.round((visited.size / BOOK.chapters.length) * 100);
    const bar = document.getElementById("progressBar");
    if (bar) bar.style.width = Math.min(100, pctDone) + "%";
  }

  /* ---------- Reading scroll bar + TOC scroll-spy ---------- */
  const readBar = document.getElementById("readBar");
  window.addEventListener("scroll", () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const p = docH > 0 ? (window.scrollY / docH) * 100 : 0;
    readBar.style.width = p + "%";
    updateTocSpy();
  }, { passive: true });

  function updateTocSpy() {
    const links = document.querySelectorAll(".ch-toc a");
    if (!links.length) return;
    const heads = [...content.querySelectorAll("h2[id]")];
    let activeId = heads.length ? heads[0].id : null;
    heads.forEach(hd => { if (hd.getBoundingClientRect().top <= 110) activeId = hd.id; });
    links.forEach(a => a.classList.toggle("reading", a.dataset.anchor === activeId));
  }

  /* ---------- Inline term tooltip ---------- */
  const termTip = document.getElementById("termTip");
  if (termTip) {
    document.addEventListener("pointerover", e => {
      const t = e.target.closest && e.target.closest(".term");
      if (!t) return;
      termTip.innerHTML = `<span class="tt-term">${t.dataset.term}</span>${t.dataset.def}`;
      termTip.classList.add("show"); termTip.setAttribute("aria-hidden", "false");
      const r = t.getBoundingClientRect(), tipW = 280;
      let left = Math.max(10, Math.min(window.innerWidth - tipW - 10, r.left + r.width / 2 - tipW / 2));
      termTip.style.width = tipW + "px";
      termTip.style.left = left + "px";
      termTip.style.top = (r.bottom + 8) + "px";
      requestAnimationFrame(() => {
        const th = termTip.offsetHeight;
        if (r.bottom + 8 + th > window.innerHeight) termTip.style.top = (r.top - th - 8) + "px";
      });
    });
    document.addEventListener("pointerout", e => {
      const t = e.target.closest && e.target.closest(".term");
      if (t) { termTip.classList.remove("show"); termTip.setAttribute("aria-hidden", "true"); }
    });
  }

  /* ---------- Theme ---------- */
  const themeToggle = document.getElementById("themeToggle");
  const savedTheme = localStorage.getItem("ddia-theme");
  if (savedTheme) document.documentElement.setAttribute("data-theme", savedTheme);
  themeToggle.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("ddia-theme", next);
    // re-render so canvas/SVG colors pick up the new theme
    render(currentId());
  });

  /* ---------- Search ---------- */
  const searchInput = document.getElementById("searchInput");
  const searchResults = document.getElementById("searchResults");
  function doSearch(q) {
    q = q.trim().toLowerCase();
    if (!q) { searchResults.hidden = true; return; }
    const hits = BOOK.searchIndex.filter(x =>
      x.heading.toLowerCase().includes(q) ||
      x.chTitle.toLowerCase().includes(q) ||
      (x.lede && x.lede.toLowerCase().includes(q))
    ).slice(0, 12);
    searchResults.innerHTML = "";
    if (!hits.length) { searchResults.innerHTML = '<div class="empty">No matches found.</div>'; searchResults.hidden = false; return; }
    hits.forEach(hit => {
      const b = document.createElement("button");
      b.className = "res";
      b.innerHTML = `<div class="res-ch">Ch ${hit.chNum} · ${hit.chTitle}</div><div class="res-title">${hit.heading}</div>`;
      b.addEventListener("click", () => {
        searchResults.hidden = true; searchInput.value = "";
        location.hash = hit.chId;
        if (hit.anchor) setTimeout(() => { const t = document.getElementById(hit.anchor); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }, 120);
      });
      searchResults.appendChild(b);
    });
    searchResults.hidden = false;
  }
  searchInput.addEventListener("input", () => doSearch(searchInput.value));
  searchInput.addEventListener("focus", () => { if (searchInput.value) doSearch(searchInput.value); });
  document.addEventListener("click", e => { if (!e.target.closest(".search-wrap")) searchResults.hidden = true; });

  /* ---------- Mobile sidebar ---------- */
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("backdrop");
  const menuToggle = document.getElementById("menuToggle");
  function openSidebar() { sidebar.classList.add("open"); backdrop.hidden = false; }
  function closeSidebar() { sidebar.classList.remove("open"); backdrop.hidden = true; }
  menuToggle.addEventListener("click", () => sidebar.classList.contains("open") ? closeSidebar() : openSidebar());
  backdrop.addEventListener("click", closeSidebar);

  /* ---------- Routing ---------- */
  function currentId() {
    const h = location.hash.replace("#", "");
    return order.includes(h) ? h : "home";
  }
  function route() { render(currentId()); }
  window.addEventListener("hashchange", route);

  /* keyboard nav */
  document.addEventListener("keydown", e => {
    if (e.target.tagName === "INPUT") return;
    const i = order.indexOf(currentId());
    if (e.key === "ArrowRight" && i < order.length - 1) location.hash = order[i + 1];
    if (e.key === "ArrowLeft" && i > 0) location.hash = order[i - 1];
    if (e.key === "/") { e.preventDefault(); searchInput.focus(); }
  });

  /* ---------- Init ---------- */
  buildNav();
  if (!location.hash) location.hash = "home";
  else route();
})();
