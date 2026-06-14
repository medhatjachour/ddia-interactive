/* ============================================================
   DDIA Interactive Guide — Visualizations
   A registry of self-contained interactive widgets.
   app.js calls VIZ[id](container) for each [data-viz] element,
   and VIZ.cleanup() before navigating away.
   ============================================================ */
(function () {
  "use strict";
  const VIZ = {};
  const cleanups = [];
  VIZ._register = (fn) => cleanups.push(fn);
  VIZ.cleanup = () => { while (cleanups.length) { try { cleanups.pop()(); } catch (e) {} } };

  /* ---------- helpers ---------- */
  function C(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
  }
  function h(tag, attrs, kids) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;
      else if (k === "text") e.textContent = v;
      else if (k === "style" && typeof v === "object") Object.assign(e.style, v);
      else if (k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v);
    }
    (kids || []).forEach(c => e.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return e;
  }
  const NS = "http://www.w3.org/2000/svg";
  function s(tag, attrs, kids) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) {
      if (k === "text") e.textContent = attrs[k];
      else e.setAttribute(k, attrs[k]);
    }
    (kids || []).forEach(c => e.appendChild(c));
    return e;
  }
  function svgRoot(vbW, vbH) {
    return s("svg", { viewBox: `0 0 ${vbW} ${vbH}`, width: "100%", preserveAspectRatio: "xMidYMid meet", style: `max-height:${vbH}px` });
  }
  function timers() {
    const ids = [];
    const t = { set: (fn, ms) => { const id = setTimeout(fn, ms); ids.push(id); return id; },
                interval: (fn, ms) => { const id = setInterval(fn, ms); ids.push(id); return id; },
                clearAll: () => { ids.forEach(id => { clearTimeout(id); clearInterval(id); }); ids.length = 0; } };
    VIZ._register(t.clearAll);
    return t;
  }
  function moveG(g, x, y, ms, cb) {
    g.style.transition = ms ? `transform ${ms}ms cubic-bezier(.4,0,.2,1)` : "none";
    g.style.transform = `translate(${x}px, ${y}px)`;
    if (cb) setTimeout(cb, ms || 0);
  }
  function btn(label, onclick, cls) { return h("button", { class: "btn " + (cls || ""), onclick }, [label]); }
  function pct(arr, p) {
    if (!arr.length) return 0;
    const a = arr.slice().sort((x, y) => x - y);
    const i = Math.min(a.length - 1, Math.floor((p / 100) * a.length));
    return a[i];
  }

  /* =========================================================
     CH1 — Latency percentiles
     ========================================================= */
  VIZ["latency-percentiles"] = function (root) {
    const W = 720, H = 300, padL = 44, padB = 36, padT = 16, padR = 16;
    let outliers = 6;
    const svg = svgRoot(W, H);
    const wrap = h("div", { class: "viz-canvas-wrap" }, [svg]);
    const statRow = h("div", { class: "stat-row" });
    const controls = h("div", { class: "viz-controls" });
    let data = [];

    function gen() {
      data = [];
      for (let i = 0; i < 200; i++) data.push(18 + Math.random() * 70 + Math.random() * Math.random() * 60);
      for (let i = 0; i < outliers; i++) data.push(280 + Math.random() * 900);
    }
    function render() {
      svg.innerHTML = "";
      const maxV = 1200, bins = 30, binW = maxV / bins;
      const counts = new Array(bins).fill(0);
      data.forEach(v => { const b = Math.min(bins - 1, Math.floor(v / binW)); counts[b]++; });
      const maxC = Math.max(...counts, 1);
      const plotW = W - padL - padR, plotH = H - padT - padB;
      const x = v => padL + (v / maxV) * plotW;
      const y = c => padT + plotH - (c / maxC) * plotH;
      // axis
      svg.appendChild(s("line", { x1: padL, y1: padT + plotH, x2: padL + plotW, y2: padT + plotH, stroke: C("--border"), "stroke-width": 1 }));
      [0, 300, 600, 900, 1200].forEach(t => {
        svg.appendChild(s("text", { x: x(t), y: H - 14, fill: C("--text-faint"), "font-size": 11, "text-anchor": "middle", text: t + "ms" }));
      });
      svg.appendChild(s("text", { x: padL, y: padT - 2, fill: C("--text-faint"), "font-size": 11, "text-anchor": "start", text: "requests" }));
      // bars
      counts.forEach((c, i) => {
        if (!c) return;
        const bx = x(i * binW), bw = (plotW / bins) - 1.5;
        svg.appendChild(s("rect", { x: bx + 0.75, y: y(c), width: Math.max(1, bw), height: padT + plotH - y(c), rx: 2, fill: C("--accent"), opacity: 0.55 }));
      });
      // markers
      const mean = data.reduce((a, b) => a + b, 0) / data.length;
      const marks = [
        { v: mean, label: "mean", col: C("--amber") },
        { v: pct(data, 50), label: "p50", col: C("--green") },
        { v: pct(data, 95), label: "p95", col: C("--accent") },
        { v: pct(data, 99), label: "p99", col: C("--red") }
      ];
      marks.forEach((m, i) => {
        const mx = x(Math.min(m.v, maxV));
        svg.appendChild(s("line", { x1: mx, y1: padT, x2: mx, y2: padT + plotH, stroke: m.col, "stroke-width": 2, "stroke-dasharray": "5 4" }));
        const anchor = mx > W - 60 ? "end" : (mx < 60 ? "start" : "middle");
        svg.appendChild(s("text", { x: mx + (anchor === "middle" ? 0 : (anchor === "end" ? -4 : 4)), y: padT + 11 + i * 13, fill: m.col, "font-size": 11, "font-weight": 700, "text-anchor": anchor, text: m.label }));
      });
      // stats
      statRow.innerHTML = "";
      [["Mean", mean, "--amber"], ["Median p50", pct(data, 50), "--green"], ["p95", pct(data, 95), "--accent"], ["p99", pct(data, 99), "--red"]].forEach(([lab, val]) => {
        statRow.appendChild(h("div", { class: "stat" }, [
          h("div", { class: "stat-val", text: Math.round(val) + "ms" }),
          h("div", { class: "stat-label", text: lab })
        ]));
      });
    }
    controls.appendChild(btn("↻ Regenerate", () => { gen(); render(); }, "primary"));
    const sliderWrap = h("div", { class: "slider-row" });
    const valSpan = h("span", { class: "val", text: outliers });
    const slider = h("input", { type: "range", min: 0, max: 25, value: outliers });
    slider.addEventListener("input", () => { outliers = +slider.value; valSpan.textContent = outliers; gen(); render(); });
    sliderWrap.append(h("label", { text: "Slow outliers" }), slider, valSpan);
    controls.appendChild(sliderWrap);

    root.append(wrap, statRow, controls,
      h("div", { class: "viz-note", html: "Drag the slider to add a few slow requests. Notice how the <b>mean</b> jumps while the <b>median (p50)</b> barely moves — and how far out the <b>p99 tail</b> sits. That tail is what your unhappiest users experience." }));
    gen(); render();
  };

  /* =========================================================
     CH2 — Data models toggle
     ========================================================= */
  VIZ["data-models"] = function (root) {
    let mode = "relational";
    const group = h("div", { class: "btn-group" });
    const modes = [["relational", "Relational"], ["document", "Document"], ["graph", "Graph"]];
    const svg = svgRoot(720, 320);
    const note = h("div", { class: "viz-note" });

    function box(x, y, w, hh, title, lines, color) {
      const g = s("g");
      g.appendChild(s("rect", { x, y, width: w, height: hh, rx: 8, fill: C("--bg-elev-2"), stroke: color || C("--border"), "stroke-width": 1.5 }));
      g.appendChild(s("rect", { x, y, width: w, height: 24, rx: 8, fill: color || C("--accent"), opacity: 0.9 }));
      g.appendChild(s("text", { x: x + 10, y: y + 16, fill: "#fff", "font-size": 12, "font-weight": 700, text: title }));
      (lines || []).forEach((ln, i) => g.appendChild(s("text", { x: x + 10, y: y + 42 + i * 18, fill: C("--text-dim"), "font-size": 12, text: ln })));
      return g;
    }
    function render() {
      svg.innerHTML = "";
      if (mode === "relational") {
        svg.appendChild(box(40, 40, 180, 120, "users", ["id (PK)", "first_name", "last_name", "region_id (FK)"], C("--accent")));
        svg.appendChild(box(500, 30, 180, 70, "regions", ["id (PK)", "name"], C("--accent-2")));
        svg.appendChild(box(500, 140, 180, 90, "jobs", ["id (PK)", "user_id (FK)", "title"], C("--accent-2")));
        svg.appendChild(s("path", { d: "M220 80 C 360 60, 380 60, 500 60", fill: "none", stroke: C("--green"), "stroke-width": 2, "marker-end": "url(#arr)" }));
        svg.appendChild(s("path", { d: "M220 130 C 360 180, 380 180, 500 180", fill: "none", stroke: C("--green"), "stroke-width": 2, "marker-end": "url(#arr)" }));
        addArrow(svg);
        svg.appendChild(s("text", { x: 340, y: 50, fill: C("--green"), "font-size": 11, text: "many→one" }));
        svg.appendChild(s("text", { x: 330, y: 205, fill: C("--green"), "font-size": 11, text: "one→many" }));
        note.innerHTML = "Data is split into <b>tables</b> linked by keys. Many-to-one (users→region) and one-to-many (user→jobs) are handled naturally with <b>joins</b>.";
      } else if (mode === "document") {
        const lines = [
          "{", '  "id": 251,', '  "name": "Bill Gates",', '  "region": "Seattle",',
          '  "jobs": [', '    { "title": "Co-chair" },', '    { "title": "Founder" }', "  ],",
          '  "skills": ["philanthropy"]', "}"
        ];
        const g = s("g");
        g.appendChild(s("rect", { x: 220, y: 30, width: 300, height: 260, rx: 12, fill: C("--bg-elev-2"), stroke: C("--accent"), "stroke-width": 1.5 }));
        g.appendChild(s("rect", { x: 220, y: 30, width: 300, height: 26, rx: 12, fill: C("--accent") }));
        g.appendChild(s("text", { x: 234, y: 48, fill: "#fff", "font-size": 12, "font-weight": 700, text: "résumé.json  (one document)" }));
        lines.forEach((ln, i) => g.appendChild(s("text", { x: 236, y: 80 + i * 21, fill: C("--cyan"), "font-size": 13, "font-family": "var(--font-mono)", text: ln })));
        svg.appendChild(g);
        note.innerHTML = "The whole résumé is <b>one self-contained document</b>. Great <b>locality</b> (one read fetches everything), perfect for one-to-many trees — but many-to-many needs app-side joins.";
      } else {
        const nodes = {
          lucy: [120, 70, "Lucy", C("--accent")], idaho: [120, 230, "Idaho (US)", C("--green")],
          us: [330, 150, "United States", C("--green")], england: [560, 90, "England", C("--green")],
          london: [560, 240, "London", C("--green")]
        };
        const edges = [["lucy", "idaho", "born_in"], ["idaho", "us", "within"], ["lucy", "london", "lives_in"], ["london", "england", "within"]];
        edges.forEach(([a, b, lab]) => {
          const [x1, y1] = nodes[a], [x2, y2] = nodes[b];
          svg.appendChild(s("line", { x1, y1, x2, y2, stroke: C("--text-faint"), "stroke-width": 2, "marker-end": "url(#arr)" }));
          svg.appendChild(s("text", { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 6, fill: C("--text-dim"), "font-size": 11, "text-anchor": "middle", text: lab }));
        });
        addArrow(svg);
        Object.values(nodes).forEach(([x, y, lab, col]) => {
          svg.appendChild(s("circle", { cx: x, cy: y, r: 34, fill: C("--bg-elev-2"), stroke: col, "stroke-width": 2.5 }));
          svg.appendChild(s("text", { x, y: y + 4, fill: C("--text"), "font-size": 11, "font-weight": 600, "text-anchor": "middle", text: lab }));
        });
        note.innerHTML = "Everything is <b>vertices and edges</b>. Ask graph questions like \"people born in the US now living in Europe\" by matching a <b>path pattern</b>.";
      }
    }
    modes.forEach(([m, lab]) => {
      const b = btn(lab, () => { mode = m; sel(); render(); });
      b.dataset.m = m; group.appendChild(b);
    });
    function sel() { [...group.children].forEach(c => c.classList.toggle("sel", c.dataset.m === mode)); }
    root.append(group, h("div", { class: "viz-canvas-wrap", style: { marginTop: "14px" } }, [svg]), note);
    sel(); render();
  };
  function addArrow(svg) {
    const defs = s("defs");
    const m = s("marker", { id: "arr", viewBox: "0 0 10 10", refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: "auto-start-reverse" });
    m.appendChild(s("path", { d: "M0 0 L10 5 L0 10 z", fill: C("--text-faint") }));
    defs.appendChild(m); svg.appendChild(defs);
  }

  /* =========================================================
     CH2 — Draggable property graph
     ========================================================= */
  VIZ["graph-explorer"] = function (root) {
    const W = 720, H = 360;
    const svg = svgRoot(W, H);
    const nodes = [
      { id: "lucy", x: 150, y: 80, label: "Lucy", c: "--accent" },
      { id: "alain", x: 150, y: 280, label: "Alain", c: "--accent" },
      { id: "idaho", x: 380, y: 60, label: "Idaho", c: "--green" },
      { id: "beaune", x: 380, y: 300, label: "Beaune", c: "--green" },
      { id: "usa", x: 590, y: 130, label: "USA", c: "--green" },
      { id: "france", x: 590, y: 250, label: "France", c: "--green" }
    ];
    const edges = [
      { a: "lucy", b: "idaho", l: "born_in" }, { a: "idaho", b: "usa", l: "within" },
      { a: "alain", b: "beaune", l: "born_in" }, { a: "beaune", b: "france", l: "within" },
      { a: "lucy", b: "alain", l: "married" }, { a: "lucy", b: "france", l: "lives_in" },
      { a: "alain", b: "usa", l: "lives_in" }
    ];
    const N = {}; nodes.forEach(n => N[n.id] = n);
    const edgeEls = [], labelEls = [];
    edges.forEach(e => {
      const ln = s("line", { stroke: C("--text-faint"), "stroke-width": 2 });
      const lab = s("text", { fill: C("--text-dim"), "font-size": 11, "text-anchor": "middle", text: e.l });
      edgeEls.push(ln); labelEls.push(lab); svg.append(ln, lab);
    });
    const nodeGs = nodes.map(n => {
      const g = s("g", { style: "cursor:grab" });
      g.appendChild(s("circle", { r: 30, fill: C("--bg-elev-2"), stroke: C(n.c), "stroke-width": 2.5 }));
      g.appendChild(s("text", { "text-anchor": "middle", y: 4, fill: C("--text"), "font-size": 11, "font-weight": 600, text: n.label }));
      svg.appendChild(g); n._g = g;
      g.addEventListener("pointerdown", ev => startDrag(ev, n, g));
      return g;
    });
    function place() {
      nodes.forEach(n => n._g.setAttribute("transform", `translate(${n.x},${n.y})`));
      edges.forEach((e, i) => {
        const a = N[e.a], b = N[e.b];
        edgeEls[i].setAttribute("x1", a.x); edgeEls[i].setAttribute("y1", a.y);
        edgeEls[i].setAttribute("x2", b.x); edgeEls[i].setAttribute("y2", b.y);
        labelEls[i].setAttribute("x", (a.x + b.x) / 2); labelEls[i].setAttribute("y", (a.y + b.y) / 2 - 5);
      });
    }
    let drag = null;
    function pt(ev) {
      const r = svg.getBoundingClientRect();
      return { x: (ev.clientX - r.left) / r.width * W, y: (ev.clientY - r.top) / r.height * H };
    }
    function startDrag(ev, n, g) {
      ev.preventDefault(); drag = { n }; g.style.cursor = "grabbing"; g.setPointerCapture(ev.pointerId);
      // highlight connected edges
      edges.forEach((e, i) => {
        const on = e.a === n.id || e.b === n.id;
        edgeEls[i].setAttribute("stroke", on ? C("--accent") : C("--text-faint"));
        edgeEls[i].setAttribute("stroke-width", on ? 3 : 2);
      });
    }
    svg.addEventListener("pointermove", ev => {
      if (!drag) return;
      const p = pt(ev);
      drag.n.x = Math.max(34, Math.min(W - 34, p.x));
      drag.n.y = Math.max(34, Math.min(H - 34, p.y));
      place();
    });
    svg.addEventListener("pointerup", () => { if (drag) { drag.n._g.style.cursor = "grab"; drag = null; } });
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-note", html: "<b>Drag any node.</b> Edges follow and highlight. Lucy was born in Idaho (USA) and now lives in France; Alain in Beaune (France) now lives in the USA — and they're married. This is exactly the shape graph databases excel at." }));
    place();
  };

  /* =========================================================
     CH3 — LSM-tree vs B-tree (animated insert)
     ========================================================= */
  VIZ["lsm-vs-btree"] = function (root) {
    const t = timers();
    const wrap = h("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" } });
    // LSM side
    const lsm = { memtable: [], segments: [] };
    const lsmPanel = panel("LSM-Tree (log-structured)");
    const memBox = h("div", { class: "viz-note", style: { minHeight: "30px" } });
    const memRow = h("div", { style: rowStyle() });
    const diskRow = h("div", { style: { display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" } });
    lsmPanel.body.append(tag("memtable (RAM, sorted):"), memRow, tag("disk segments (SSTables):"), diskRow);
    // B-tree side
    const bt = { root: { sep: [], leaves: [[], [], []] } };
    const btPanel = panel("B-Tree (page-oriented)");
    const btSvgWrap = h("div", { class: "viz-canvas-wrap" });
    btPanel.body.append(btSvgWrap);
    wrap.append(lsmPanel.el, btPanel.el);

    function rowStyle() { return { display: "flex", gap: "6px", flexWrap: "wrap", margin: "6px 0 10px" }; }
    function tag(txt) { return h("div", { style: { fontSize: "12px", color: C("--text-faint"), margin: "6px 0 2px" }, text: txt }); }
    function panel(title) {
      const body = h("div", { style: { padding: "12px" } });
      const el = h("div", { style: { border: `1px solid ${C("--border")}`, borderRadius: "12px", overflow: "hidden", background: C("--bg") } }, [
        h("div", { style: { padding: "10px 12px", background: C("--bg-elev-2"), fontWeight: 700, fontSize: "13px", borderBottom: `1px solid ${C("--border")}` }, text: title }),
        body
      ]);
      return { el, body };
    }
    function chip(txt, col) {
      return h("div", { text: txt, style: { padding: "5px 9px", borderRadius: "7px", fontFamily: "var(--font-mono)", fontSize: "12px", fontWeight: 700, color: "#fff", background: col || C("--accent"), transition: "all .3s" } });
    }
    function seg(keys) {
      return h("div", { style: { border: `1px solid ${C("--green")}`, borderRadius: "8px", padding: "5px", display: "flex", gap: "4px", background: C("--bg-elev-2") } },
        keys.map(k => h("span", { text: k, style: { fontFamily: "var(--font-mono)", fontSize: "11px", color: C("--green"), fontWeight: 700 } })));
    }
    function renderLSM() {
      memRow.innerHTML = ""; diskRow.innerHTML = "";
      lsm.memtable.forEach(k => memRow.appendChild(chip(k, C("--accent"))));
      if (!lsm.memtable.length) memRow.appendChild(h("span", { class: "viz-note", text: "(empty)" }));
      lsm.segments.forEach(sg => diskRow.appendChild(seg(sg)));
      if (!lsm.segments.length) diskRow.appendChild(h("span", { class: "viz-note", text: "(none yet)" }));
    }
    function insertLSM(k) {
      lsm.memtable.push(k); lsm.memtable.sort((a, b) => a - b);
      memBox.textContent = "write appended to memtable";
      if (lsm.memtable.length >= 5) {
        t.set(() => {
          lsm.segments.push(lsm.memtable.slice()); lsm.memtable = [];
          if (lsm.segments.length >= 3) {
            const merged = [...new Set(lsm.segments.flat())].sort((a, b) => a - b);
            lsm.segments = [merged];
          }
          renderLSM();
        }, 350);
      }
      renderLSM();
    }
    function renderBT() {
      btSvgWrap.innerHTML = "";
      const svg = svgRoot(340, 200);
      const leaves = bt.root.leaves, sep = bt.root.sep;
      const rootW = 60 + sep.length * 34, rootX = 170 - rootW / 2;
      const rg = s("g");
      rg.appendChild(s("rect", { x: rootX, y: 14, width: rootW, height: 30, rx: 6, fill: C("--bg-elev-2"), stroke: C("--accent"), "stroke-width": 2 }));
      sep.forEach((sv, i) => rg.appendChild(s("text", { x: rootX + 30 + i * 34, y: 34, fill: C("--accent"), "font-size": 12, "font-weight": 700, "text-anchor": "middle", text: "<" + sv })));
      if (!sep.length) rg.appendChild(s("text", { x: 170, y: 34, fill: C("--text-faint"), "font-size": 11, "text-anchor": "middle", text: "root page" }));
      svg.appendChild(rg);
      const n = leaves.length, gap = 320 / n;
      leaves.forEach((leaf, i) => {
        const lx = 12 + i * gap + gap / 2;
        svg.appendChild(s("line", { x1: 170, y1: 44, x2: lx, y2: 96, stroke: C("--border"), "stroke-width": 1.5 }));
        const lw = Math.max(40, leaf.length * 24 + 12);
        svg.appendChild(s("rect", { x: lx - lw / 2, y: 96, width: lw, height: 30, rx: 6, fill: C("--bg-elev-2"), stroke: C("--green"), "stroke-width": 1.8 }));
        leaf.forEach((k, j) => svg.appendChild(s("text", { x: lx - lw / 2 + 14 + j * 24, y: 116, fill: C("--green"), "font-size": 12, "font-weight": 700, "text-anchor": "middle", text: k })));
        if (!leaf.length) svg.appendChild(s("text", { x: lx, y: 116, fill: C("--text-faint"), "font-size": 10, "text-anchor": "middle", text: "empty" }));
      });
      svg.appendChild(s("text", { x: 170, y: 150, fill: C("--text-faint"), "font-size": 11, "text-anchor": "middle", text: "leaf pages (sorted, in place)" }));
      btSvgWrap.appendChild(svg);
    }
    function insertBT(k) {
      const sep = bt.root.sep, leaves = bt.root.leaves;
      let idx = 0; while (idx < sep.length && k >= sep[idx]) idx++;
      const leaf = leaves[idx];
      if (!leaf.includes(k)) { leaf.push(k); leaf.sort((a, b) => a - b); }
      if (leaf.length > 4 && leaves.length < 5) {
        const mid = Math.floor(leaf.length / 2), promote = leaf[mid];
        const left = leaf.slice(0, mid), right = leaf.slice(mid);
        leaves.splice(idx, 1, left, right); sep.splice(idx, 0, promote);
      }
      renderBT();
    }
    function insert(k) { insertLSM(k); insertBT(k); }
    const controls = h("div", { class: "viz-controls", style: { marginTop: "16px" } });
    controls.append(
      btn("➕ Insert random key", () => insert(Math.floor(10 + Math.random() * 89)), "primary"),
      btn("⚡ Auto-insert ×6", () => { let i = 0; const id = t.interval(() => { insert(Math.floor(10 + Math.random() * 89)); if (++i >= 6) clearInterval(id); }, 500); }),
      btn("↺ Reset", () => { lsm.memtable = []; lsm.segments = []; bt.root = { sep: [], leaves: [[], [], []] }; renderLSM(); renderBT(); })
    );
    root.append(wrap, controls, memBox,
      h("div", { class: "viz-note", html: "<b>LSM</b>: every write lands in the in-memory <i>memtable</i>; once full it flushes to a sorted <i>SSTable</i> on disk, and segments later <b>compact/merge</b>. <b>B-tree</b>: the write is routed root→leaf and placed <b>in the page</b>; a full leaf <b>splits</b> and promotes a separator key upward." }));
    renderLSM(); renderBT();
  };

  /* =========================================================
     CH3 — Row vs Column storage
     ========================================================= */
  VIZ["row-vs-column"] = function (root) {
    let layout = "row";
    const rows = [
      ["1001", "Widget", "12.50", "Toys"], ["1002", "Gadget", "9.99", "Tech"],
      ["1003", "Gizmo", "24.00", "Tech"], ["1004", "Doohickey", "4.25", "Toys"]
    ];
    const cols = ["id", "product", "price", "category"];
    const group = h("div", { class: "btn-group" });
    const strip = h("div", { style: { display: "flex", flexWrap: "wrap", gap: "4px", marginTop: "14px" } });
    const stat = h("div", { class: "stat-row" });
    function cell(txt, ci, highlight) {
      const palette = ["--accent", "--green", "--amber", "--pink"];
      return h("div", { text: txt, style: {
        padding: "6px 10px", borderRadius: "6px", fontFamily: "var(--font-mono)", fontSize: "12px",
        fontWeight: 600, border: `1px solid ${C("--border")}`,
        background: highlight ? C(palette[ci]) : C("--bg-elev-2"),
        color: highlight ? "#fff" : C("--text-dim"), transition: "all .3s"
      } });
    }
    function render() {
      strip.innerHTML = "";
      // query: SUM(price) -> only price column (index 2) is needed
      const need = 2;
      let scanned = 0, total = rows.length * cols.length;
      if (layout === "row") {
        rows.forEach((r) => r.forEach((v, ci) => { strip.appendChild(cell(v, ci, ci === need)); scanned++; }));
      } else {
        for (let ci = 0; ci < cols.length; ci++) for (let ri = 0; ri < rows.length; ri++) {
          if (ci === need) scanned++;
          strip.appendChild(cell(rows[ri][ci], ci, ci === need));
        }
      }
      stat.innerHTML = "";
      stat.append(
        statCard(layout === "row" ? total : scanned, "cells read for SUM(price)", layout === "row" ? "bad" : "ok"),
        statCard(total, "total cells on disk"),
        statCard(layout === "row" ? "row-by-row" : "column-by-column", "disk layout")
      );
    }
    function statCard(v, l, cls) { return h("div", { class: "stat " + (cls || "") }, [h("div", { class: "stat-val", text: v }), h("div", { class: "stat-label", text: l })]); }
    [["row", "Row-oriented"], ["column", "Column-oriented"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { layout = m; [...group.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); render(); });
      b.dataset.m = m; group.appendChild(b);
    });
    group.children[0].classList.add("sel");
    root.append(group, strip, stat,
      h("div", { class: "viz-note", html: "Query: <code>SELECT SUM(price)</code>. In <b>row layout</b> the price cells are scattered, so the engine reads <b>everything</b>. In <b>column layout</b> all prices sit together, so it reads <b>only that column</b> — and similar values compress far better." }));
    render();
  };

  /* =========================================================
     CH4 — Encoding sizes bar chart
     ========================================================= */
  VIZ["encoding-sizes"] = function (root) {
    // Byte sizes from the book's running example record (Fig 4-x)
    const data = [
      { name: "JSON (text)", bytes: 81, col: "--text-faint" },
      { name: "MessagePack", bytes: 66, col: "--amber" },
      { name: "Thrift BinaryProtocol", bytes: 59, col: "--pink" },
      { name: "Thrift CompactProtocol", bytes: 34, col: "--accent-2" },
      { name: "Protocol Buffers", bytes: 33, col: "--accent" },
      { name: "Avro", bytes: 32, col: "--green" }
    ];
    const max = 81, W = 720, rowH = 40, H = data.length * rowH + 20;
    const svg = svgRoot(W, H);
    const labelW = 200, barMax = W - labelW - 70;
    data.forEach((d, i) => {
      const y = 14 + i * rowH;
      svg.appendChild(s("text", { x: labelW - 10, y: y + 18, "text-anchor": "end", fill: C("--text"), "font-size": 13, "font-weight": 600, text: d.name }));
      svg.appendChild(s("rect", { x: labelW, y: y + 4, width: barMax, height: 22, rx: 5, fill: C("--bg-elev-2") }));
      const bar = s("rect", { x: labelW, y: y + 4, width: 0, height: 22, rx: 5, fill: C(d.col) });
      svg.appendChild(bar);
      const txt = s("text", { x: labelW + 8, y: y + 20, fill: C("--text"), "font-size": 12, "font-weight": 700, text: "" });
      svg.appendChild(txt);
      setTimeout(() => {
        bar.style.transition = "width .8s cubic-bezier(.4,0,.2,1)";
        bar.setAttribute("width", (d.bytes / max) * barMax);
        txt.setAttribute("x", labelW + (d.bytes / max) * barMax + 8);
        txt.textContent = d.bytes + " bytes";
      }, 60 + i * 90);
    });
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-note", html: "The same record <code>{userName, favoriteNumber, interests[]}</code> encoded six ways. Textual <b>JSON</b> repeats every field name; schema-based <b>Avro/Protobuf</b> omit field names entirely (using tag numbers or schema position), shrinking the payload by more than half." }));
  };

  /* =========================================================
     CH5 — Replication flow (sync vs async)
     ========================================================= */
  VIZ["replication-flow"] = function (root) {
    const t = timers();
    let sync = false;
    const W = 720, H = 300;
    const svg = svgRoot(W, H);
    const client = { x: 80, y: 150 }, leader = { x: 320, y: 150 }, f1 = { x: 600, y: 70 }, f2 = { x: 600, y: 230 };
    function nodeBox(n, label, color) {
      svg.appendChild(s("rect", { x: n.x - 55, y: n.y - 28, width: 110, height: 56, rx: 10, fill: C("--bg-elev-2"), stroke: color, "stroke-width": 2 }));
      svg.appendChild(s("text", { x: n.x, y: n.y - 6, "text-anchor": "middle", fill: C("--text"), "font-size": 13, "font-weight": 700, text: label }));
      const val = s("text", { x: n.x, y: n.y + 14, "text-anchor": "middle", fill: color, "font-size": 12, "font-family": "var(--font-mono)", text: "v=0" });
      svg.appendChild(val); n.val = val;
    }
    function line(a, b) { svg.appendChild(s("line", { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: C("--border"), "stroke-width": 2 })); }
    function build() {
      svg.innerHTML = "";
      line(leader, f1); line(leader, f2);
      svg.appendChild(s("line", { x1: client.x + 30, y1: client.y, x2: leader.x - 55, y2: client.y, stroke: C("--border"), "stroke-width": 2 }));
      nodeBox(leader, "Leader", C("--accent"));
      nodeBox(f1, "Follower 1", C("--green"));
      nodeBox(f2, "Follower 2", C("--green"));
      svg.appendChild(s("circle", { cx: client.x, cy: client.y, r: 26, fill: C("--bg-elev-2"), stroke: C("--accent-2"), "stroke-width": 2 }));
      svg.appendChild(s("text", { x: client.x, y: client.y + 4, "text-anchor": "middle", fill: C("--text"), "font-size": 11, "font-weight": 700, text: "Client" }));
    }
    let ver = 0;
    function packet(from, to, color, ms, cb) {
      const g = s("g");
      const c = s("circle", { r: 8, fill: color });
      g.appendChild(c); svg.appendChild(g);
      g.style.transform = `translate(${from.x}px,${from.y}px)`;
      requestAnimationFrame(() => moveG(g, to.x, to.y, ms, () => { g.remove(); cb && cb(); }));
    }
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function doWrite() {
      ver++;
      status.textContent = "① Client sends write to leader…";
      packet(client, leader, C("--accent-2"), 700, () => {
        leader.val.textContent = "v=" + ver; leader.val.setAttribute("fill", C("--amber"));
        if (sync) {
          status.textContent = "② Leader forwards to followers and WAITS for ack (synchronous)…";
          let acks = 0;
          [f1, f2].forEach(f => packet(leader, f, C("--accent"), 800, () => {
            f.val.textContent = "v=" + ver; f.val.setAttribute("fill", C("--green"));
            packet(f, leader, C("--green"), 800, () => {
              if (++acks === 2) { status.textContent = "③ All followers confirmed → leader acks client. Strong durability, but slowest follower gates the write."; packet(leader, client, C("--green"), 700); }
            });
          }));
        } else {
          status.textContent = "② Leader acks client IMMEDIATELY (asynchronous), then streams to followers…";
          packet(leader, client, C("--green"), 600, () => {
            [f1, f2].forEach((f, i) => packet(leader, f, C("--accent"), 700 + i * 600, () => {
              f.val.textContent = "v=" + ver; f.val.setAttribute("fill", C("--green"));
              status.textContent = "③ Followers catch up after a lag. Fast acks, but a follower read in the meantime is stale.";
            }));
          });
        }
      });
    }
    const group = h("div", { class: "btn-group" });
    const ba = btn("Asynchronous", () => { sync = false; selMode(); }); ba.dataset.m = "a";
    const bs = btn("Synchronous", () => { sync = true; selMode(); }); bs.dataset.m = "s";
    function selMode() { ba.classList.toggle("sel", !sync); bs.classList.toggle("sel", sync); }
    group.append(ba, bs); selMode();
    const controls = h("div", { class: "viz-controls" }, [btn("✍️ Send a write", doWrite, "primary"), group]);
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]), controls, status);
    build();
  };

  /* =========================================================
     CH5 — Quorum calculator
     ========================================================= */
  VIZ["quorum-calc"] = function (root) {
    let n = 5, w = 3, r = 3;
    const svg = svgRoot(420, 200);
    const verdict = h("div", { style: { marginTop: "8px" } });
    const sliders = h("div", { style: { display: "flex", flexDirection: "column", gap: "10px", marginTop: "12px" } });
    function mkSlider(label, get, set, min, maxFn) {
      const val = h("span", { class: "val" });
      const inp = h("input", { type: "range", min, max: maxFn() });
      const row = h("div", { class: "slider-row" }, [h("label", { text: label }), inp, val]);
      function sync() { inp.max = maxFn(); inp.value = get(); val.textContent = get(); }
      inp.addEventListener("input", () => { set(+inp.value); render(); });
      row._sync = sync; return row;
    }
    const sN = mkSlider("Replicas n", () => n, v => { n = v; w = Math.min(w, n); r = Math.min(r, n); }, 1, () => 9);
    const sW = mkSlider("Write quorum w", () => w, v => w = v, 1, () => n);
    const sR = mkSlider("Read quorum r", () => r, v => r = v, 1, () => n);
    sliders.append(sN, sW, sR);
    function render() {
      [sN, sW, sR].forEach(x => x._sync());
      svg.innerHTML = "";
      const cx = 210, cy = 90, R = 64;
      for (let i = 0; i < n; i++) {
        const ang = -Math.PI / 2 + i * (2 * Math.PI / n);
        const x = cx + R * Math.cos(ang), y = cy + R * Math.sin(ang);
        const inW = i < w, inR = i >= n - r;
        let fill = C("--bg-elev-2"), stroke = C("--border");
        if (inW && inR) { fill = C("--accent-2"); stroke = C("--accent-2"); }
        else if (inW) { fill = C("--accent"); stroke = C("--accent"); }
        else if (inR) { fill = C("--green"); stroke = C("--green"); }
        svg.appendChild(s("circle", { cx: x, cy: y, r: 17, fill, stroke, "stroke-width": 2, opacity: (inW || inR) ? 1 : 0.5 }));
      }
      const ok = (w + r) > n;
      verdict.innerHTML = "";
      verdict.append(
        h("div", { class: "stat-row" }, [
          h("div", { class: "stat" }, [h("div", { class: "stat-val", text: w + " + " + r + " = " + (w + r) }), h("div", { class: "stat-label", text: "w + r" })]),
          h("div", { class: "stat" }, [h("div", { class: "stat-val", text: "> " + n + " ?" }), h("div", { class: "stat-label", text: "needs > n" })]),
          h("div", { class: "stat " + (ok ? "ok" : "bad") }, [h("div", { class: "stat-val", text: ok ? "✓ YES" : "✗ NO" }), h("div", { class: "stat-label", text: "reads see latest write" })])
        ]),
        h("div", { class: "stat-row" }, [
          h("div", { class: "stat" }, [h("div", { class: "stat-val", text: (n - w) }), h("div", { class: "stat-label", text: "node failures tolerated on write" })]),
          h("div", { class: "stat" }, [h("div", { class: "stat-val", text: (n - r) }), h("div", { class: "stat-label", text: "node failures tolerated on read" })])
        ])
      );
    }
    root.append(
      h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "legend" }, [
        lg("--accent", "write set (w)"), lg("--green", "read set (r)"), lg("--accent-2", "overlap")
      ]),
      sliders, verdict,
      h("div", { class: "viz-note", html: "When <b>w + r &gt; n</b>, the write set and read set must <b>overlap</b> by at least one node — so any read is guaranteed to touch a node holding the newest write. The purple node(s) are that overlap." }));
    render();
  };
  function lg(varName, label) { return h("div", { class: "lg" }, [h("div", { class: "sw", style: { background: C(varName) } }), h("span", { text: label })]); }

  /* =========================================================
     CH6 — Partitioning (range vs hash) with skew
     ========================================================= */
  VIZ["partitioning"] = function (root) {
    let mode = "range", skewed = false;
    const NP = 4;
    const svg = svgRoot(720, 260);
    const stat = h("div", { class: "stat-row" });
    function hash(str) { let hsh = 2166136261; for (let i = 0; i < str.length; i++) { hsh ^= str.charCodeAt(i); hsh = Math.imul(hsh, 16777619); } return (hsh >>> 0); }
    function keys() {
      if (skewed) {
        const arr = [];
        for (let i = 0; i < 16; i++) arr.push("apple" + i);   // hot prefix
        ["mango", "pear", "kiwi", "lime"].forEach(k => arr.push(k));
        return arr;
      }
      return ["ant","bee","cat","dog","eel","fox","goat","hen","ibis","jay","koi","lion","mole","newt","owl","pig","quail","rat","seal","tiger","urchin","viper","wolf","yak"];
    }
    function partOf(k) {
      if (mode === "range") {
        const c = k[0].toLowerCase().charCodeAt(0) - 97; // a..z 0..25
        return Math.min(NP - 1, Math.floor(c / (26 / NP)));
      }
      return hash(k) % NP;
    }
    function render() {
      svg.innerHTML = "";
      const buckets = Array.from({ length: NP }, () => []);
      keys().forEach(k => buckets[partOf(k)].push(k));
      const pw = 700 / NP;
      const rangeLabels = ["a–f", "g–m", "n–s", "t–z"];
      buckets.forEach((b, i) => {
        const x = 10 + i * pw;
        const max = Math.max(...buckets.map(z => z.length), 1);
        const barH = (b.length / max) * 150;
        const hot = b.length / keys().length > 0.35;
        svg.appendChild(s("rect", { x: x + 8, y: 200 - barH, width: pw - 16, height: barH, rx: 6, fill: hot ? C("--red") : C("--accent"), opacity: 0.85 }));
        svg.appendChild(s("text", { x: x + pw / 2, y: 195 - barH, "text-anchor": "middle", fill: C("--text"), "font-size": 13, "font-weight": 700, text: b.length + " keys" }));
        svg.appendChild(s("rect", { x: x + 8, y: 210, width: pw - 16, height: 30, rx: 6, fill: C("--bg-elev-2"), stroke: C("--border") }));
        svg.appendChild(s("text", { x: x + pw / 2, y: 229, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 12, "font-weight": 600,
          text: "Part " + i + (mode === "range" ? "  (" + rangeLabels[i] + ")" : "") }));
        if (hot) svg.appendChild(s("text", { x: x + pw / 2, y: 175 - barH, "text-anchor": "middle", fill: C("--red"), "font-size": 11, "font-weight": 700, text: "🔥 HOT SPOT" }));
      });
      const sizes = buckets.map(b => b.length);
      const max = Math.max(...sizes), min = Math.min(...sizes), avg = sizes.reduce((a, c) => a + c, 0) / NP;
      const skew = ((max - avg) / avg * 100).toFixed(0);
      stat.innerHTML = "";
      stat.append(
        h("div", { class: "stat" }, [h("div", { class: "stat-val", text: max }), h("div", { class: "stat-label", text: "busiest partition" })]),
        h("div", { class: "stat" }, [h("div", { class: "stat-val", text: min }), h("div", { class: "stat-label", text: "quietest partition" })]),
        h("div", { class: "stat " + (skew > 60 ? "bad" : "ok") }, [h("div", { class: "stat-val", text: skew + "%" }), h("div", { class: "stat-label", text: "imbalance vs average" })])
      );
    }
    const modeGroup = h("div", { class: "btn-group" });
    [["range", "By key range"], ["hash", "By hash of key"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { mode = m; [...modeGroup.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); render(); }); b.dataset.m = m; modeGroup.appendChild(b);
    });
    modeGroup.children[0].classList.add("sel");
    const skewBtn = btn("Use a skewed workload 🔥", () => { skewed = !skewed; skewBtn.classList.toggle("sel", skewed); skewBtn.textContent = skewed ? "Skewed workload ON 🔥" : "Use a skewed workload 🔥"; render(); });
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]), stat, h("div", { class: "viz-controls" }, [modeGroup, skewBtn]),
      h("div", { class: "viz-note", html: "Switch to a <b>skewed workload</b> (lots of keys starting with the same letter). With <b>key-range</b> partitioning they all pile into one partition — a <b>hot spot</b>. <b>Hash</b> partitioning scatters them evenly… but loses the ability to do efficient range scans." }));
    render();
  };

  /* =========================================================
     CH7 — Isolation levels & anomalies
     ========================================================= */
  VIZ["isolation-levels"] = function (root) {
    const scenarios = {
      dirty: {
        name: "Dirty read", steps: [
          "T1: UPDATE balance = 200 (uncommitted)",
          "T2: READ balance → sees 200  ❗ (reading uncommitted data)",
          "T1: ROLLBACK — that 200 never existed!"
        ], blocked: { "read-committed": true, "snapshot": true, "serializable": true }
      },
      nonrepeatable: {
        name: "Read skew (non-repeatable read)", steps: [
          "T1: READ balance → 500",
          "T2: UPDATE balance = 600, COMMIT",
          "T1: READ balance again → 600  ❗ (same query, different answer)"
        ], blocked: { "read-committed": false, "snapshot": true, "serializable": true }
      },
      lostupdate: {
        name: "Lost update", steps: [
          "T1: READ counter → 10",
          "T2: READ counter → 10",
          "T1: counter = 10+1 = 11, COMMIT",
          "T2: counter = 10+1 = 11, COMMIT  ❗ (one increment vanished — should be 12)"
        ], blocked: { "read-committed": false, "snapshot": false, "serializable": true }
      },
      writeskew: {
        name: "Write skew", steps: [
          "Rule: at least one doctor must stay on call.",
          "T1: sees 2 on call → Alice goes off call",
          "T2: sees 2 on call → Bob goes off call",
          "Both COMMIT ❗ — now nobody is on call (invariant broken)"
        ], blocked: { "read-committed": false, "snapshot": false, "serializable": true }
      }
    };
    let cur = "dirty";
    const levels = [["read-committed", "Read Committed"], ["snapshot", "Snapshot Isolation"], ["serializable", "Serializable"]];
    const stepBox = h("div", { style: { marginTop: "12px", display: "flex", flexDirection: "column", gap: "6px" } });
    const verdictRow = h("div", { class: "stat-row" });
    const scenGroup = h("div", { class: "btn-group", style: { flexWrap: "wrap" } });
    function render() {
      const sc = scenarios[cur];
      stepBox.innerHTML = "";
      sc.steps.forEach((st, i) => {
        const danger = st.includes("❗");
        stepBox.appendChild(h("div", {
          style: { padding: "9px 12px", borderRadius: "8px", fontSize: "13.5px", fontFamily: "var(--font-mono)",
            background: danger ? "color-mix(in srgb, " + C("--red") + " 16%, transparent)" : C("--bg-elev-2"),
            border: `1px solid ${danger ? C("--red") : C("--border")}`, color: danger ? C("--red") : C("--text-dim") },
          text: (i + 1) + ". " + st
        }));
      });
      verdictRow.innerHTML = "";
      levels.forEach(([lv, lab]) => {
        const prevented = sc.blocked[lv];
        verdictRow.appendChild(h("div", { class: "stat " + (prevented ? "ok" : "bad") }, [
          h("div", { class: "stat-val", text: prevented ? "✓" : "✗" }),
          h("div", { class: "stat-label", text: lab + (prevented ? " prevents" : " allows") })
        ]));
      });
    }
    Object.entries(scenarios).forEach(([k, v]) => {
      const b = btn(v.name, () => { cur = k; [...scenGroup.children].forEach(c => c.classList.toggle("sel", c.dataset.k === k)); render(); }); b.dataset.k = k; scenGroup.appendChild(b);
    });
    scenGroup.children[0].classList.add("sel");
    root.append(scenGroup, stepBox, h("div", { style: { marginTop: "14px" } }, [verdictRow]),
      h("div", { class: "viz-note", html: "Pick an anomaly to see the interleaving that causes it, and which isolation level <b>prevents</b> (✓) or <b>allows</b> (✗) it. Notice that only <b>Serializable</b> blocks lost updates and write skew." }));
    render();
  };

  /* =========================================================
     CH8 — Network delay / timeout dilemma
     ========================================================= */
  VIZ["network-delay"] = function (root) {
    const t = timers();
    let delay = 1200, timeout = 1500;
    const W = 720, H = 180;
    const svg = svgRoot(W, H);
    const client = { x: 90, y: 90 }, server = { x: 630, y: 90 };
    function build() {
      svg.innerHTML = "";
      svg.appendChild(s("line", { x1: client.x, y1: 90, x2: server.x, y2: 90, stroke: C("--border"), "stroke-width": 2, "stroke-dasharray": "4 4" }));
      [["Client", client, "--accent-2"], ["Server", server, "--accent"]].forEach(([lab, n, col]) => {
        svg.appendChild(s("rect", { x: n.x - 45, y: 64, width: 90, height: 52, rx: 10, fill: C("--bg-elev-2"), stroke: C(col), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: n.x, y: 95, "text-anchor": "middle", fill: C("--text"), "font-size": 13, "font-weight": 700, text: lab }));
      });
    }
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function run() {
      build(); status.textContent = "Sending request…";
      const g = s("g"); g.appendChild(s("circle", { r: 8, fill: C("--accent-2") })); svg.appendChild(g);
      g.style.transform = `translate(${client.x}px,90px)`;
      let timedOut = false;
      const toId = t.set(() => {
        timedOut = true;
        status.innerHTML = "⏱️ <span style='color:" + C("--red") + "'>Timeout fired</span> — client declares the server DEAD and retries… but was it really dead, or just slow?";
        svg.appendChild(s("text", { x: client.x, y: 40, "text-anchor": "middle", fill: C("--red"), "font-size": 12, "font-weight": 700, text: "❌ assumed dead" }));
      }, timeout);
      requestAnimationFrame(() => moveG(g, server.x, 90, delay / 2, () => {
        // server processed
        svg.appendChild(s("text", { x: server.x, y: 40, "text-anchor": "middle", fill: C("--green"), "font-size": 12, "font-weight": 700, text: "✓ processed!" }));
        const g2 = s("g"); g2.appendChild(s("circle", { r: 8, fill: C("--green") })); svg.appendChild(g2);
        g2.style.transform = `translate(${server.x}px,90px)`;
        requestAnimationFrame(() => moveG(g2, client.x, 90, delay / 2, () => {
          clearTimeout(toId);
          if (timedOut) status.innerHTML = "Reply finally arrived — but the client already gave up and retried, causing <b>duplicate work</b>. The request <i>did</i> succeed; the timeout was a false alarm.";
          else status.innerHTML = "✓ Reply arrived before the timeout. The client correctly sees success.";
        }));
      }));
    }
    function mkSlider(label, get, set, min, max, unit) {
      const val = h("span", { class: "val", text: get() + unit });
      const inp = h("input", { type: "range", min, max, value: get() });
      inp.addEventListener("input", () => { set(+inp.value); val.textContent = get() + unit; });
      return h("div", { class: "slider-row" }, [h("label", { text: label }), inp, val]);
    }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { style: { display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" } }, [
        mkSlider("Round-trip delay", () => delay, v => delay = v, 400, 3000, "ms"),
        mkSlider("Client timeout", () => timeout, v => timeout = v, 400, 3000, "ms")
      ]),
      h("div", { class: "viz-controls" }, [btn("▶ Send request", run, "primary")]), status,
      h("div", { class: "viz-note", html: "Set the delay <b>longer</b> than the timeout and run it: the client gives up and assumes the node is dead, yet the server actually processed the request. There is <b>no timeout value</b> that's always right, because network delay is unbounded." }));
    build();
  };

  /* =========================================================
     CH8 — Clock skew breaks LWW
     ========================================================= */
  VIZ["clock-skew"] = function (root) {
    let skew = 250; // ms node B is behind
    const W = 720, H = 230;
    const svg = svgRoot(W, H);
    const verdict = h("div", { class: "viz-note", style: { fontWeight: 600 } });
    function render() {
      svg.innerHTML = "";
      // two timelines
      const yA = 60, yB = 160;
      [["Node A clock", yA, "--accent"], ["Node B clock (running " + skew + "ms behind)", yB, "--green"]].forEach(([lab, y, col]) => {
        svg.appendChild(s("line", { x1: 130, y1: y, x2: 690, y2: y, stroke: C("--border"), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: 10, y: y + 4, fill: C(col), "font-size": 12, "font-weight": 700, text: lab }));
      });
      // real time: write1 on A at real t=300, write2 on B at real t=500 (later, should win)
      const t1real = 300, t2real = 500;
      const xOf = realt => 150 + realt * 0.9;
      // timestamps assigned: A uses correct clock => ts1 = 300; B is behind => ts2 = 500 - skew
      const ts1 = t1real, ts2 = t2real - skew;
      // markers
      svg.appendChild(mark(xOf(t1real), 60, C("--accent"), "Write X=A", "clock says " + ts1));
      svg.appendChild(mark(xOf(t2real), 160, C("--green"), "Write X=B (really later)", "clock says " + ts2));
      // vertical real-time guides
      [[t1real], [t2real]].forEach(([rt]) => svg.appendChild(s("line", { x1: xOf(rt), y1: 30, x2: xOf(rt), y2: 200, stroke: C("--border-soft"), "stroke-width": 1, "stroke-dasharray": "3 4" })));
      const winner = ts2 > ts1 ? "B" : "A";
      const correct = winner === "B";
      verdict.innerHTML = correct
        ? "✅ LWW keeps <b>X=B</b> (the genuinely later write). With small skew the timestamps still reflect reality."
        : "❌ Last-Write-Wins keeps <b>X=A</b> and <b>silently discards X=B</b> — even though B happened later in real time! B's lagging clock gave it a smaller timestamp. <b>Data was lost to clock skew.</b>";
    }
    function mark(x, y, col, t1, t2) {
      const g = s("g");
      g.appendChild(s("circle", { cx: x, cy: y, r: 9, fill: col }));
      g.appendChild(s("text", { x: x, y: y - 16, "text-anchor": "middle", fill: C("--text"), "font-size": 12, "font-weight": 700, text: t1 }));
      g.appendChild(s("text", { x: x, y: y + (y > 100 ? 26 : -32), "text-anchor": "middle", fill: col, "font-size": 11, "font-family": "var(--font-mono)", text: t2 }));
      return g;
    }
    const val = h("span", { class: "val", text: skew + "ms" });
    const inp = h("input", { type: "range", min: 0, max: 400, value: skew });
    inp.addEventListener("input", () => { skew = +inp.value; val.textContent = skew + "ms"; render(); });
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "slider-row", style: { marginTop: "8px" } }, [h("label", { text: "Node B clock lag" }), inp, val]),
      verdict,
      h("div", { class: "viz-note", html: "Two writes to key <code>X</code>. The write on Node&nbsp;B genuinely happens <b>later</b> in real time, so it should win. But increase B's clock lag past ~200ms and its timestamp drops below A's — so <b>Last-Write-Wins picks the wrong winner</b> and throws away the newer data." }));
    render();
  };

  /* =========================================================
     CH9 — Linearizability timeline
     ========================================================= */
  VIZ["linearizability"] = function (root) {
    let good = true;
    const W = 720, H = 220;
    const svg = svgRoot(W, H);
    const verdict = h("div", { class: "viz-note", style: { fontWeight: 600 } });
    function bar(y, label, col) {
      svg.appendChild(s("text", { x: 8, y: y + 4, fill: C(col), "font-size": 12, "font-weight": 700, text: label }));
      svg.appendChild(s("line", { x1: 100, y1: y, x2: 700, y2: y, stroke: C("--border"), "stroke-width": 1.5 }));
    }
    function op(y, x1, x2, label, col) {
      svg.appendChild(s("rect", { x: x1, y: y - 12, width: x2 - x1, height: 24, rx: 6, fill: C(col), opacity: 0.85 }));
      svg.appendChild(s("text", { x: (x1 + x2) / 2, y: y + 5, "text-anchor": "middle", fill: "#fff", "font-size": 11, "font-weight": 700, text: label }));
    }
    function render() {
      svg.innerHTML = "";
      bar(40, "Writer", "--accent");
      bar(110, "Reader 1", "--green");
      bar(180, "Reader 2", "--accent-2");
      // write x: 0 -> 1 during [180,300]
      op(40, 180, 300, "write x=1", "--accent");
      svg.appendChild(s("line", { x1: 240, y1: 28, x2: 240, y2: 192, stroke: C("--amber"), "stroke-width": 1.5, "stroke-dasharray": "4 4" }));
      svg.appendChild(s("text", { x: 240, y: 210, "text-anchor": "middle", fill: C("--amber"), "font-size": 11, text: "write completes" }));
      // reader 1 reads after write completes -> must see 1
      op(110, 360, 470, "read → 1", "--green");
      if (good) {
        // reader 2 also after -> sees 1 (consistent)
        op(180, 520, 630, "read → 1", "--accent-2");
        verdict.innerHTML = "✅ <b>Linearizable.</b> Once the write completed, every later read returns <b>1</b> — the system behaves as if there's a single copy and time only moves forward.";
      } else {
        // reader 2 reads 0 AFTER reader1 saw 1 -> violation (time went backward)
        op(180, 520, 630, "read → 0  ❗", "--red");
        verdict.innerHTML = "❌ <b>Not linearizable.</b> Reader 2 reads <b>0</b> <i>after</i> Reader 1 already saw <b>1</b>. The value appears to jump <b>backward in time</b> — impossible if there were truly one copy.";
      }
    }
    const group = h("div", { class: "btn-group" });
    const g1 = btn("Linearizable history", () => { good = true; sel(); render(); }); g1.dataset.g = "1";
    const g2 = btn("Violation", () => { good = false; sel(); render(); }); g2.dataset.g = "0";
    group.append(g1, g2);
    function sel() { g1.classList.toggle("sel", good); g2.classList.toggle("sel", !good); }
    sel();
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]), h("div", { class: "viz-controls" }, [group]), verdict,
      h("div", { class: "viz-note", html: "Each bar is when an operation is <i>in flight</i>. Linearizability demands a single point where each op \"takes effect,\" consistent with real time. A read that returns a <b>stale</b> value after a newer one was already observed breaks the illusion of one copy." }));
    render();
  };

  /* =========================================================
     CH9 — CAP theorem
     ========================================================= */
  VIZ["cap-theorem"] = function (root) {
    let partitioned = false, mode = "CP";
    const W = 720, H = 260;
    const svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { fontWeight: 600 } });
    const nodes = [
      { x: 150, y: 90, side: "L" }, { x: 240, y: 170, side: "L" },
      { x: 480, y: 90, side: "R" }, { x: 570, y: 170, side: "R" }, { x: 360, y: 60, side: "L" }
    ];
    function render() {
      svg.innerHTML = "";
      // links
      const links = [[0, 1], [0, 4], [1, 4], [2, 3], [2, 4], [3, 4], [0, 2]];
      links.forEach(([a, b]) => {
        const cross = nodes[a].side !== nodes[b].side;
        svg.appendChild(s("line", { x1: nodes[a].x, y1: nodes[a].y, x2: nodes[b].x, y2: nodes[b].y,
          stroke: (partitioned && cross) ? C("--red") : C("--border"), "stroke-width": 2, "stroke-dasharray": (partitioned && cross) ? "2 6" : "none", opacity: (partitioned && cross) ? 0.5 : 1 }));
      });
      if (partitioned) {
        svg.appendChild(s("line", { x1: 360, y1: 10, x2: 320, y2: 250, stroke: C("--red"), "stroke-width": 3, "stroke-dasharray": "8 6" }));
        svg.appendChild(s("text", { x: 340, y: 245, fill: C("--red"), "font-size": 12, "font-weight": 700, text: "⚡ partition" }));
      }
      nodes.forEach((n, i) => {
        const minority = partitioned && n.side === "R"; // R is the smaller side (2 nodes)
        let fill = C("--bg-elev-2"), label = "v=1", lcol = C("--green");
        if (partitioned) {
          if (mode === "CP" && minority) { fill = "color-mix(in srgb," + C("--red") + " 18%, transparent)"; label = "⛔ refuse"; lcol = C("--red"); }
          else if (mode === "AP" && minority) { fill = "color-mix(in srgb," + C("--amber") + " 18%, transparent)"; label = "v=stale"; lcol = C("--amber"); }
        }
        svg.appendChild(s("circle", { cx: n.x, cy: n.y, r: 26, fill, stroke: lcol, "stroke-width": 2 }));
        svg.appendChild(s("text", { x: n.x, y: n.y + 4, "text-anchor": "middle", fill: lcol, "font-size": 11, "font-weight": 700, text: label }));
      });
      if (!partitioned) status.innerHTML = "All nodes connected and consistent. CAP only forces a choice <b>during a partition</b> — press the button.";
      else if (mode === "CP") status.innerHTML = "🔒 <b>CP (Consistency).</b> The minority side <b>refuses requests</b> to avoid serving stale data. The system stays correct but is <b>unavailable</b> for those clients.";
      else status.innerHTML = "🟢 <b>AP (Availability).</b> Every node keeps answering, but the disconnected side returns <b>stale/divergent</b> data — to be reconciled later. Consistency is sacrificed.";
    }
    const modeGroup = h("div", { class: "btn-group" });
    [["CP", "Choose Consistency (CP)"], ["AP", "Choose Availability (AP)"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { mode = m; [...modeGroup.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); render(); }); b.dataset.m = m; modeGroup.appendChild(b);
    });
    modeGroup.children[0].classList.add("sel");
    const pBtn = btn("⚡ Cause a partition", () => { partitioned = !partitioned; pBtn.textContent = partitioned ? "🔧 Heal partition" : "⚡ Cause a partition"; pBtn.classList.toggle("sel", partitioned); render(); }, "primary");
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]), h("div", { class: "viz-controls" }, [pBtn, modeGroup]), status,
      h("div", { class: "viz-note", html: "CAP: during a network <b>partition</b> you can keep <b>C</b>onsistency <i>or</i> <b>A</b>vailability, not both. Toggle the partition and the mode to feel the trade-off. (In normal operation, there's no such forced choice.)" }));
    render();
  };

  /* =========================================================
     CH9 — Two-phase commit
     ========================================================= */
  VIZ["two-phase-commit"] = function (root) {
    const t = timers();
    let crash = false;
    const W = 720, H = 280;
    const svg = svgRoot(W, H);
    const coord = { x: 360, y: 50 };
    const parts = [{ x: 160, y: 210 }, { x: 360, y: 210 }, { x: 560, y: 210 }];
    function build() {
      svg.innerHTML = "";
      parts.forEach(p => svg.appendChild(s("line", { x1: coord.x, y1: coord.y, x2: p.x, y2: p.y, stroke: C("--border"), "stroke-width": 2 })));
      svg.appendChild(s("rect", { x: coord.x - 70, y: coord.y - 24, width: 140, height: 48, rx: 10, fill: C("--bg-elev-2"), stroke: C("--accent-2"), "stroke-width": 2 }));
      svg.appendChild(s("text", { x: coord.x, y: coord.y + 5, "text-anchor": "middle", fill: C("--text"), "font-size": 13, "font-weight": 700, text: "Coordinator" }));
      coord._lbl = s("text", { x: coord.x, y: coord.y - 34, "text-anchor": "middle", fill: C("--amber"), "font-size": 11, "font-weight": 700, text: "" });
      svg.appendChild(coord._lbl);
      parts.forEach((p, i) => {
        svg.appendChild(s("rect", { x: p.x - 55, y: p.y - 24, width: 110, height: 48, rx: 10, fill: C("--bg-elev-2"), stroke: C("--accent"), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: p.x, y: p.y - 2, "text-anchor": "middle", fill: C("--text"), "font-size": 12, "font-weight": 700, text: "Node " + (i + 1) }));
        p._st = s("text", { x: p.x, y: p.y + 16, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 11, "font-family": "var(--font-mono)", text: "idle" });
        svg.appendChild(p._st);
      });
    }
    function packet(from, to, col, ms, cb) {
      const g = s("g"); g.appendChild(s("circle", { r: 7, fill: col })); svg.appendChild(g);
      g.style.transform = `translate(${from.x}px,${from.y}px)`;
      requestAnimationFrame(() => moveG(g, to.x, to.y, ms, () => { g.remove(); cb && cb(); }));
    }
    const status = h("div", { class: "viz-note", style: { fontWeight: 600, minHeight: "22px" } });
    function run() {
      build();
      coord._lbl.textContent = "Phase 1: prepare";
      status.textContent = "① Coordinator asks every node: \"Can you commit?\"";
      let votes = 0;
      parts.forEach((p, i) => packet(coord, p, C("--accent-2"), 700, () => {
        p._st.textContent = "✓ vote YES"; p._st.setAttribute("fill", C("--green"));
        packet(p, coord, C("--green"), 700, () => {
          if (++votes === 3) {
            if (crash) {
              coord._lbl.textContent = "💥 CRASHED";
              coord._lbl.setAttribute("fill", C("--red"));
              status.innerHTML = "💥 Coordinator <b>crashes</b> after collecting YES votes but before deciding. Every node is now <b>in doubt</b> — holding locks, unable to commit or abort on its own. This is 2PC's blocking failure.";
              parts.forEach(p => { p._st.textContent = "🔒 in doubt"; p._st.setAttribute("fill", C("--red")); });
            } else {
              coord._lbl.textContent = "Phase 2: commit";
              status.textContent = "② All voted YES → coordinator broadcasts COMMIT. The transaction is now atomic across all nodes.";
              parts.forEach((p, j) => packet(coord, p, C("--accent"), 700, () => { p._st.textContent = "✅ committed"; p._st.setAttribute("fill", C("--green")); }));
            }
          }
        });
      }));
    }
    const crashBtn = btn("Crash coordinator after votes 💥", () => { crash = !crash; crashBtn.classList.toggle("sel", crash); crashBtn.textContent = crash ? "Will crash 💥 (toggle off)" : "Crash coordinator after votes 💥"; });
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]), h("div", { class: "viz-controls" }, [btn("▶ Run 2PC", run, "primary"), crashBtn]), status,
      h("div", { class: "viz-note", html: "Phase 1 (<b>prepare</b>): collect votes. Phase 2 (<b>commit/abort</b>): broadcast the decision. Toggle the crash to see why a coordinator failure leaves participants <b>stuck in doubt</b> — the motivation for fault-tolerant consensus (Paxos/Raft)." }));
    build();
  };

  /* =========================================================
     CH10 — MapReduce word count
     ========================================================= */
  VIZ["mapreduce"] = function (root) {
    const t = timers();
    const inputs = ["the cat sat", "the dog ran", "cat and dog"];
    const W = 720, H = 360;
    const svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { fontWeight: 600, minHeight: "22px" } });
    function colHeader(x, label) { svg.appendChild(s("text", { x, y: 20, "text-anchor": "middle", fill: C("--accent"), "font-size": 12, "font-weight": 700, text: label })); }
    function box(x, y, w, hh, text, col, fontMono) {
      const g = s("g");
      g.appendChild(s("rect", { x, y, width: w, height: hh, rx: 6, fill: C("--bg-elev-2"), stroke: col || C("--border"), "stroke-width": 1.5 }));
      g.appendChild(s("text", { x: x + w / 2, y: y + hh / 2 + 4, "text-anchor": "middle", fill: C("--text"), "font-size": 12, "font-family": fontMono ? "var(--font-mono)" : "inherit", text }));
      svg.appendChild(g); return g;
    }
    function reset() {
      svg.innerHTML = "";
      colHeader(90, "Input splits"); colHeader(270, "Map → (word,1)"); colHeader(470, "Shuffle (by key)"); colHeader(650, "Reduce (sum)");
      inputs.forEach((ln, i) => box(20, 40 + i * 60, 150, 40, "\"" + ln + "\"", C("--accent-2")));
    }
    function run() {
      reset();
      status.textContent = "① Map: each split is processed in parallel, emitting (word, 1) for every word.";
      const pairs = [];
      inputs.forEach((ln, i) => ln.split(" ").forEach((w, j) => pairs.push({ w, src: i })));
      // place map outputs
      t.set(() => {
        let yy = 40;
        const mapEls = [];
        inputs.forEach((ln, i) => {
          ln.split(" ").forEach((w) => {
            const e = box(220, yy, 120, 26, w + ", 1", C("--accent"), true);
            mapEls.push({ e, w, y: yy }); yy += 30;
          });
          yy += 6;
        });
        // shuffle: group by word
        t.set(() => {
          status.textContent = "② Shuffle: the framework sorts & partitions so all values for the same key reach one reducer.";
          const groups = {};
          pairs.forEach(p => (groups[p.w] = groups[p.w] || []).push(p.w));
          const keys = Object.keys(groups).sort();
          let gy = 40;
          keys.forEach(k => {
            box(420, gy, 130, 26 + (groups[k].length - 1) * 0, "(" + k + ", [" + groups[k].map(() => 1).join(",") + "])", C("--amber"), true);
            gy += 36;
          });
          // reduce
          t.set(() => {
            status.textContent = "③ Reduce: sum the list of 1s per key → final word counts.";
            let ry = 40;
            keys.forEach(k => {
              box(580, ry, 120, 26, k + " → " + groups[k].length, C("--green"), true);
              ry += 36;
            });
          }, 900);
        }, 900);
      }, 500);
    }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]), h("div", { class: "viz-controls" }, [btn("▶ Run word count", run, "primary"), btn("↺ Reset", reset)]), status,
      h("div", { class: "viz-note", html: "The classic <b>word count</b>. <b>Map</b> emits <code>(word, 1)</code> for each word (in parallel). The <b>shuffle</b> groups all values by key. <b>Reduce</b> sums each group. The sort-by-key in the middle is the heart of MapReduce — and what makes joins by key possible." }));
    reset();
  };

  /* =========================================================
     CH11 — Partitioned log / stream
     ========================================================= */
  VIZ["stream-flow"] = function (root) {
    const t = timers();
    const W = 720, H = 200, slotW = 56, x0 = 70, y = 90;
    const svg = svgRoot(W, H);
    let log = [], consumer = 0;
    const evNames = ["click", "view", "buy", "login", "search", "share", "like", "scroll", "logout", "signup"];
    function render() {
      svg.innerHTML = "";
      svg.appendChild(s("text", { x: 10, y: 30, fill: C("--accent"), "font-size": 12, "font-weight": 700, text: "Append-only log (one partition)" }));
      for (let i = 0; i < 10; i++) {
        const x = x0 + i * slotW;
        const filled = i < log.length;
        svg.appendChild(s("rect", { x, y, width: slotW - 6, height: 44, rx: 6, fill: filled ? C("--bg-elev-2") : "transparent", stroke: filled ? C("--accent") : C("--border-soft"), "stroke-width": 1.5, "stroke-dasharray": filled ? "none" : "4 4" }));
        if (filled) svg.appendChild(s("text", { x: x + (slotW - 6) / 2, y: y + 27, "text-anchor": "middle", fill: C("--text"), "font-size": 10.5, "font-weight": 600, text: log[i] }));
        svg.appendChild(s("text", { x: x + (slotW - 6) / 2, y: y + 60, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 10, text: "offset " + i }));
      }
      // producer arrow
      if (log.length < 10) {
        const px = x0 + log.length * slotW + (slotW - 6) / 2;
        svg.appendChild(s("text", { x: px, y: y - 14, "text-anchor": "middle", fill: C("--green"), "font-size": 11, "font-weight": 700, text: "▼ producer appends" }));
      }
      // consumer pointer
      const cx = x0 + consumer * slotW + (slotW - 6) / 2;
      svg.appendChild(s("path", { d: `M${cx - 8} ${y + 78} L${cx + 8} ${y + 78} L${cx} ${y + 66} Z`, fill: C("--accent-2") }));
      svg.appendChild(s("text", { x: cx, y: y + 94, "text-anchor": "middle", fill: C("--accent-2"), "font-size": 11, "font-weight": 700, text: "consumer @ offset " + consumer }));
    }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [
        btn("➕ Produce event", () => { if (log.length < 10) { log.push(evNames[log.length % evNames.length]); render(); } }, "primary"),
        btn("▶ Consume next", () => { if (consumer < log.length) { consumer++; render(); } }),
        btn("⏪ Rewind consumer", () => { consumer = 0; render(); }),
        btn("↺ Reset", () => { log = []; consumer = 0; render(); })
      ]),
      h("div", { class: "viz-note", html: "A log-based broker (Kafka) keeps events <b>durably and in order</b>. Producers <b>append</b>; consumers track an <b>offset</b> and read forward. Because nothing is deleted on read, you can <b>rewind</b> the offset to replay history — impossible with a traditional queue." }));
    render();
  };

  /* =========================================================
     CH3 — Bloom filter (interactive membership test)
     ========================================================= */
  VIZ["bloom-filter"] = function (root) {
    const M = 24;
    let bits = new Array(M).fill(0);
    const inserted = [];
    const W = 720, H = 110;
    const svg = svgRoot(W, H);
    const cellW = (W - 20) / M;
    function hashes(str) {
      let a = 2166136261, b = 5381, c = 52711;
      for (let i = 0; i < str.length; i++) {
        const ch = str.charCodeAt(i);
        a ^= ch; a = Math.imul(a, 16777619);
        b = (b * 33 + ch) >>> 0;
        c = Math.imul(c ^ ch, 2654435761);
      }
      return [Math.abs(a) % M, Math.abs(b) % M, Math.abs(c) % M];
    }
    function draw(hl) {
      svg.innerHTML = "";
      for (let i = 0; i < M; i++) {
        const x = 10 + i * cellW, on = bits[i], isHl = hl && hl.includes(i);
        svg.appendChild(s("rect", { x: x + 2, y: 30, width: cellW - 4, height: 44, rx: 5,
          fill: on ? C("--accent") : C("--bg-elev-2"), stroke: isHl ? C("--amber") : (on ? C("--accent") : C("--border")), "stroke-width": isHl ? 3 : 1.5, opacity: on ? 0.9 : 1 }));
        svg.appendChild(s("text", { x: x + cellW / 2, y: 58, "text-anchor": "middle", fill: on ? "#fff" : C("--text-faint"), "font-size": 12, "font-weight": 700, text: on ? "1" : "0" }));
        svg.appendChild(s("text", { x: x + cellW / 2, y: 90, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 9, text: i }));
      }
    }
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    const input = h("input", { type: "text", value: "", placeholder: "type a word…",
      style: { height: "38px", padding: "0 12px", borderRadius: "9px", border: "1px solid var(--border)", background: "var(--bg-elev-2)", color: "var(--text)", fontFamily: "var(--font-sans)", fontSize: "13.5px" } });
    const insBox = h("div", { class: "viz-note" });
    function renderInserted() { insBox.innerHTML = "<b>Inserted:</b> " + (inserted.length ? inserted.map(w => "<code>" + w + "</code>").join(" ") : "—"); }
    function add(word) {
      word = (word || input.value).trim().toLowerCase(); if (!word) return;
      const idx = hashes(word); idx.forEach(i => bits[i] = 1);
      if (!inserted.includes(word)) inserted.push(word);
      draw(idx); status.innerHTML = "Added <b>" + word + "</b> → set bits " + idx.join(", ") + ". (Bits only ever turn on.)";
      renderInserted(); input.value = "";
    }
    function test(word) {
      word = (word || input.value).trim().toLowerCase(); if (!word) return;
      const idx = hashes(word), allSet = idx.every(i => bits[i] === 1); draw(idx);
      if (!allSet) status.innerHTML = "<span style='color:var(--green)'>✓ <b>" + word + "</b> is DEFINITELY NOT in the set</span> — bit " + idx.filter(i => !bits[i])[0] + " is 0.";
      else status.innerHTML = "<span style='color:var(--amber)'>? <b>" + word + "</b> is MAYBE present</span> — bits " + idx.join(", ") + " are all 1." + (inserted.includes(word) ? " (it really was added)" : " (but it was never added — a <b>false positive</b>!)");
      input.value = "";
    }
    input.addEventListener("keydown", e => { if (e.key === "Enter") add(); });
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [input, btn("Add", () => add(), "primary"), btn("Test membership", () => test()),
        btn("↺ Clear", () => { bits = new Array(M).fill(0); inserted.length = 0; draw(); status.textContent = ""; renderInserted(); })]),
      status, insBox,
      h("div", { class: "viz-note", html: "A Bloom filter hashes each key to <b>k bits</b> (here k=3). To test membership it checks those bits: if <b>any is 0</b> the key is <b>definitely absent</b> (no false negatives); if <b>all are 1</b> it's <b>probably present</b> (false positives possible). Try adding a few words, then test a word you never added — eventually you'll trigger a false positive. LSM engines use this to skip SSTables that can't hold a key." }));
    draw(); renderInserted();
  };

  /* =========================================================
     CH6 — Consistent hashing ring
     ========================================================= */
  VIZ["consistent-hashing"] = function (root) {
    const W = 480, H = 380, cx = 240, cy = 185, R = 130;
    const svg = svgRoot(W, H);
    const palette = ["--accent", "--green", "--amber", "--accent-2", "--pink", "--cyan", "--red"];
    let nodeCount = 3;
    const keyNames = ["user42", "cart:9", "img.png", "order#7", "sessionX", "post:3", "like:88", "tagY", "blobZ", "key#5", "row:12", "doc.q"];
    function hashUnit(str, salt) { let hsh = (2166136261 ^ (salt || 0)) >>> 0; for (let i = 0; i < str.length; i++) { hsh ^= str.charCodeAt(i); hsh = Math.imul(hsh, 16777619); } return ((hsh >>> 0) % 100000) / 100000; }
    const keys = keyNames.map(k => ({ name: k, a: hashUnit(k, 1) }));
    function nodePos() { const arr = []; for (let i = 0; i < nodeCount; i++) arr.push({ id: i, a: hashUnit("node-" + i, 7) }); return arr.sort((x, y) => x.a - y.a); }
    let nodes = nodePos(), prevOwner = {};
    function ownerOf(keyA, ns) { for (let i = 0; i < ns.length; i++) if (ns[i].a >= keyA) return ns[i].id; return ns[0].id; }
    function angXY(a, r) { const ang = a * 2 * Math.PI - Math.PI / 2; return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)]; }
    function colorFor(id) { return C(palette[id % palette.length]); }
    const moved = h("div", { class: "viz-note", style: { minHeight: "20px", fontWeight: 600 } });
    function render(changed) {
      svg.innerHTML = "";
      svg.appendChild(s("circle", { cx, cy, r: R, fill: "none", stroke: C("--border"), "stroke-width": 2 }));
      keys.forEach(k => {
        const owner = ownerOf(k.a, nodes), [x, y] = angXY(k.a, R - 30), isM = changed && changed.includes(k.name);
        svg.appendChild(s("circle", { cx: x, cy: y, r: isM ? 7 : 5, fill: colorFor(owner), stroke: isM ? C("--text") : "none", "stroke-width": isM ? 2 : 0 }));
      });
      nodes.forEach(n => {
        const [x, y] = angXY(n.a, R); svg.appendChild(s("circle", { cx: x, cy: y, r: 13, fill: colorFor(n.id), stroke: C("--bg"), "stroke-width": 2 }));
        const [lx, ly] = angXY(n.a, R + 26); svg.appendChild(s("text", { x: lx, y: ly + 4, "text-anchor": "middle", fill: colorFor(n.id), "font-size": 11, "font-weight": 700, text: "N" + n.id }));
      });
      svg.appendChild(s("text", { x: cx, y: cy - 2, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 12, "font-weight": 700, text: nodes.length + " nodes" }));
      svg.appendChild(s("text", { x: cx, y: cy + 16, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 11, text: keys.length + " keys" }));
    }
    function recompute() {
      const newOwner = {}; keys.forEach(k => newOwner[k.name] = ownerOf(k.a, nodes));
      const changed = keys.filter(k => prevOwner[k.name] !== undefined && prevOwner[k.name] !== newOwner[k.name]).map(k => k.name);
      render(changed);
      moved.innerHTML = "Only <b>" + changed.length + " / " + keys.length + "</b> keys changed owner — the rest stayed put. That's the point of consistent hashing.";
      prevOwner = newOwner;
    }
    keys.forEach(k => prevOwner[k.name] = ownerOf(k.a, nodes));
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls center" }, [
        btn("➕ Add node", () => { if (nodeCount < 7) { nodeCount++; nodes = nodePos(); recompute(); } }, "primary"),
        btn("➖ Remove node", () => { if (nodeCount > 1) { nodeCount--; nodes = nodePos(); recompute(); } })]),
      moved,
      h("div", { class: "viz-note", html: "Keys and nodes sit on a <b>hash ring</b>; each key belongs to the next node clockwise. <b>Add or remove a node</b> and watch — only the keys between the changed node and its neighbour move (highlighted), about <b>K/N</b> keys, instead of nearly all of them as <code>hash mod N</code> would force." }));
    render();
  };

  /* =========================================================
     CH7 — Lost update race
     ========================================================= */
  VIZ["lost-update"] = function (root) {
    let safe = false;
    const base = 42;
    function buildSteps() {
      if (!safe) return [
        { t: 1, txt: "T1 reads counter (42)", val: base },
        { t: 2, txt: "T2 reads counter — same value, 42", val: base },
        { t: 1, txt: "T1 writes 42 + 1 = 43", val: base + 1 },
        { t: 2, txt: "T2 writes 42 + 1 = 43 (overwrites T1!)", val: base + 1, lost: true }
      ];
      return [
        { t: 1, txt: "T1 takes a lock and reads (42)", val: base },
        { t: 2, txt: "T2 tries to read — BLOCKED on the lock", val: base, blocked: true },
        { t: 1, txt: "T1 writes 43, commits, releases lock", val: base + 1 },
        { t: 2, txt: "T2 unblocks, reads the fresh 43", val: base + 1 },
        { t: 2, txt: "T2 writes 43 + 1 = 44 ✓", val: base + 2 }
      ];
    }
    let steps = buildSteps(), i = -1;
    const W = 720, H = 200, svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    const dots = h("div", { class: "step-dots" });
    function draw() {
      svg.innerHTML = "";
      const cur = i >= 0 ? steps[i].val : base;
      svg.appendChild(s("rect", { x: 300, y: 14, width: 120, height: 48, rx: 10, fill: C("--bg-elev-2"), stroke: C("--accent"), "stroke-width": 2 }));
      svg.appendChild(s("text", { x: 360, y: 34, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 11, text: "counter" }));
      svg.appendChild(s("text", { x: 360, y: 55, "text-anchor": "middle", fill: C("--accent"), "font-size": 18, "font-weight": 800, "font-family": "var(--font-mono)", text: cur }));
      [["T1", 110, "--accent-2"], ["T2", 165, "--green"]].forEach(arr => {
        const lab = arr[0], yy = arr[1], col = arr[2];
        svg.appendChild(s("line", { x1: 60, y1: yy, x2: 660, y2: yy, stroke: C("--border"), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: 30, y: yy + 4, fill: C(col), "font-size": 13, "font-weight": 700, text: lab }));
      });
      for (let k = 0; k <= i; k++) {
        const st = steps[k], yy = st.t === 1 ? 110 : 165, x = 90 + k * (560 / Math.max(1, steps.length - 1));
        const col = st.lost ? C("--red") : (st.blocked ? C("--amber") : C(st.t === 1 ? "--accent-2" : "--green"));
        svg.appendChild(s("circle", { cx: x, cy: yy, r: 9, fill: col }));
      }
      dots.innerHTML = ""; steps.forEach((_, k) => dots.appendChild(h("div", { class: "sd" + (k < i ? " done" : "") + (k === i ? " on" : "") })));
    }
    function step() { if (i < steps.length - 1) { i++; const st = steps[i]; status.innerHTML = (st.lost ? "💥 <span style='color:var(--red)'>" : st.blocked ? "⏸ <span style='color:var(--amber)'>" : "<span>") + st.txt + "</span>" + (st.lost ? " — T1's increment is <b>lost</b>! Final = " + st.val + " (should be " + (base + 2) + ")." : ""); draw(); } }
    function reset(mode) { if (mode !== undefined) safe = mode; steps = buildSteps(); i = -1; status.innerHTML = safe ? "Locked mode: T2 must wait for T1 to finish." : "Racy mode: both transactions read the same starting value."; draw(); }
    const group = h("div", { class: "btn-group" });
    const bRacy = btn("Racy (no lock)", () => { reset(false); selM(); }); bRacy.dataset.m = "r";
    const bSafe = btn("Locked / atomic", () => { reset(true); selM(); }); bSafe.dataset.m = "s";
    function selM() { bRacy.classList.toggle("sel", !safe); bSafe.classList.toggle("sel", safe); }
    group.append(bRacy, bSafe); selM();
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [btn("▶ Step", step, "primary"), btn("↺ Reset", () => reset()), group, dots]), status,
      h("div", { class: "viz-note", html: "Two transactions each do <b>read → +1 → write</b>. In <b>racy</b> mode both read 42 and both write 43 — one increment is <b>lost</b>. With a <b>lock</b> (or an atomic <code>UPDATE … SET x = x + 1</code>), T2 waits for T1, so the result is correctly 44." }));
    reset();
  };

  /* =========================================================
     CH9 — Raft-style leader election
     ========================================================= */
  VIZ["raft-election"] = function (root) {
    const t = timers();
    const W = 480, H = 360, cx = 240, cy = 170, R = 118, N = 5;
    const svg = svgRoot(W, H);
    let term, state, leader;
    function init() { term = 1; state = new Array(N).fill("follower"); leader = -1; }
    init();
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function pos(i) { const ang = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + R * Math.cos(ang), cy + R * Math.sin(ang)]; }
    function colorOf(st) { return st === "leader" ? C("--accent") : st === "candidate" ? C("--amber") : st === "down" ? C("--text-faint") : C("--green"); }
    function draw(arrows) {
      svg.innerHTML = "";
      (arrows || []).forEach(a => { const p1 = pos(a[0]), p2 = pos(a[1]); svg.appendChild(s("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: a[2] || C("--border"), "stroke-width": 2, "stroke-dasharray": "4 4", "marker-end": "url(#arr)" })); });
      addArrow(svg);
      for (let i = 0; i < N; i++) {
        const p = pos(i), st = state[i];
        svg.appendChild(s("circle", { cx: p[0], cy: p[1], r: 26, fill: C("--bg-elev-2"), stroke: colorOf(st), "stroke-width": 3, opacity: st === "down" ? 0.4 : 1 }));
        svg.appendChild(s("text", { x: p[0], y: p[1] - 2, "text-anchor": "middle", fill: C("--text"), "font-size": 11, "font-weight": 700, text: "S" + i }));
        svg.appendChild(s("text", { x: p[0], y: p[1] + 12, "text-anchor": "middle", fill: colorOf(st), "font-size": 9, "font-weight": 700, text: st === "leader" ? "LEADER" : st === "candidate" ? "cand" : st === "down" ? "down" : "follower" }));
      }
      svg.appendChild(s("text", { x: cx, y: cy + 3, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 12, "font-weight": 700, text: "term " + term }));
    }
    function elect() {
      const alive = [];
      for (let i = 0; i < N; i++) if (state[i] !== "down") alive.push(i);
      if (!alive.length) { status.textContent = "All nodes are down — no election possible."; return; }
      term++; const cand = alive[Math.floor(Math.random() * alive.length)];
      state = state.map((st, i) => st === "down" ? "down" : (i === cand ? "candidate" : "follower")); leader = -1;
      status.innerHTML = "🗳️ <b>S" + cand + "</b> times out, becomes <b>candidate</b> for <b>term " + term + "</b> and requests votes…";
      draw(alive.filter(i => i !== cand).map(i => [cand, i, C("--amber")]));
      t.set(() => {
        const votes = alive.length, majority = Math.floor(N / 2) + 1;
        if (votes >= majority) {
          state = state.map((st, i) => st === "down" ? "down" : (i === cand ? "leader" : "follower")); leader = cand;
          status.innerHTML = "✅ <b>S" + cand + "</b> won " + votes + "/" + N + " votes (majority " + majority + ") → <b>LEADER</b>, term " + term + ". It now sends heartbeats.";
          draw(alive.filter(i => i !== cand).map(i => [cand, i, C("--accent")]));
        } else { status.innerHTML = "❌ No majority (" + votes + "/" + N + ", need " + majority + ")."; draw(); }
      }, 1100);
    }
    function killLeader() {
      if (leader < 0) { status.textContent = "No leader yet — start an election first."; return; }
      const dead = leader; state[dead] = "down"; leader = -1;
      status.innerHTML = "💥 Leader <b>S" + dead + "</b> crashed. Followers miss heartbeats and start a new election…"; draw();
      t.set(elect, 1200);
    }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls center" }, [btn("🗳️ Start election", elect, "primary"), btn("💥 Crash the leader", killLeader),
        btn("↺ Reset", () => { init(); status.textContent = "5 followers, term 1. Click Start election."; draw(); })]),
      status,
      h("div", { class: "viz-note", html: "Raft nodes begin as <b>followers</b>. One that stops hearing heartbeats becomes a <b>candidate</b>, bumps the <b>term</b>, and requests votes; a <b>majority</b> (3 of 5) makes it <b>leader</b>. Crash the leader and a higher-term election elects a replacement — fault-tolerant consensus in action." }));
    status.textContent = "5 followers, term 1. Click Start election."; draw();
  };

  /* =========================================================
     CH11 — Event time vs processing time windowing
     ========================================================= */
  VIZ["event-time-window"] = function (root) {
    let byEvent = true;
    const W = 720, H = 200, x0 = 60, xW = 620, y = 130, TMAX = 10, winEnd = 5;
    const svg = svgRoot(W, H);
    const events = [
      { id: 1, et: 1, pt: 1 }, { id: 2, et: 2, pt: 2 }, { id: 3, et: 3, pt: 4 }, { id: 4, et: 4, pt: 4 },
      { id: 5, et: 2, pt: 7, late: true }, { id: 6, et: 6, pt: 6 }, { id: 7, et: 7, pt: 8 }, { id: 8, et: 5, pt: 9, late: true }
    ];
    const tx = v => x0 + (v / TMAX) * xW;
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function draw() {
      svg.innerHTML = "";
      svg.appendChild(s("rect", { x: tx(1), y: y - 80, width: tx(winEnd) - tx(1), height: 80, fill: C("--accent"), opacity: 0.10 }));
      svg.appendChild(s("text", { x: (tx(1) + tx(winEnd)) / 2, y: y - 66, "text-anchor": "middle", fill: C("--accent"), "font-size": 11, "font-weight": 700, text: "window [1–5]" }));
      svg.appendChild(s("line", { x1: x0, y1: y, x2: x0 + xW, y2: y, stroke: C("--border"), "stroke-width": 2 }));
      for (let v = 0; v <= TMAX; v++) { svg.appendChild(s("line", { x1: tx(v), y1: y - 4, x2: tx(v), y2: y + 4, stroke: C("--text-faint") })); svg.appendChild(s("text", { x: tx(v), y: y + 20, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 10, text: v })); }
      svg.appendChild(s("text", { x: x0, y: y + 40, fill: C("--text-dim"), "font-size": 11, text: (byEvent ? "event time →" : "processing time →") }));
      let inWin = 0;
      events.forEach(e => {
        const v = byEvent ? e.et : e.pt, x = tx(v), counted = v >= 1 && v <= winEnd; if (counted) inWin++;
        const col = e.late ? C("--red") : C("--green");
        svg.appendChild(s("circle", { cx: x, cy: y - 44, r: 9, fill: counted ? col : C("--bg-elev-2"), stroke: col, "stroke-width": 2 }));
        svg.appendChild(s("text", { x: x, y: y - 40, "text-anchor": "middle", fill: counted ? "#fff" : C("--text-faint"), "font-size": 9, "font-weight": 700, text: e.id }));
      });
      status.innerHTML = "Events in the window by <b>" + (byEvent ? "event time" : "processing time") + "</b>: <b>" + inWin + "</b>. " +
        (byEvent ? "Correct — late red events (5 &amp; 8) belong here by when they happened, even though they arrived late." : "Wrong — late red events arrived after t=5, so they're <b>missed</b>; the window is incomplete.");
    }
    const group = h("div", { class: "btn-group" });
    const be = btn("By event time", () => { byEvent = true; sel(); draw(); }); be.dataset.m = "e";
    const bp = btn("By processing time", () => { byEvent = false; sel(); draw(); }); bp.dataset.m = "p";
    function sel() { be.classList.toggle("sel", byEvent); bp.classList.toggle("sel", !byEvent); } sel();
    group.append(be, bp);
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]), h("div", { class: "viz-controls" }, [group]), status,
      h("div", { class: "viz-note", html: "Red events are <b>stragglers</b>: they happened early (low event time) but arrived late (high processing time) — e.g. a phone that was offline. Bucketing by <b>processing time</b> drops them from the window; bucketing by <b>event time</b> counts them correctly. That's why stream processors track event time and use <b>watermarks</b> to decide when a window is complete." }));
    draw();
  };

  /* =========================================================
     CH3 — Index types (secondary / clustered / covering)
     ========================================================= */
  VIZ["index-types"] = function (root) {
    let mode = "secondary";
    const W = 720, H = 320, svg = svgRoot(W, H);
    const rows = [
      { id: 1, name: "Anna", city: "Berlin" },
      { id: 2, name: "Bill", city: "London" },
      { id: 3, name: "Ken", city: "Tokyo" },
      { id: 4, name: "Lucy", city: "London" }
    ];
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function heapRow(x, y, r, hot, dim) {
      const g = s("g");
      g.appendChild(s("rect", { x, y, width: 150, height: 30, rx: 5, fill: hot ? C("--accent") : C("--bg-elev-2"), stroke: hot ? C("--accent") : C("--border"), "stroke-width": 1.5, opacity: dim ? 0.35 : 1 }));
      g.appendChild(s("text", { x: x + 8, y: y + 20, fill: hot ? "#fff" : C("--text-dim"), "font-size": 11, "font-family": "var(--font-mono)", text: "id:" + r.id + "  " + r.name + "  " + r.city }));
      svg.appendChild(g); return { x, y };
    }
    function idxEntry(x, y, label, hot) {
      const g = s("g");
      g.appendChild(s("rect", { x, y, width: 168, height: 28, rx: 5, fill: hot ? C("--accent-2") : C("--bg-elev-2"), stroke: hot ? C("--accent-2") : C("--border"), "stroke-width": 1.5 }));
      g.appendChild(s("text", { x: x + 8, y: y + 19, fill: hot ? "#fff" : C("--text"), "font-size": 11, "font-family": "var(--font-mono)", text: label }));
      svg.appendChild(g); return { x, y };
    }
    function render(query) {
      svg.innerHTML = ""; addArrow(svg);
      if (mode === "clustered") {
        svg.appendChild(s("text", { x: 360, y: 22, "text-anchor": "middle", fill: C("--accent-2"), "font-size": 12, "font-weight": 700, text: "Clustered index — the rows live INSIDE the index, sorted by primary key (id)" }));
        rows.slice().sort((a, b) => a.id - b.id).forEach((r, i) => {
          const hot = query && r.id === 3;
          const g = s("g");
          g.appendChild(s("rect", { x: 270, y: 50 + i * 44, width: 190, height: 34, rx: 6, fill: hot ? C("--accent") : C("--bg-elev-2"), stroke: hot ? C("--accent") : C("--accent-2"), "stroke-width": 1.5 }));
          g.appendChild(s("text", { x: 280, y: 72 + i * 44, fill: hot ? "#fff" : C("--text"), "font-size": 12, "font-family": "var(--font-mono)", text: "id:" + r.id + " → " + r.name + ", " + r.city }));
          svg.appendChild(g);
        });
        status.innerHTML = query ? "Query <code>WHERE id=3</code>: jump straight to the row — <b>the data is the index leaf</b>, no separate heap lookup." : "There's no separate table — the primary-key index <b>stores the full row</b> in its leaves. Used by MySQL InnoDB & SQLite.";
        return;
      }
      // secondary & covering share a heap on the right + an index on the left
      const covering = mode === "covering";
      svg.appendChild(s("text", { x: 120, y: 22, "text-anchor": "middle", fill: C("--accent-2"), "font-size": 12, "font-weight": 700, text: covering ? "Covering index (city, name)" : "Secondary index on (city)" }));
      svg.appendChild(s("text", { x: 560, y: 22, "text-anchor": "middle", fill: C("--accent"), "font-size": 12, "font-weight": 700, text: "Table heap (rows by insertion)" }));
      const heaps = rows.map((r, i) => heapRow(485, 44 + i * 42, r, query && r.city === "London", covering && query));
      const sorted = rows.map((r, i) => ({ r, i })).sort((a, b) => a.r.city.localeCompare(b.r.city) || a.r.id - b.r.id);
      sorted.forEach((o, k) => {
        const hot = query && o.r.city === "London";
        const label = covering ? (o.r.city + " | " + o.r.name) : (o.r.city + " → •");
        const e = idxEntry(36, 44 + k * 42, label, hot);
        if (!covering) {
          const hp = heaps[o.i];
          svg.appendChild(s("path", { d: "M204 " + (e.y + 14) + " C 320 " + (e.y + 14) + ", 360 " + (hp.y + 15) + ", 485 " + (hp.y + 15), fill: "none", stroke: hot ? C("--accent") : C("--border"), "stroke-width": hot ? 2.5 : 1.2, "marker-end": "url(#arr)", opacity: hot ? 1 : 0.5 }));
        }
      });
      if (covering && query) svg.appendChild(s("text", { x: 560, y: 230, "text-anchor": "middle", fill: C("--green"), "font-size": 12, "font-weight": 700, text: "↑ heap NOT visited (index-only scan)" }));
      status.innerHTML = covering
        ? (query ? "Query <code>SELECT name WHERE city='London'</code>: answered <b>entirely from the index</b> — it already holds <code>name</code>. The heap is skipped: an <b>index-only scan</b>." : "A covering index <b>includes extra columns</b> (here <code>name</code>) so some queries never touch the table.")
        : (query ? "Query <code>WHERE city='London'</code>: scan the index for London (2 entries), then <b>follow pointers</b> to the heap rows." : "A secondary index maps a non-key column to <b>row pointers</b> into the heap. Two London rows ⇒ two pointers.");
    }
    const group = h("div", { class: "btn-group" });
    [["secondary", "Secondary"], ["clustered", "Clustered"], ["covering", "Covering"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { mode = m; [...group.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); render(false); }); b.dataset.m = m; group.appendChild(b);
    });
    group.children[0].classList.add("sel");
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [group, btn("▶ Run a lookup", () => render(true), "primary")]), status,
      h("div", { class: "viz-note", html: "Three ways an index relates to the data. <b>Secondary</b>: index → pointers → heap (an extra hop). <b>Clustered</b>: the row lives in the index leaf (no hop). <b>Covering</b>: the index carries enough columns to answer the query alone (<b>index-only scan</b>). Each trades write cost & storage for read speed." }));
    render(false);
  };

  /* =========================================================
     CH4 — Byte-level encoding (JSON vs Protobuf vs Avro)
     ========================================================= */
  VIZ["byte-encoder"] = function (root) {
    let fmt = "json";
    const COL = { userName: "--accent", favoriteNumber: "--green", interests: "--amber", frame: "--text-faint" };
    const totals = { json: 81, protobuf: 33, avro: 32 };
    const data = {
      json: [
        { field: "userName", bytes: 21, enc: '{"userName":"Martin",', note: "field NAME stored as text" },
        { field: "favoriteNumber", bytes: 22, enc: '"favoriteNumber":1337,', note: "number as ASCII digits" },
        { field: "interests", bytes: 38, enc: '"interests":["daydreaming","hacking"]}', note: "names repeated, very verbose" }
      ],
      protobuf: [
        { field: "userName", bytes: 8, enc: "0a 06 Martin", note: "tag 1 + len 6 + 6 bytes" },
        { field: "favoriteNumber", bytes: 3, enc: "10 b9 0a", note: "tag 2 + varint(1337)" },
        { field: "interests", bytes: 22, enc: "1a 0b daydreaming · 1a 07 hacking", note: "tag 3 twice (repeated)" }
      ],
      avro: [
        { field: "userName", bytes: 7, enc: "0c Martin", note: "len 6 + 6 bytes — NO tag/name" },
        { field: "favoriteNumber", bytes: 2, enc: "f2 14", note: "zigzag varint(1337)" },
        { field: "interests", bytes: 23, enc: "04 ⟨daydreaming⟩⟨hacking⟩ 00", note: "block count + items + end" }
      ]
    };
    const W = 720, H = 70, svg = svgRoot(W, H);
    const tbl = h("table", { class: "viz-mini-tbl" });
    const cmp = h("div", { style: { marginTop: "14px" } });
    function strip() {
      svg.innerHTML = "";
      const segs = data[fmt], total = totals[fmt], pad = 10, stripW = W - pad * 2;
      let x = pad;
      segs.forEach(seg => {
        const w = (seg.bytes / total) * stripW;
        svg.appendChild(s("rect", { x, y: 16, width: Math.max(2, w - 2), height: 30, rx: 4, fill: C(COL[seg.field]), opacity: 0.85 }));
        if (w > 34) svg.appendChild(s("text", { x: x + w / 2, y: 36, "text-anchor": "middle", fill: "#fff", "font-size": 11, "font-weight": 700, text: seg.bytes + "B" }));
        x += w;
      });
      svg.appendChild(s("text", { x: pad, y: 60, fill: C("--text-faint"), "font-size": 11, text: "← " + total + " bytes total on the wire →" }));
    }
    function table() {
      tbl.innerHTML = "<tr><td style='color:var(--text)'><b>field</b></td><td style='text-align:left;color:var(--text)'><b>encoded as</b></td><td><b>bytes</b></td></tr>";
      data[fmt].forEach(seg => {
        const tr = h("tr");
        tr.appendChild(h("td", { html: "<span style='color:var(" + COL[seg.field] + ")'>●</span> " + seg.field }));
        tr.appendChild(h("td", { style: { textAlign: "left", fontFamily: "var(--font-mono)", fontSize: "12px" }, html: seg.enc + " <span style='color:var(--text-faint)'>— " + seg.note + "</span>" }));
        tr.appendChild(h("td", { text: seg.bytes }));
        tbl.appendChild(tr);
      });
    }
    function compare() {
      cmp.innerHTML = "";
      const max = Math.max(...Object.values(totals));
      [["json", "JSON"], ["protobuf", "Protocol Buffers"], ["avro", "Avro"]].forEach(([k, lab]) => {
        const row = h("div", { style: { display: "flex", alignItems: "center", gap: "10px", margin: "6px 0" } });
        const bar = h("div", { style: { height: "16px", width: (totals[k] / max * 100) + "%", borderRadius: "5px", background: k === fmt ? "linear-gradient(90deg,var(--accent),var(--accent-2))" : "var(--bg-elev-2)", border: "1px solid var(--border)", transition: "width .3s" } });
        row.append(h("div", { style: { width: "120px", fontSize: "12.5px", fontWeight: k === fmt ? 700 : 500, color: k === fmt ? "var(--accent)" : "var(--text-dim)" }, text: lab }),
          h("div", { style: { flex: "1" } }, [bar]), h("div", { class: "val", style: { minWidth: "44px" }, text: totals[k] + "B" }));
        cmp.appendChild(row);
      });
    }
    function render() { strip(); table(); compare(); }
    const group = h("div", { class: "btn-group" });
    [["json", "JSON"], ["protobuf", "Protobuf"], ["avro", "Avro"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { fmt = m; [...group.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); render(); }); b.dataset.m = m; group.appendChild(b);
    });
    group.children[0].classList.add("sel");
    root.append(
      h("div", { class: "viz-note", style: { fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-dim)", marginTop: 0 }, html: 'record = { userName: "Martin", favoriteNumber: 1337, interests: ["daydreaming", "hacking"] }' }),
      h("div", { class: "viz-controls" }, [group]),
      h("div", { class: "viz-canvas-wrap" }, [svg]), tbl, cmp,
      h("div", { class: "viz-note", html: "The same record in three encodings. <b>JSON</b> (81B) spells out every field <b>name</b> as text. <b>Protobuf</b> (33B) replaces names with 1-byte <b>field tags</b>. <b>Avro</b> (32B) stores <b>no tags or names at all</b> — just packed values — relying on the reader having the schema. Compactness is why binary formats dominate internal RPC & storage." }));
    render();
  };

  /* =========================================================
     CH5 — Version vectors: concurrent writes become siblings
     ========================================================= */
  VIZ["version-vectors"] = function (root) {
    let scenario = "concurrent";
    const W = 720, H = 210, svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    const dots = h("div", { class: "step-dots" });
    let steps = [], i = -1;
    function build() {
      if (scenario === "concurrent") steps = [
        { lane: 1, txt: "Client 1 reads the cart — empty (v0)", srv: [{ v: "v0", items: [] }] },
        { lane: 2, txt: "Client 2 also reads the cart — empty (v0). Both saw the same version.", srv: [{ v: "v0", items: [] }] },
        { lane: 1, txt: "Client 1 writes [milk], based on v0 → server stores v1", srv: [{ v: "v1", items: ["milk"] }] },
        { lane: 2, txt: "Client 2 writes [eggs], also based on v0 — concurrent! Server keeps BOTH as siblings.", sib: true, srv: [{ v: "v1", items: ["milk"] }, { v: "v2", items: ["eggs"] }] },
        { lane: 1, txt: "A later read returns both siblings; the client MERGES them → [milk, eggs] (v3)", merged: true, srv: [{ v: "v3", items: ["milk", "eggs"] }] }
      ];
      else steps = [
        { lane: 1, txt: "Client 1 writes [milk] → v1", srv: [{ v: "v1", items: ["milk"] }] },
        { lane: 2, txt: "Client 2 reads [milk] (v1) FIRST — it now depends on v1 (causal, not concurrent)", srv: [{ v: "v1", items: ["milk"] }] },
        { lane: 2, txt: "Client 2 writes [milk, eggs] based on v1 → clean overwrite, no siblings", srv: [{ v: "v2", items: ["milk", "eggs"] }] }
      ];
    }
    function draw() {
      svg.innerHTML = "";
      const st = i >= 0 ? steps[i] : { srv: [{ v: "v0", items: [] }] };
      // server state boxes
      svg.appendChild(s("text", { x: 360, y: 18, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 11, "font-weight": 700, text: "server state (replica)" }));
      const boxes = st.srv, bw = 150, gap = 16, totalW = boxes.length * bw + (boxes.length - 1) * gap, sx = 360 - totalW / 2;
      boxes.forEach((b, k) => {
        const x = sx + k * (bw + gap), sib = boxes.length > 1, col = sib ? C("--red") : (st.merged ? C("--green") : C("--accent"));
        svg.appendChild(s("rect", { x, y: 26, width: bw, height: 46, rx: 8, fill: C("--bg-elev-2"), stroke: col, "stroke-width": 2 }));
        svg.appendChild(s("text", { x: x + 8, y: 44, fill: col, "font-size": 11, "font-weight": 700, "font-family": "var(--font-mono)", text: b.v + (sib ? " (sibling)" : "") }));
        svg.appendChild(s("text", { x: x + 8, y: 62, fill: C("--text"), "font-size": 11, "font-family": "var(--font-mono)", text: "[" + b.items.join(", ") + "]" }));
      });
      // client lanes
      [["Client 1", 120, "--accent-2"], ["Client 2", 165, "--cyan"]].forEach(([lab, yy, c]) => {
        svg.appendChild(s("line", { x1: 90, y1: yy, x2: 660, y2: yy, stroke: C("--border"), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: 30, y: yy + 4, fill: C(c), "font-size": 12, "font-weight": 700, text: lab }));
      });
      for (let k = 0; k <= i; k++) {
        const stp = steps[k], yy = stp.lane === 1 ? 120 : 165, x = 100 + k * (550 / Math.max(1, steps.length - 1));
        const col = stp.sib ? C("--red") : stp.merged ? C("--green") : C(stp.lane === 1 ? "--accent-2" : "--cyan");
        svg.appendChild(s("circle", { cx: x, cy: yy, r: 9, fill: col }));
      }
      dots.innerHTML = ""; steps.forEach((_, k) => dots.appendChild(h("div", { class: "sd" + (k < i ? " done" : "") + (k === i ? " on" : "") })));
    }
    function step() { if (i < steps.length - 1) { i++; const st = steps[i]; status.innerHTML = (st.sib ? "🔀 <span style='color:var(--red)'>" : st.merged ? "✅ <span style='color:var(--green)'>" : "<span>") + st.txt + "</span>"; draw(); } }
    function reset(m) { if (m !== undefined) scenario = m; build(); i = -1; status.innerHTML = scenario === "concurrent" ? "Two clients about to edit the same cart with no coordination." : "Client 2 will read Client 1's write before writing."; draw(); }
    const group = h("div", { class: "btn-group" });
    const bc = btn("Concurrent", () => { reset("concurrent"); selM(); }); bc.dataset.m = "c";
    const bs = btn("Causal (sequential)", () => { reset("causal"); selM(); }); bs.dataset.m = "s";
    function selM() { bc.classList.toggle("sel", scenario === "concurrent"); bs.classList.toggle("sel", scenario === "causal"); }
    group.append(bc, bs); selM();
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [btn("▶ Step", step, "primary"), btn("↺ Reset", () => reset()), group, dots]), status,
      h("div", { class: "viz-note", html: "Dynamo-style stores use <b>version vectors</b> to tell apart <b>causal</b> writes (one saw the other → safe overwrite) from <b>concurrent</b> writes (both based on the same version → kept as <b>siblings</b>). Siblings are handed back to the app to <b>merge</b> (here, union the carts). This is why a deleted item can reappear if merging just unions." }));
    reset();
  };

  /* =========================================================
     CH5 — Multi-leader replication topologies
     ========================================================= */
  VIZ["replication-topologies"] = function (root) {
    const t = timers();
    let topo = "all-to-all";
    const W = 460, H = 320, cx = 230, cy = 160, R = 110, N = 4;
    const svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function pos(i) { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; }
    function edges() {
      if (topo === "circular") return [[0, 1], [1, 2], [2, 3], [3, 0]];
      if (topo === "star") return [[0, 1], [0, 2], [0, 3]];
      const e = []; for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) e.push([a, b]); return e;
    }
    function draw(active) {
      svg.innerHTML = "";
      edges().forEach(([a, b]) => { const p = pos(a), q = pos(b); svg.appendChild(s("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: C("--border"), "stroke-width": 2 })); });
      for (let i = 0; i < N; i++) {
        const p = pos(i), isHub = topo === "star" && i === 0, on = active && active.has(i);
        svg.appendChild(s("circle", { cx: p[0], cy: p[1], r: 26, fill: on ? C("--accent") : C("--bg-elev-2"), stroke: isHub ? C("--accent-2") : C("--accent"), "stroke-width": isHub ? 3.5 : 2 }));
        svg.appendChild(s("text", { x: p[0], y: p[1] - 1, "text-anchor": "middle", fill: on ? "#fff" : C("--text"), "font-size": 12, "font-weight": 700, text: "L" + i }));
        svg.appendChild(s("text", { x: p[0], y: p[1] + 12, "text-anchor": "middle", fill: on ? "#fff" : C("--text-faint"), "font-size": 8, text: isHub ? "hub" : "leader" }));
      }
    }
    function propagate() {
      const adj = {}; for (let i = 0; i < N; i++) adj[i] = [];
      edges().forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
      let frontier = new Set([0]), seen = new Set([0]), hop = 0;
      status.innerHTML = "✍️ L0 accepts a write — propagating to its peers…"; draw(new Set(seen));
      const tick = () => {
        const next = new Set();
        frontier.forEach(n => adj[n].forEach(m => { if (!seen.has(m)) { seen.add(m); next.add(m); } }));
        if (!next.size) { status.innerHTML = "✅ All " + N + " leaders converged in <b>" + hop + " hop" + (hop > 1 ? "s" : "") + "</b>." + (topo === "circular" ? " A circular chain is fragile: one dead node halts propagation." : topo === "star" ? " The hub is a single point of failure." : " All-to-all is robust, but writes can arrive out of causal order."); return; }
        hop++; frontier = next; next.forEach(n => seen.add(n)); draw(new Set(seen)); t.set(tick, 850);
      };
      t.set(tick, 850);
    }
    const group = h("div", { class: "btn-group" });
    [["all-to-all", "All-to-all"], ["star", "Star"], ["circular", "Circular"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { topo = m; [...group.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); status.textContent = ""; draw(); }); b.dataset.m = m; group.appendChild(b);
    });
    group.children[0].classList.add("sel");
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls center" }, [group, btn("✍️ Send a write from L0", propagate, "primary")]), status,
      h("div", { class: "viz-note", html: "With <b>multiple leaders</b> (e.g. one per datacenter), every write must reach every other leader. <b>All-to-all</b> tolerates a node loss but can deliver writes out of order. <b>Star</b> and <b>circular</b> need fewer links but introduce a single point of failure — if one node dies, propagation breaks until it's bypassed." }));
    draw();
  };

  /* =========================================================
     CH6 — Secondary-index partitioning (local vs global)
     ========================================================= */
  VIZ["secondary-index-partitioning"] = function (root) {
    let mode = "local", op = null;
    const W = 720, H = 300, svg = svgRoot(W, H);
    const cars = [
      { id: 191, color: "red", p: 0 }, { id: 214, color: "blue", p: 0 },
      { id: 306, color: "red", p: 1 }, { id: 412, color: "black", p: 1 },
      { id: 533, color: "blue", p: 2 }, { id: 618, color: "red", p: 2 }
    ];
    const stat = h("div", { class: "stat-row" });
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    const colVar = c => c === "red" ? "--red" : c === "blue" ? "--accent" : "--text";
    function partBox(x, label, hot) {
      svg.appendChild(s("rect", { x, y: 40, width: 200, height: 220, rx: 10, fill: hot ? C("--accent-glow") : C("--bg-elev-2"), stroke: hot ? C("--accent") : C("--border"), "stroke-width": hot ? 2.5 : 1.5 }));
      svg.appendChild(s("text", { x: x + 100, y: 60, "text-anchor": "middle", fill: hot ? C("--accent") : C("--text-dim"), "font-size": 12, "font-weight": 700, text: label }));
    }
    function render() {
      svg.innerHTML = "";
      const touched = new Set();
      const readColor = "red";
      for (let p = 0; p < 3; p++) {
        const x = 20 + p * 235;
        let hot = false;
        if (op === "read") hot = mode === "local" ? true : false;
        if (op === "write" && p === 1) hot = true;
        const mine = cars.filter(c => c.p === p);
        partBox(x, "Data partition " + p, hot);
        if (hot) touched.add("d" + p);
        mine.forEach((c, k) => {
          svg.appendChild(s("circle", { cx: x + 24, cy: 84 + k * 26, r: 7, fill: C(colVar(c.color)) }));
          svg.appendChild(s("text", { x: x + 38, y: 88 + k * 26, fill: C("--text-dim"), "font-size": 11, "font-family": "var(--font-mono)", text: "car:" + c.id }));
        });
        if (mode === "local") {
          svg.appendChild(s("text", { x: x + 12, y: 200, fill: C("--accent-2"), "font-size": 10, "font-weight": 700, text: "local index:" }));
          const colors = [...new Set(mine.map(c => c.color))];
          svg.appendChild(s("text", { x: x + 12, y: 216, fill: C("--text-faint"), "font-size": 10, "font-family": "var(--font-mono)", text: colors.map(cl => cl[0]).join(",") + " → ids" }));
        }
      }
      if (mode === "global") {
        // global index partitioned by term, shown as a strip below
        const terms = [["a–h: black,blue", 0], ["i–z: red", 1]];
        terms.forEach(([lab, gp], k) => {
          const x = 120 + k * 320, hot = (op === "read" && gp === 1) || (op === "write");
          if (hot) {} 
          svg.appendChild(s("rect", { x, y: 270, width: 300, height: 24, rx: 6, fill: ((op === "read" && lab.includes("red")) || (op === "write" && lab.includes("red"))) ? C("--accent-glow") : C("--bg-elev-2"), stroke: ((op === "read" && lab.includes("red")) || (op === "write" && lab.includes("red"))) ? C("--accent") : C("--border"), "stroke-width": 1.5 }));
          svg.appendChild(s("text", { x: x + 10, y: 286, fill: C("--text-dim"), "font-size": 10.5, "font-weight": 600, text: "global idx " + lab }));
        });
      }
      // stats
      let readN, writeN;
      if (mode === "local") { readN = 3; writeN = 1; }
      else { readN = 1; writeN = 2; }
      stat.innerHTML = "";
      stat.append(
        h("div", { class: "stat " + (mode === "local" ? "bad" : "ok") }, [h("div", { class: "stat-val", text: readN }), h("div", { class: "stat-label", text: "partitions read touches" })]),
        h("div", { class: "stat " + (mode === "local" ? "ok" : "bad") }, [h("div", { class: "stat-val", text: writeN }), h("div", { class: "stat-label", text: "partitions a write touches" })])
      );
    }
    const group = h("div", { class: "btn-group" });
    [["local", "Local (by document)"], ["global", "Global (by term)"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { mode = m; op = null; [...group.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); status.textContent = ""; render(); }); b.dataset.m = m; group.appendChild(b);
    });
    group.children[0].classList.add("sel");
    function doRead() { op = "read"; render(); status.innerHTML = mode === "local" ? "🔎 Query <code>color=red</code>: the index is split <b>by document</b>, so every partition might hold a red car — <b>scatter/gather across all 3</b>." : "🔎 Query <code>color=red</code>: the global index for 'red' lives on <b>one</b> partition — a single, efficient read."; }
    function doWrite() { op = "write"; render(); status.innerHTML = mode === "local" ? "✍️ Add a red car to partition 1: only <b>that one partition</b>'s local index updates — writes are cheap." : "✍️ Add a red car to partition 1: the <b>data</b> partition AND the (possibly remote) <b>global index</b> partition for 'red' must both update — often done asynchronously."; }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [group, btn("🔎 Read color=red", doRead, "primary"), btn("✍️ Write a red car", doWrite)]),
      stat, status,
      h("div", { class: "viz-note", html: "Secondary indexes don't fit partitioning neatly. <b>Local (document-partitioned)</b>: each partition indexes its own rows — cheap writes, but reads <b>scatter/gather</b> everywhere. <b>Global (term-partitioned)</b>: the index is split by the search term — fast reads from one partition, but a single write may update several index partitions. A classic read-vs-write trade-off." }));
    render();
  };

  /* =========================================================
     CH7 — Write skew (the on-call doctors)
     ========================================================= */
  VIZ["write-skew"] = function (root) {
    let serializable = false;
    const W = 720, H = 200, svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    const dots = h("div", { class: "step-dots" });
    let steps = [], i = -1, alice, bob;
    function build() {
      if (!serializable) steps = [
        { lane: 1, txt: "Alice's txn: SELECT count(on_call) → sees 2 (Alice + Bob). 2 ≥ 1 ✓, so she may go off.", a: "on", b: "on" },
        { lane: 2, txt: "Bob's txn (on its own snapshot): also sees 2. 2 ≥ 1 ✓, so he may go off too.", a: "on", b: "on" },
        { lane: 1, txt: "Alice updates herself → off call, commits.", a: "off", b: "on" },
        { lane: 2, txt: "Bob updates himself → off call, commits. Neither saw the other's change.", a: "off", b: "off", bad: true }
      ];
      else steps = [
        { lane: 1, txt: "Alice's txn reads the on-call set (premise: 2 on call), goes off, commits.", a: "off", b: "on" },
        { lane: 2, txt: "Bob's txn read the same premise — but SSI sees that premise was changed by Alice.", a: "off", b: "on" },
        { lane: 2, txt: "Bob's commit is ABORTED & retried; he now sees only himself on call and stays on.", a: "off", b: "on", ok: true }
      ];
    }
    function draw() {
      svg.innerHTML = "";
      const st = i >= 0 ? steps[i] : { a: "on", b: "on" };
      alice = st.a; bob = st.b;
      [["Dr. Alice", 200, alice], ["Dr. Bob", 430, bob]].forEach(([lab, x, stt]) => {
        const on = stt === "on";
        svg.appendChild(s("rect", { x, y: 16, width: 130, height: 50, rx: 10, fill: C("--bg-elev-2"), stroke: on ? C("--green") : C("--text-faint"), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: x + 65, y: 36, "text-anchor": "middle", fill: C("--text"), "font-size": 12, "font-weight": 700, text: lab }));
        svg.appendChild(s("text", { x: x + 65, y: 55, "text-anchor": "middle", fill: on ? C("--green") : C("--text-faint"), "font-size": 12, "font-weight": 700, text: on ? "● ON CALL" : "○ off" }));
      });
      const cnt = (alice === "on" ? 1 : 0) + (bob === "on" ? 1 : 0);
      const bad = cnt === 0;
      svg.appendChild(s("text", { x: 360, y: 92, "text-anchor": "middle", fill: bad ? C("--red") : C("--text-dim"), "font-size": 12, "font-weight": 700, text: "doctors on call: " + cnt + (bad ? "  ✗ invariant broken!" : "  (need ≥ 1)") }));
      [["T1 · Alice", 120, "--accent-2"], ["T2 · Bob", 160, "--cyan"]].forEach(([lab, yy, c]) => {
        svg.appendChild(s("line", { x1: 100, y1: yy, x2: 660, y2: yy, stroke: C("--border"), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: 20, y: yy + 4, fill: C(c), "font-size": 11, "font-weight": 700, text: lab }));
      });
      for (let k = 0; k <= i; k++) {
        const stp = steps[k], yy = stp.lane === 1 ? 120 : 160, x = 110 + k * (540 / Math.max(1, steps.length - 1));
        const col = stp.bad ? C("--red") : stp.ok ? C("--green") : C(stp.lane === 1 ? "--accent-2" : "--cyan");
        svg.appendChild(s("circle", { cx: x, cy: yy, r: 9, fill: col }));
      }
      dots.innerHTML = ""; steps.forEach((_, k) => dots.appendChild(h("div", { class: "sd" + (k < i ? " done" : "") + (k === i ? " on" : "") })));
    }
    function step() { if (i < steps.length - 1) { i++; const st = steps[i]; status.innerHTML = (st.bad ? "💥 <span style='color:var(--red)'>" : st.ok ? "✅ <span style='color:var(--green)'>" : "<span>") + st.txt + "</span>"; draw(); } }
    function reset(m) { if (m !== undefined) serializable = m; build(); i = -1; status.innerHTML = serializable ? "Serializable isolation will detect the conflicting premise." : "Snapshot isolation: each txn reads its own consistent snapshot."; draw(); }
    const group = h("div", { class: "btn-group" });
    const b1 = btn("Snapshot isolation", () => { reset(false); selM(); }); b1.dataset.m = "s";
    const b2 = btn("Serializable", () => { reset(true); selM(); }); b2.dataset.m = "z";
    function selM() { b1.classList.toggle("sel", !serializable); b2.classList.toggle("sel", serializable); }
    group.append(b1, b2); selM();
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [btn("▶ Step", step, "primary"), btn("↺ Reset", () => reset()), group, dots]), status,
      h("div", { class: "viz-note", html: "<b>Write skew</b>: two transactions read the same data, then update <b>different</b> rows, together breaking an invariant. Each doctor checks \"is someone else on call?\", sees yes, and goes off — leaving nobody. Snapshot isolation can't stop it (they touch different rows); only <b>serializable</b> isolation (or materializing the conflict) does." }));
    reset();
  };

  /* =========================================================
     CH7 — MVCC / snapshot isolation (versioned rows)
     ========================================================= */
  VIZ["mvcc-snapshot"] = function (root) {
    const READER = 50;
    let versions, nextTx;
    function init() { versions = [{ val: "$500", by: 10, del: null }]; nextTx = 55; }
    init();
    const W = 720, H = 250, svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function visibleTo(txid) {
      // newest version created before txid and not deleted before txid
      for (let k = versions.length - 1; k >= 0; k--) {
        const v = versions[k];
        if (v.by < txid && (v.del === null || v.del >= txid)) return k;
      }
      return -1;
    }
    function draw() {
      svg.innerHTML = "";
      svg.appendChild(s("text", { x: 20, y: 22, fill: C("--text-faint"), "font-size": 11, "font-weight": 700, text: "version history of row `balance` (newest at bottom)" }));
      const readerIdx = visibleTo(READER), currentIdx = visibleTo(nextTx + 1);
      versions.forEach((v, k) => {
        const y = 40 + k * 40, isReader = k === readerIdx, isCur = k === currentIdx;
        svg.appendChild(s("rect", { x: 200, y, width: 230, height: 32, rx: 7, fill: C("--bg-elev-2"), stroke: v.del !== null ? C("--text-faint") : C("--accent"), "stroke-width": 1.5, opacity: v.del !== null ? 0.55 : 1 }));
        svg.appendChild(s("text", { x: 214, y: y + 21, fill: C("--text"), "font-size": 12, "font-family": "var(--font-mono)", text: v.val + "   created by txn " + v.by + (v.del !== null ? ", deleted by " + v.del : "") }));
        if (isReader) { svg.appendChild(s("text", { x: 110, y: y + 21, "text-anchor": "end", fill: C("--accent-2"), "font-size": 11, "font-weight": 700, text: "Reader@50 sees ▶" })); svg.appendChild(s("rect", { x: 200, y, width: 230, height: 32, rx: 7, fill: "none", stroke: C("--accent-2"), "stroke-width": 2.5 })); }
        if (isCur) svg.appendChild(s("text", { x: 450, y: y + 21, fill: C("--green"), "font-size": 11, "font-weight": 700, text: "◀ current" }));
      });
      svg.appendChild(s("text", { x: 360, y: 40 + versions.length * 40 + 14, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 11, text: "Reader transaction 50 is long-running; writers keep committing newer versions." }));
    }
    function write() {
      const cur = versions[visibleTo(nextTx + 1)];
      const newVal = "$" + (parseInt(cur.val.slice(1)) + 100);
      versions[versions.indexOf(cur)].del = nextTx;
      versions.push({ val: newVal, by: nextTx, del: null });
      status.innerHTML = "✍️ Txn " + nextTx + " commits " + newVal + " → a NEW version. Reader@50 is unaffected: that version's <code>by=" + nextTx + " &gt; 50</code>, so it stays invisible to the reader.";
      nextTx += 5; draw();
    }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [btn("✍️ A writer commits +$100", write, "primary"), btn("↺ Reset", () => { init(); status.textContent = ""; draw(); })]), status,
      h("div", { class: "viz-note", html: "<b>MVCC</b> keeps multiple committed <b>versions</b> of each row, tagged with the transaction id that created (and later deleted) them. A reader sees only versions <b>committed before it started</b> and not yet deleted at that point. So long-running <b>Reader@50</b> keeps seeing $500 no matter how many newer versions writers commit — a stable, consistent <b>snapshot</b>, with readers never blocking writers." }));
    draw();
  };

  /* =========================================================
     CH8 — Fencing tokens vs the zombie leader
     ========================================================= */
  VIZ["fencing-tokens"] = function (root) {
    let fencing = true;
    const W = 720, H = 230, svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    const dots = h("div", { class: "step-dots" });
    let steps = [], i = -1;
    function build() {
      steps = [
        { c1: { tok: 33, st: "holds lock" }, c2: { tok: null, st: "idle" }, store: { hi: 0, last: "—" }, txt: "Client 1 acquires the lock → fencing token 33." },
        { c1: { tok: 33, st: "⏸ GC PAUSE" }, c2: { tok: null, st: "idle" }, store: { hi: 0, last: "—" }, txt: "Client 1 freezes in a long stop-the-world GC pause. Its lease quietly expires." },
        { c1: { tok: 33, st: "⏸ paused" }, c2: { tok: 34, st: "holds lock" }, store: { hi: 0, last: "—" }, txt: "Lease expired → Client 2 acquires the lock → token 34. Now there are two 'leaders'." },
        { c1: { tok: 33, st: "🧟 ZOMBIE" }, c2: { tok: 34, st: "holds lock" }, store: fencing ? { hi: 0, last: "—" } : { hi: 0, last: "—" }, txt: "Client 1 wakes up — still thinks it holds the lock! It sends a write with token 33." },
        fencing
          ? { c1: { tok: 33, st: "🧟 rejected" }, c2: { tok: 34, st: "holds lock" }, store: { hi: 33, last: "✗ rejected tok 33" }, reject: true, txt: "Storage records the highest token it's seen. Token 33 ≥ nothing newer yet, so it's accepted — but watch the next step." }
          : { c1: { tok: 33, st: "🧟 wrote!" }, c2: { tok: 34, st: "holds lock" }, store: { hi: null, last: "💥 zombie write" }, corrupt: true, txt: "No fencing: storage blindly accepts the zombie's write → 💥 corruption." },
        fencing
          ? { c1: { tok: 33, st: "🧟 stale" }, c2: { tok: 34, st: "writes" }, store: { hi: 34, last: "✓ accepted tok 34" }, ok: true, txt: "Client 2 writes with token 34. Storage now rejects ANY later write with token < 34 — so the zombie's 33 is fenced out. ✓" }
          : { c1: { tok: 33, st: "🧟" }, c2: { tok: 34, st: "writes" }, store: { hi: null, last: "💥 overwritten" }, corrupt: true, txt: "Client 2's good write may now race/clash with the zombie's — data integrity is lost." }
      ];
      if (fencing) { steps[3].store = { hi: 0, last: "—" }; }
    }
    function badge(x, label, tok, st, col) {
      svg.appendChild(s("rect", { x, y: 30, width: 150, height: 60, rx: 10, fill: C("--bg-elev-2"), stroke: col, "stroke-width": 2 }));
      svg.appendChild(s("text", { x: x + 75, y: 50, "text-anchor": "middle", fill: C("--text"), "font-size": 12, "font-weight": 700, text: label }));
      svg.appendChild(s("text", { x: x + 75, y: 68, "text-anchor": "middle", fill: col, "font-size": 11, "font-weight": 700, text: tok !== null ? "token " + tok : "no token" }));
      svg.appendChild(s("text", { x: x + 75, y: 83, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 10.5, text: st }));
    }
    function draw() {
      svg.innerHTML = "";
      const st = i >= 0 ? steps[i] : { c1: { tok: null, st: "idle" }, c2: { tok: null, st: "idle" }, store: { hi: 0, last: "—" } };
      badge(40, "Client 1", st.c1.tok, st.c1.st, st.c1.st.indexOf("🧟") >= 0 ? C("--red") : (st.c1.st.indexOf("⏸") >= 0 ? C("--amber") : C("--accent-2")));
      badge(285, "Client 2", st.c2.tok, st.c2.st, st.c2.tok ? C("--green") : C("--text-faint"));
      // storage
      const corrupt = st.corrupt;
      svg.appendChild(s("rect", { x: 530, y: 30, width: 160, height: 90, rx: 10, fill: C("--bg-elev-2"), stroke: corrupt ? C("--red") : C("--accent"), "stroke-width": 2 }));
      svg.appendChild(s("text", { x: 610, y: 50, "text-anchor": "middle", fill: corrupt ? C("--red") : C("--accent"), "font-size": 12, "font-weight": 700, text: "Storage" }));
      svg.appendChild(s("text", { x: 610, y: 72, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 11, "font-family": "var(--font-mono)", text: fencing ? "max token: " + (st.store.hi === null ? "?" : st.store.hi) : "no fencing" }));
      svg.appendChild(s("text", { x: 610, y: 92, "text-anchor": "middle", fill: st.reject ? C("--green") : corrupt ? C("--red") : C("--text"), "font-size": 10.5, text: st.store.last }));
      dots.innerHTML = ""; steps.forEach((_, k) => dots.appendChild(h("div", { class: "sd" + (k < i ? " done" : "") + (k === i ? " on" : "") })));
    }
    function step() { if (i < steps.length - 1) { i++; const st = steps[i]; status.innerHTML = (st.corrupt ? "💥 <span style='color:var(--red)'>" : st.ok ? "✅ <span style='color:var(--green)'>" : "<span>") + st.txt + "</span>"; draw(); } }
    function reset(m) { if (m !== undefined) fencing = m; build(); i = -1; status.innerHTML = fencing ? "The lock service hands out a monotonically increasing token with every grant." : "No fencing token — storage trusts whoever writes."; draw(); }
    const group = h("div", { class: "btn-group" });
    const b1 = btn("With fencing", () => { reset(true); selM(); }); b1.dataset.m = "f";
    const b2 = btn("No fencing", () => { reset(false); selM(); }); b2.dataset.m = "n";
    function selM() { b1.classList.toggle("sel", fencing); b2.classList.toggle("sel", !fencing); }
    group.append(b1, b2); selM();
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [btn("▶ Step", step, "primary"), btn("↺ Reset", () => reset()), group, dots]), status,
      h("div", { class: "viz-note", html: "A process holding a lock can <b>pause</b> (GC, VM migration) past its lease, become a <b>zombie</b>, and wake up still believing it's the leader. The fix is a <b>fencing token</b>: the lock service issues an ever-increasing number, and storage <b>rejects any write with a token lower than the highest it has seen</b>. The zombie's stale token 33 is fenced out once token 34 has been used." }));
    reset();
  };

  /* =========================================================
     CH9 — Lamport timestamps (logical clocks)
     ========================================================= */
  VIZ["lamport-clock"] = function (root) {
    const W = 720, H = 250, svg = svgRoot(W, H), x0 = 120, xW = 540;
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    const dots = h("div", { class: "step-dots" });
    // scenario: events & messages; counter = max(local, received)+1
    const script = [
      { type: "ev", node: 0, txt: "Local event on N1 → counter 0→1. Timestamp (1, N1)." },
      { type: "ev", node: 0, txt: "Another local event on N1 → counter 1→2. (2, N1)." },
      { type: "ev", node: 1, txt: "Local event on N2 → counter 0→1. (1, N2)." },
      { type: "msg", from: 0, to: 1, carries: 2, txt: "N1 sends a message to N2 carrying its clock = 2. N2 sets counter = max(1, 2)+1 = 3. The clock JUMPS forward to preserve causality." },
      { type: "ev", node: 2, txt: "Local event on N3 → counter 0→1. (1, N3)." },
      { type: "msg", from: 1, to: 2, carries: 3, txt: "N2 → N3 carrying 3. N3 sets counter = max(1, 3)+1 = 4. (4, N3)." }
    ];
    let i = -1, counters = [0, 0, 0], placed = [];
    const NODES = [["N1", 60, "--accent"], ["N2", 130, "--accent-2"], ["N3", 200, "--green"]];
    function draw() {
      svg.innerHTML = ""; addArrow(svg);
      NODES.forEach(([lab, yy, c], n) => {
        svg.appendChild(s("line", { x1: x0, y1: yy, x2: x0 + xW, y2: yy, stroke: C("--border"), "stroke-width": 2 }));
        svg.appendChild(s("rect", { x: 24, y: yy - 16, width: 78, height: 32, rx: 8, fill: C("--bg-elev-2"), stroke: C(c), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: 40, y: yy + 5, fill: C("--text"), "font-size": 12, "font-weight": 700, text: lab }));
        svg.appendChild(s("text", { x: 92, y: yy + 5, "text-anchor": "end", fill: C(c), "font-size": 15, "font-weight": 800, "font-family": "var(--font-mono)", text: counters[n] }));
      });
      placed.forEach(p => {
        if (p.msg) {
          const y1 = NODES[p.from][1], y2 = NODES[p.to][1];
          svg.appendChild(s("line", { x1: p.x, y1: y1 + (y2 > y1 ? 8 : -8), x2: p.x + 60, y2: y2 + (y2 > y1 ? -8 : 8), stroke: C("--amber"), "stroke-width": 2, "marker-end": "url(#arr)" }));
        }
        const yy = NODES[p.node][1];
        svg.appendChild(s("circle", { cx: p.x, cy: yy, r: 12, fill: p.jump ? C("--amber") : C(NODES[p.node][2]) }));
        svg.appendChild(s("text", { x: p.x, y: yy + 4, "text-anchor": "middle", fill: "#fff", "font-size": 11, "font-weight": 700, text: p.val }));
      });
      svg.appendChild(s("text", { x: x0, y: 232, fill: C("--text-faint"), "font-size": 11, text: "rule: on any event counter++,  on receive counter = max(local, msg)+1 — timestamp is (counter, nodeId)" }));
      dots.innerHTML = ""; script.forEach((_, k) => dots.appendChild(h("div", { class: "sd" + (k < i ? " done" : "") + (k === i ? " on" : "") })));
    }
    function step() {
      if (i >= script.length - 1) return;
      i++; const a = script[i], x = x0 + 40 + i * (xW - 70) / script.length;
      if (a.type === "ev") { counters[a.node]++; placed.push({ node: a.node, x, val: counters[a.node] }); }
      else { const prev = counters[a.to]; counters[a.to] = Math.max(counters[a.to], a.carries) + 1; placed.push({ node: a.to, x, val: counters[a.to], jump: true, msg: true, from: a.from, to: a.to }); }
      status.innerHTML = "<span>" + a.txt + "</span>"; draw();
    }
    function reset() { i = -1; counters = [0, 0, 0]; placed = []; status.textContent = "Each node keeps a counter. Step through events and messages."; draw(); }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [btn("▶ Step", step, "primary"), btn("↺ Reset", reset), dots]), status,
      h("div", { class: "viz-note", html: "<b>Lamport timestamps</b> give a <b>total order consistent with causality</b> using just a counter per node plus the node id as a tie-breaker. The trick: a received message carries the sender's counter, and the receiver jumps to <code>max(local, received)+1</code> (the amber events). So if event A causally happened-before B, then timestamp(A) &lt; timestamp(B). They can't, however, tell you whether two events were truly <b>concurrent</b>." }));
    reset();
  };

  /* =========================================================
     CH10 — MapReduce join algorithms
     ========================================================= */
  VIZ["join-algorithms"] = function (root) {
    let mode = "sort-merge";
    const W = 720, H = 300, svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function box(x, y, w, hh, label, col, sub) {
      svg.appendChild(s("rect", { x, y, width: w, height: hh, rx: 8, fill: C("--bg-elev-2"), stroke: col || C("--border"), "stroke-width": 1.5 }));
      svg.appendChild(s("text", { x: x + w / 2, y: y + (sub ? hh / 2 - 2 : hh / 2 + 4), "text-anchor": "middle", fill: C("--text"), "font-size": 11.5, "font-weight": 700, text: label }));
      if (sub) svg.appendChild(s("text", { x: x + w / 2, y: y + hh / 2 + 14, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 10, text: sub }));
    }
    function arrow(x1, y1, x2, y2) { svg.appendChild(s("line", { x1, y1, x2, y2, stroke: C("--text-faint"), "stroke-width": 2, "marker-end": "url(#arr)" })); }
    function render() {
      svg.innerHTML = ""; addArrow(svg);
      if (mode === "sort-merge") {
        box(20, 40, 130, 44, "Users", C("--accent"), "by user_id");
        box(20, 150, 130, 44, "Activity", C("--accent-2"), "by user_id");
        box(210, 95, 130, 44, "Map", C("--green"), "emit key=user_id");
        box(400, 60, 150, 110, "Shuffle", C("--amber"), "sort + group by key");
        box(600, 95, 100, 44, "Reduce", C("--accent"), "join sides");
        arrow(150, 62, 210, 110); arrow(150, 172, 210, 124); arrow(340, 117, 400, 115); arrow(550, 115, 600, 117);
        status.innerHTML = "<b>Sort-merge / reduce-side join:</b> map both datasets to the same join key; the <b>shuffle</b> brings all records with the same key to one reducer, which joins them. Fully general — works for any join — but pays the full shuffle cost.";
      } else if (mode === "broadcast") {
        box(20, 130, 140, 44, "Users (small)", C("--accent"), "fits in memory");
        [0, 1, 2].forEach(k => {
          box(300, 30 + k * 90, 170, 60, "Mapper " + k, C("--green"), "hash-join in RAM");
          arrow(160, 152, 300, 60 + k * 90);
          box(540, 40 + k * 90, 150, 40, "Activity chunk " + k, C("--accent-2"));
          arrow(540, 60 + k * 90, 470, 60 + k * 90);
        });
        status.innerHTML = "<b>Broadcast hash join (map-side):</b> if one side is small, load it into a hash table in <b>every mapper's memory</b>; stream the large side past it. <b>No reducer, no shuffle</b> — very fast when one input is small.";
      } else {
        [0, 1, 2].forEach(k => {
          box(40, 40 + k * 80, 150, 34, "Users P" + k, C("--accent"));
          box(40 + 0, 78 + k * 80, 150, 0, "", C("--border"));
          box(250, 40 + k * 80, 150, 34, "Activity P" + k, C("--accent-2"));
          box(470, 40 + k * 80, 150, 34, "Join P" + k, C("--green"));
          arrow(190, 57 + k * 80, 250, 57 + k * 80); arrow(400, 57 + k * 80, 470, 57 + k * 80);
        });
        status.innerHTML = "<b>Partitioned hash join (map-side):</b> if <b>both</b> inputs are already partitioned the same way by the join key, mapper k only needs partition k of each side. Cheapest of all — but requires the inputs to be co-partitioned beforehand.";
      }
    }
    const group = h("div", { class: "btn-group" });
    [["sort-merge", "Sort-merge (reduce-side)"], ["broadcast", "Broadcast hash"], ["partitioned", "Partitioned hash"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { mode = m; [...group.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); render(); }); b.dataset.m = m; group.appendChild(b);
    });
    group.children[0].classList.add("sel");
    root.append(h("div", { class: "viz-controls" }, [group]), h("div", { class: "viz-canvas-wrap" }, [svg]), status,
      h("div", { class: "viz-note", html: "Because mappers and reducers only see data <b>by key</b>, joins must be expressed as one of these patterns. The choice depends on input sizes and whether the data is already partitioned — picking the right one is what makes big-data joins tractable." }));
    render();
  };

  /* =========================================================
     CH11 — Stream window types
     ========================================================= */
  VIZ["stream-windows"] = function (root) {
    let kind = "tumbling", size = 3;
    const W = 720, H = 170, x0 = 50, xW = 630, y = 110, TMAX = 12;
    const svg = svgRoot(W, H);
    const evTimes = [0.5, 1.2, 2.1, 3.4, 3.8, 5.0, 6.2, 6.5, 9.1, 9.6, 10.2, 11.3];
    const tx = v => x0 + (v / TMAX) * xW;
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function windows() {
      const wins = [];
      if (kind === "tumbling") for (let t = 0; t < TMAX; t += size) wins.push([t, Math.min(TMAX, t + size)]);
      else if (kind === "hopping") for (let t = 0; t + size <= TMAX + 0.001; t += Math.max(1, Math.round(size / 2))) wins.push([t, t + size]);
      else if (kind === "sliding") evTimes.forEach(e => wins.push([Math.max(0, e - size / 2), Math.min(TMAX, e + size / 2)]));
      else { // session: gap-based
        let start = evTimes[0], prev = evTimes[0];
        for (let k = 1; k < evTimes.length; k++) { if (evTimes[k] - prev > size) { wins.push([start - 0.2, prev + 0.2]); start = evTimes[k]; } prev = evTimes[k]; }
        wins.push([start - 0.2, prev + 0.2]);
      }
      return wins;
    }
    function draw() {
      svg.innerHTML = "";
      const wins = windows();
      wins.forEach((w, k) => {
        const col = ["--accent", "--accent-2", "--green", "--amber", "--cyan", "--pink"][k % 6];
        svg.appendChild(s("rect", { x: tx(w[0]), y: 30, width: Math.max(2, tx(w[1]) - tx(w[0])), height: 70, rx: 5, fill: C(col), opacity: kind === "sliding" ? 0.08 : 0.16, stroke: C(col), "stroke-width": 1 }));
      });
      svg.appendChild(s("line", { x1: x0, y1: y, x2: x0 + xW, y2: y, stroke: C("--border"), "stroke-width": 2 }));
      for (let t = 0; t <= TMAX; t += 1) { svg.appendChild(s("line", { x1: tx(t), y1: y - 3, x2: tx(t), y2: y + 3, stroke: C("--text-faint") })); svg.appendChild(s("text", { x: tx(t), y: y + 18, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 9, text: t })); }
      evTimes.forEach(e => { svg.appendChild(s("circle", { cx: tx(e), cy: y, r: 6, fill: C("--text"), stroke: C("--bg"), "stroke-width": 1.5 })); });
      svg.appendChild(s("text", { x: x0, y: 22, fill: C("--text-faint"), "font-size": 11, "font-weight": 700, text: wins.length + " " + kind + " window" + (wins.length > 1 ? "s" : "") }));
    }
    const group = h("div", { class: "btn-group" });
    [["tumbling", "Tumbling"], ["hopping", "Hopping"], ["sliding", "Sliding"], ["session", "Session"]].forEach(([m, lab]) => {
      const b = btn(lab, () => { kind = m; [...group.children].forEach(c => c.classList.toggle("sel", c.dataset.m === m)); setNote(); draw(); }); b.dataset.m = m; group.appendChild(b);
    });
    group.children[0].classList.add("sel");
    const valSpan = h("span", { class: "val", text: size });
    const slider = h("input", { type: "range", min: 1, max: 5, value: size });
    slider.addEventListener("input", () => { size = +slider.value; valSpan.textContent = size; setNote(); draw(); });
    const sliderRow = h("div", { class: "slider-row" }, [h("label", { text: "Size / gap" }), slider, valSpan]);
    function setNote() {
      const notes = {
        tumbling: "<b>Tumbling:</b> fixed-length, <b>non-overlapping</b> buckets. Every event belongs to exactly one window. (e.g. per-minute counts.)",
        hopping: "<b>Hopping:</b> fixed length but <b>overlapping</b> (the hop is smaller than the size), so an event can land in several windows. (e.g. a 5-min average updated every minute.)",
        sliding: "<b>Sliding:</b> a window centred on each event — groups all events within an interval of <b>each other</b>, not fixed clock boundaries.",
        session: "<b>Session:</b> no fixed length — a window groups a burst of activity and closes after a <b>gap</b> of inactivity. Great for per-user sessions."
      };
      status.innerHTML = notes[kind];
    }
    root.append(h("div", { class: "viz-controls" }, [group, sliderRow]), h("div", { class: "viz-canvas-wrap" }, [svg]), status,
      h("div", { class: "viz-note", html: "Stream aggregation happens over <b>windows</b>. The same stream of events groups very differently depending on the window type — drag the slider to change the window size (or the session gap) and watch the buckets redraw." }));
    setNote(); draw();
  };

  /* =========================================================
     CH12 — Lambda architecture vs the unified log (kappa)
     ========================================================= */
  VIZ["lambda-architecture"] = function (root) {
    const t = timers();
    let mode = "log";
    const W = 720, H = 300, svg = svgRoot(W, H);
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function box(x, y, w, hh, label, col, sub) {
      const g = s("g");
      g.appendChild(s("rect", { x, y, width: w, height: hh, rx: 9, fill: C("--bg-elev-2"), stroke: col || C("--border"), "stroke-width": 2 }));
      g.appendChild(s("text", { x: x + w / 2, y: y + (sub ? hh / 2 - 2 : hh / 2 + 4), "text-anchor": "middle", fill: C("--text"), "font-size": 11.5, "font-weight": 700, text: label }));
      if (sub) g.appendChild(s("text", { x: x + w / 2, y: y + hh / 2 + 14, "text-anchor": "middle", fill: C("--text-faint"), "font-size": 9.5, text: sub }));
      svg.appendChild(g); return { x, y, w, hh, cx: x + w / 2, cy: y + hh / 2 };
    }
    function arrow(a, b, col) { svg.appendChild(s("line", { x1: a.x + a.w, y1: a.cy, x2: b.x, y2: b.cy, stroke: col || C("--text-faint"), "stroke-width": 2, "marker-end": "url(#arr)" })); }
    let nodes = {};
    function render() {
      svg.innerHTML = ""; addArrow(svg);
      if (mode === "lambda") {
        nodes.src = box(20, 120, 110, 50, "Events", C("--accent-2"));
        nodes.batch = box(230, 40, 180, 50, "Batch layer", C("--accent"), "recompute from scratch");
        nodes.speed = box(230, 200, 180, 50, "Speed layer", C("--amber"), "fast, approximate");
        nodes.bview = box(470, 40, 120, 50, "Batch views", C("--accent"));
        nodes.sview = box(470, 200, 120, 50, "Realtime views", C("--amber"));
        nodes.serve = box(620, 120, 80, 50, "Serving", C("--green"), "merge");
        arrow(nodes.src, nodes.batch); arrow(nodes.src, nodes.speed);
        arrow(nodes.batch, nodes.bview); arrow(nodes.speed, nodes.sview);
        arrow(nodes.bview, nodes.serve, C("--accent")); arrow(nodes.sview, nodes.serve, C("--amber"));
        status.innerHTML = "<b>Lambda architecture:</b> run a slow-but-accurate <b>batch layer</b> and a fast-but-approximate <b>speed layer</b> in parallel, then merge at read time. Powerful, but you maintain the <b>same logic twice</b> in two systems — a real operational burden.";
      } else {
        nodes.src = box(20, 120, 110, 50, "Events", C("--accent-2"));
        nodes.log = box(200, 110, 150, 70, "Ordered log", C("--accent"), "single source of truth");
        nodes.proc = box(410, 120, 120, 50, "Stream processor", C("--green"));
        nodes.idx = box(590, 30, 110, 40, "Search index", C("--accent"));
        nodes.cache = box(590, 110, 110, 40, "Cache", C("--accent"));
        nodes.olap = box(590, 190, 110, 40, "Warehouse", C("--accent"));
        arrow(nodes.src, nodes.log); arrow(nodes.log, nodes.proc);
        [nodes.idx, nodes.cache, nodes.olap].forEach(n => svg.appendChild(s("line", { x1: nodes.proc.x + nodes.proc.w, y1: nodes.proc.cy, x2: n.x, y2: n.cy, stroke: C("--text-faint"), "stroke-width": 2, "marker-end": "url(#arr)" })));
        status.innerHTML = "<b>Unified log (kappa / \"unbundled database\"):</b> all writes go through <b>one ordered log</b>; every derived view is built by the same stream processor consuming that log. One code path, and you can <b>rebuild any view by replaying</b> the log — Kleppmann's preferred direction.";
      }
    }
    function flow() {
      const path = mode === "lambda" ? [nodes.src, nodes.batch, nodes.bview, nodes.serve] : [nodes.src, nodes.log, nodes.proc, nodes.idx];
      let k = 0;
      const pulse = s("circle", { r: 7, fill: C("--green") }); svg.appendChild(pulse);
      const move = () => {
        if (k >= path.length) { pulse.remove(); return; }
        pulse.setAttribute("cx", path[k].cx); pulse.setAttribute("cy", path[k].cy);
        k++; t.set(move, 500);
      };
      move();
    }
    const group = h("div", { class: "btn-group" });
    const b1 = btn("Unified log (kappa)", () => { mode = "log"; selM(); render(); }); b1.dataset.m = "log";
    const b2 = btn("Lambda", () => { mode = "lambda"; selM(); render(); }); b2.dataset.m = "lambda";
    function selM() { b1.classList.toggle("sel", mode === "log"); b2.classList.toggle("sel", mode === "lambda"); }
    group.append(b1, b2); selM();
    root.append(h("div", { class: "viz-controls" }, [group, btn("▶ Ingest an event", flow, "primary")]), h("div", { class: "viz-canvas-wrap" }, [svg]), status,
      h("div", { class: "viz-note", html: "Two ways to combine specialized systems into one architecture. The book critiques <b>Lambda</b>'s duplicated logic and favors treating an <b>ordered log as the source of truth</b>, with every index, cache, and warehouse as a <b>derived view</b> that can be rebuilt by replaying the log — the heart of \"unbundling the database.\"" }));
    render();
  };

  /* =========================================================
     CH2 — Query playground: SQL vs Cypher over one dataset
     ========================================================= */
  VIZ["query-playground"] = function (root) {
    let lang = "cypher", qid = "emigrate", ran = false;
    const within = { Idaho: "USA", USA: "NorthAmerica", Beaune: "France", France: "Europe", London: "England", England: "Europe", Tokyo: "Japan", Japan: "Asia" };
    const people = [
      { name: "Lucy", born: "Idaho", lives: "London" },
      { name: "Alain", born: "Beaune", lives: "Idaho" },
      { name: "Bob", born: "London", lives: "London" },
      { name: "Mei", born: "Tokyo", lives: "London" }
    ];
    function chain(place) { const out = [place]; let p = place; while (within[p]) { p = within[p]; out.push(p); } return out; }
    function inRegion(place, region) { return chain(place).includes(region); }
    const queries = {
      emigrate: {
        label: "Emigrated US → Europe",
        cypher: "MATCH (p)-[:BORN_IN]->()-[:WITHIN*0..]->(us {name:'USA'}),\n      (p)-[:LIVES_IN]->()-[:WITHIN*0..]->(eu {name:'Europe'})\nRETURN p.name",
        sql: "SELECT p.name FROM people p\nWHERE within_recursive(p.born_in)  @> 'USA'\n  AND within_recursive(p.lives_in) @> 'Europe';",
        note: "In Cypher this is a fixed-length pattern. In SQL the <code>WITHIN*</code> traversal needs a <b>recursive CTE</b> (here hidden behind a helper) — graph queries get much harder in SQL as the path grows.",
        run: () => people.filter(p => inRegion(p.born, "USA") && inRegion(p.lives, "Europe")).map(p => p.name)
      },
      london: {
        label: "Living in London",
        cypher: "MATCH (p)-[:LIVES_IN]->(:Location {name:'London'})\nRETURN p.name",
        sql: "SELECT name FROM people\nWHERE lives_in = 'London';",
        note: "A direct relationship — both languages express it easily. The graph shines only when traversals are <b>variable-length</b>.",
        run: () => people.filter(p => p.lives === "London").map(p => p.name)
      },
      bornEurope: {
        label: "Born anywhere in Europe",
        cypher: "MATCH (p)-[:BORN_IN]->()-[:WITHIN*0..]->(:Location {name:'Europe'})\nRETURN p.name",
        sql: "WITH RECURSIVE in_europe(loc) AS (\n  SELECT 'Europe'\n  UNION SELECT name FROM places, in_europe\n   WHERE places.within = in_europe.loc)\nSELECT name FROM people\nWHERE born_in IN (SELECT loc FROM in_europe);",
        note: "Here the SQL <b>recursive CTE</b> is fully visible — it walks the <code>within</code> hierarchy upward. The Cypher <code>WITHIN*0..</code> does the same in a few characters.",
        run: () => people.filter(p => inRegion(p.born, "Europe")).map(p => p.name)
      }
    };
    const codeEl = h("pre", { style: { margin: "12px 0 0", maxHeight: "200px" } });
    const codeInner = h("code", { style: { fontSize: "12.5px" } });
    codeEl.appendChild(codeInner);
    const noteEl = h("div", { class: "viz-note" });
    const resultEl = h("div", { style: { marginTop: "14px" } });
    function renderCode() {
      const q = queries[qid];
      codeInner.textContent = (lang === "cypher" ? q.cypher : q.sql);
      noteEl.innerHTML = q.note;
      resultEl.innerHTML = ran ? "" : "<div class='viz-note' style='margin-top:14px'>Pick a question, choose a language, then ▶ Run.</div>";
      if (ran) drawResults();
    }
    function drawResults() {
      const q = queries[qid], hits = q.run();
      resultEl.innerHTML = "";
      resultEl.appendChild(h("div", { style: { fontSize: "12px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: "var(--text-faint)", marginBottom: "8px" }, text: hits.length + " row" + (hits.length === 1 ? "" : "s") + " returned" }));
      const grid = h("div", { style: { display: "flex", flexWrap: "wrap", gap: "8px" } });
      people.forEach(p => {
        const hit = hits.includes(p.name);
        grid.appendChild(h("div", { style: { padding: "8px 12px", borderRadius: "9px", border: "1px solid " + (hit ? "var(--green)" : "var(--border)"), background: hit ? "color-mix(in srgb, var(--green) 14%, transparent)" : "var(--bg-elev-2)", opacity: hit ? "1" : "0.5", fontSize: "12.5px" } }, [
          h("b", { text: p.name }),
          h("span", { style: { color: "var(--text-faint)" }, text: "  born " + p.born + " · lives " + p.lives })
        ]));
      });
      resultEl.appendChild(grid);
    }
    const qGroup = h("div", { class: "btn-group" });
    Object.keys(queries).forEach(k => { const b = btn(queries[k].label, () => { qid = k; ran = false; [...qGroup.children].forEach(c => c.classList.toggle("sel", c.dataset.q === k)); renderCode(); }); b.dataset.q = k; qGroup.appendChild(b); });
    qGroup.children[0].classList.add("sel");
    const lGroup = h("div", { class: "btn-group" });
    const bc = btn("Cypher (graph)", () => { lang = "cypher"; selL(); renderCode(); }); bc.dataset.l = "cypher";
    const bs = btn("SQL (relational)", () => { lang = "sql"; selL(); renderCode(); }); bs.dataset.l = "sql";
    function selL() { bc.classList.toggle("sel", lang === "cypher"); bs.classList.toggle("sel", lang === "sql"); }
    lGroup.append(bc, bs); selL();
    root.append(
      h("div", { class: "viz-controls" }, [qGroup]),
      h("div", { class: "viz-controls" }, [lGroup, btn("▶ Run query", () => { ran = true; renderCode(); }, "primary")]),
      codeEl, noteEl, resultEl,
      h("div", { class: "viz-note", html: "The same question in a <b>graph</b> language (Cypher) and the <b>relational</b> one (SQL), over one dataset of people and a <code>within</code> place-hierarchy. Notice how a variable-length traversal (<code>WITHIN*</code>) is trivial in Cypher but needs a <b>recursive CTE</b> in SQL — the practical reason graph databases exist." }));
    renderCode();
  };

  /* =========================================================
     CH10 — Pregel / PageRank (bulk synchronous parallel)
     ========================================================= */
  VIZ["pregel-pagerank"] = function (root) {
    const W = 460, H = 320, svg = svgRoot(W, H);
    const nodes = [
      { id: "A", x: 110, y: 80 }, { id: "B", x: 340, y: 70 },
      { id: "C", x: 380, y: 230 }, { id: "D", x: 150, y: 250 }, { id: "E", x: 240, y: 160 }
    ];
    const edges = [["A", "B"], ["A", "E"], ["B", "C"], ["C", "E"], ["D", "A"], ["D", "E"], ["E", "B"]];
    const N = nodes.length, d = 0.85;
    const byId = {}; nodes.forEach(n => byId[n.id] = n);
    const out = {}; nodes.forEach(n => out[n.id] = edges.filter(e => e[0] === n.id).map(e => e[1]));
    let rank, superstep;
    function init() { rank = {}; nodes.forEach(n => rank[n.id] = 1 / N); superstep = 0; }
    init();
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function draw(msgs) {
      svg.innerHTML = ""; addArrow(svg);
      edges.forEach(([a, b]) => { const p = byId[a], q = byId[b]; svg.appendChild(s("line", { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: C("--border"), "stroke-width": 1.5, "marker-end": "url(#arr)" })); });
      (msgs || []).forEach(m => { const p = byId[m.from], q = byId[m.to]; svg.appendChild(s("line", { x1: p.x, y1: p.y, x2: q.x, y2: q.y, stroke: C("--amber"), "stroke-width": 2.5, "marker-end": "url(#arr)" })); });
      nodes.forEach(n => {
        const r = 14 + rank[n.id] * 80;
        svg.appendChild(s("circle", { cx: n.x, cy: n.y, r, fill: C("--accent"), opacity: 0.18 + rank[n.id] * 1.4 }));
        svg.appendChild(s("circle", { cx: n.x, cy: n.y, r, fill: "none", stroke: C("--accent"), "stroke-width": 2 }));
        svg.appendChild(s("text", { x: n.x, y: n.y - 2, "text-anchor": "middle", fill: C("--text"), "font-size": 13, "font-weight": 700, text: n.id }));
        svg.appendChild(s("text", { x: n.x, y: n.y + 12, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 10, "font-family": "var(--font-mono)", text: rank[n.id].toFixed(3) }));
      });
      svg.appendChild(s("text", { x: 14, y: 24, fill: C("--accent-2"), "font-size": 12, "font-weight": 700, text: "superstep " + superstep }));
    }
    function step() {
      const msgs = [];
      const incoming = {}; nodes.forEach(n => incoming[n.id] = 0);
      nodes.forEach(n => { const dests = out[n.id]; if (dests.length) dests.forEach(t => { incoming[t] += rank[n.id] / dests.length; msgs.push({ from: n.id, to: t }); }); });
      const newRank = {}; nodes.forEach(n => newRank[n.id] = (1 - d) / N + d * incoming[n.id]);
      // re-normalize lost rank from dangling (none here, but keep stable)
      rank = newRank; superstep++;
      const top = nodes.slice().sort((a, b) => rank[b.id] - rank[a.id])[0];
      status.innerHTML = "Superstep <b>" + superstep + "</b>: every vertex sent its rank ÷ out-degree along its edges (amber), then recomputed rank = (1−d)/N + d·Σ(incoming). Leader so far: <b>" + top.id + "</b> (" + rank[top.id].toFixed(3) + ").";
      draw(msgs);
    }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls center" }, [btn("▶ Run a superstep", step, "primary"), btn("↺ Reset", () => { init(); status.textContent = "Every vertex starts with rank 1/N = " + (1 / N).toFixed(3) + "."; draw(); })]),
      status,
      h("div", { class: "viz-note", html: "Iterative graph algorithms like <b>PageRank</b> use the <b>Pregel / bulk-synchronous-parallel</b> model: in each <b>superstep</b>, every vertex reads the messages sent to it last round, updates its state, and sends new messages along its edges. The framework barrier-syncs between supersteps. Circle size = rank — step a few times and watch the ranks <b>converge</b> on the well-connected vertices." }));
    status.textContent = "Every vertex starts with rank 1/N = " + (1 / N).toFixed(3) + "."; draw();
  };

  /* =========================================================
     CH11 — Change Data Capture pipeline
     ========================================================= */
  VIZ["cdc-pipeline"] = function (root) {
    const t = timers();
    const W = 720, H = 250, svg = svgRoot(W, H);
    const rows = { 42: "Anna" };
    const derived = { index: {}, cache: {}, warehouse: {} };
    let logLen = 0, busy = false;
    const status = h("div", { class: "viz-note", style: { minHeight: "22px", fontWeight: 600 } });
    function box(x, y, w, hh, title, col) {
      svg.appendChild(s("rect", { x, y, width: w, height: hh, rx: 10, fill: C("--bg-elev-2"), stroke: col, "stroke-width": 2 }));
      svg.appendChild(s("text", { x: x + w / 2, y: y + 18, "text-anchor": "middle", fill: col, "font-size": 11.5, "font-weight": 700, text: title }));
    }
    function stateLine(obj) { const ks = Object.keys(obj); return ks.length ? ks.map(k => k + ":" + obj[k]).join(", ") : "(empty)"; }
    function draw(pulse) {
      svg.innerHTML = ""; addArrow(svg);
      box(20, 90, 130, 70, "Source DB", C("--accent-2"));
      svg.appendChild(s("text", { x: 85, y: 130, "text-anchor": "middle", fill: C("--text"), "font-size": 11, "font-family": "var(--font-mono)", text: stateLine(rows) }));
      box(210, 90, 150, 70, "Change log (Kafka)", C("--accent"));
      svg.appendChild(s("text", { x: 285, y: 130, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 11, "font-family": "var(--font-mono)", text: logLen + " events" }));
      const dv = [["Search index", "index", 20], ["Cache", "cache", 95], ["Warehouse", "warehouse", 170]];
      dv.forEach(([title, key, y]) => {
        box(540, y, 160, 60, title, C("--green"));
        svg.appendChild(s("text", { x: 620, y: y + 40, "text-anchor": "middle", fill: C("--text"), "font-size": 11, "font-family": "var(--font-mono)", text: stateLine(derived[key]) }));
      });
      // arrows
      svg.appendChild(s("line", { x1: 150, y1: 125, x2: 210, y2: 125, stroke: C("--text-faint"), "stroke-width": 2, "marker-end": "url(#arr)" }));
      dv.forEach(([, , y]) => svg.appendChild(s("line", { x1: 360, y1: 125, x2: 540, y2: y + 30, stroke: C("--text-faint"), "stroke-width": 2, "marker-end": "url(#arr)" })));
      if (pulse) { svg.appendChild(s("circle", { cx: pulse.x, cy: pulse.y, r: 8, fill: C("--amber") })); }
    }
    function flow(label, apply) {
      if (busy) return; busy = true;
      logLen++;
      status.innerHTML = "✍️ " + label + " → appended to the change log…";
      draw({ x: 180, y: 125 });
      t.set(() => {
        status.innerHTML = "📡 Consumers read the event and update every derived view…";
        draw({ x: 450, y: 125 });
        t.set(() => { apply(); status.innerHTML = "✅ All derived systems now reflect the change — one source of truth, many views kept in sync."; draw(); busy = false; }, 700);
      }, 700);
    }
    root.append(h("div", { class: "viz-canvas-wrap" }, [svg]),
      h("div", { class: "viz-controls" }, [
        btn("✍️ Insert car 42", () => flow("INSERT car 42 = 'Anna'", () => { derived.index[42] = "Anna"; derived.cache[42] = "Anna"; derived.warehouse[42] = "Anna"; }), "primary"),
        btn("✏️ Update 42 → 'Bo'", () => flow("UPDATE car 42 = 'Bo'", () => { rows[42] = "Bo"; derived.index[42] = "Bo"; derived.cache[42] = "Bo"; derived.warehouse[42] = "Bo"; })),
        btn("🗑️ Delete 42", () => flow("DELETE car 42", () => { delete rows[42]; delete derived.index[42]; delete derived.cache[42]; delete derived.warehouse[42]; })),
        btn("↺ Reset", () => { rows[42] = "Anna"; derived.index = {}; derived.cache = {}; derived.warehouse = {}; logLen = 0; status.textContent = "The derived views start empty; replay the log to fill them."; draw(); })
      ]), status,
      h("div", { class: "viz-note", html: "<b>Change Data Capture</b> turns every write to the source database into an ordered <b>event</b> on a log. Each derived system (search index, cache, warehouse) <b>subscribes</b> and applies the same events in the same order, so they all stay consistent with the one source of truth — and a brand-new consumer can rebuild its view by <b>replaying</b> the log from the start." }));
    status.textContent = "The derived views start empty; replay the log to fill them."; draw();
  };

  /* =========================================================
     Quiz / knowledge check (data-driven; called by app.js)
     ========================================================= */
  VIZ.quiz = function (root, data, title) {
    if (!data || !data.length) return;
    let i = 0; const chosen = new Array(data.length).fill(-1);
    const fillBar = h("div", { class: "qp-fill" });
    const count = h("span", { class: "qp-count" });
    const prog = h("div", { class: "quiz-progress" }, [count, h("div", { class: "qp-track" }, [fillBar])]);
    const body = h("div", { class: "quiz-body" });
    const head = h("div", { class: "quiz-head" }, [
      h("div", { class: "quiz-icon", html: "🧠" }),
      h("div", {}, [h("h4", { text: title || "Test yourself" }), h("div", { class: "quiz-sub", text: data.length + " quick questions · instant feedback" })]),
      prog
    ]);
    const wrap = h("div", { class: "quiz" }, [head, body]);
    function setProg() { count.textContent = Math.min(i + 1, data.length) + " / " + data.length; fillBar.style.width = (chosen.filter(c => c >= 0).length / data.length * 100) + "%"; }
    function renderQ() {
      const q = data[i]; body.innerHTML = "";
      const optsWrap = h("div", { class: "quiz-options" });
      const explain = h("div", {});
      const next = btn(i === data.length - 1 ? "See score →" : "Next question →", () => { if (chosen[i] < 0) return; i++; if (i >= data.length) renderResult(); else renderQ(); }, "primary");
      next.disabled = true;
      function pick(idx, opts) {
        if (chosen[i] >= 0) return; chosen[i] = idx; setProg();
        opts.forEach((b, k) => { b.disabled = true; if (k === q.answer) { b.classList.add("correct"); b.querySelector(".opt-mark").textContent = "✓"; } else if (k === idx) { b.classList.add("wrong"); b.querySelector(".opt-mark").textContent = "✗"; } });
        const right = idx === q.answer;
        explain.innerHTML = "";
        explain.appendChild(h("div", { class: "quiz-explain " + (right ? "right" : "wrong-ans"), html: (right ? "<b>Correct.</b> " : "<b>Not quite.</b> ") + q.explain }));
        next.disabled = false;
      }
      const opts = q.options.map((opt, idx) => h("button", { class: "quiz-opt", onclick: () => pick(idx, opts) },
        [h("span", { class: "opt-key", text: String.fromCharCode(65 + idx) }), h("span", { text: opt }), h("span", { class: "opt-mark" })]));
      body.append(h("div", { class: "quiz-qnum", text: "Question " + (i + 1) }), h("div", { class: "quiz-q", text: q.q }), optsWrap, explain, h("div", { class: "quiz-foot" }, [next]));
      opts.forEach(o => optsWrap.appendChild(o));
      setProg();
    }
    function renderResult() {
      const score = chosen.reduce((a, c, k) => a + (c === data[k].answer ? 1 : 0), 0);
      const p = Math.round(score / data.length * 100);
      const msg = p === 100 ? "Perfect — you've mastered this chapter! 🏆" : p >= 67 ? "Great work — solid understanding. 👏" : p >= 34 ? "Good start — revisit the deep dives above. 📖" : "Worth another read-through — you've got this. 💪";
      const bar = h("div", { class: "qr-bar" }); chosen.forEach((c, k) => bar.appendChild(h("i", { class: c === data[k].answer ? "hit" : "miss" })));
      body.innerHTML = "";
      body.appendChild(h("div", { class: "quiz-result" }, [
        h("div", { class: "qr-score", text: score + " / " + data.length }), bar, h("div", { class: "qr-msg", text: msg }),
        h("div", { class: "quiz-foot", style: { justifyContent: "center" } }, [btn("↺ Try again", () => { i = 0; chosen.fill(-1); renderQ(); }, "primary")])
      ]));
      count.textContent = data.length + " / " + data.length; fillBar.style.width = "100%";
    }
    root.appendChild(wrap); renderQ();
  };

  /* =========================================================
     Flashcards (data-driven; called by app.js)
     ========================================================= */
  VIZ.flashcards = function (root, cards) {
    if (!cards || !cards.length) return;
    const grid = h("div", { class: "flashcard-grid" });
    cards.forEach(c => {
      const card = h("button", { class: "flashcard" }, [
        h("div", { class: "fc-inner" }, [
          h("div", { class: "fc-face fc-front" }, [h("div", { class: "fc-term", html: c.front }), h("div", { class: "fc-hint", text: "click to flip" })]),
          h("div", { class: "fc-face fc-back" }, [h("div", { class: "fc-def", html: c.back })])
        ])
      ]);
      card.addEventListener("click", () => card.classList.toggle("flipped"));
      grid.appendChild(card);
    });
    root.appendChild(grid);
  };

  /* =========================================================
     Glossary page (called by app.js)
     ========================================================= */
  VIZ.glossary = function (root, onGo) {
    const terms = (BOOK.glossary || []).slice().sort((a, b) => a.term.localeCompare(b.term));
    let letter = null, q = "";
    const search = h("input", { id: "glossarySearch", type: "search", placeholder: "Filter " + terms.length + " terms…", autocomplete: "off" });
    const alpha = h("div", { class: "glossary-alpha" });
    const list = h("div", { class: "glossary-list" });
    const present = new Set(terms.map(t => t.term[0].toUpperCase()));
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(L => {
      const b = h("button", { text: L, onclick: () => { letter = letter === L ? null : L; q = ""; search.value = ""; sel(); render(); } });
      if (!present.has(L)) b.disabled = true; b.dataset.l = L; alpha.appendChild(b);
    });
    function sel() { [...alpha.children].forEach(c => c.style.background = c.dataset.l === letter ? "var(--accent-glow)" : ""); }
    const chLabel = id => { const c = BOOK.chapters.find(x => x.id === id); return c ? "Ch " + c.num : ""; };
    function render() {
      const f = terms.filter(t => (!letter || t.term[0].toUpperCase() === letter) && (!q || t.term.toLowerCase().includes(q) || t.def.toLowerCase().includes(q)));
      list.innerHTML = "";
      if (!f.length) { list.appendChild(h("div", { class: "gl-empty", text: "No terms match." })); return; }
      f.forEach(t => {
        const chip = h("span", { class: "gl-ch", text: chLabel(t.ch), title: "Go to chapter" });
        chip.addEventListener("click", () => onGo && onGo(t.ch));
        list.appendChild(h("div", { class: "gl-term" }, [h("h4", {}, [document.createTextNode(t.term), chip]), h("p", { html: t.def })]));
      });
    }
    search.addEventListener("input", () => { q = search.value.trim().toLowerCase(); letter = null; sel(); render(); });
    root.append(h("div", { class: "glossary-controls" }, [search]), alpha, list);
    render();
  };

  /* =========================================================
     Concept map (home; called by app.js)
     ========================================================= */
  VIZ.conceptMap = function (root, onGo) {
    const W = 720, H = 420, svg = svgRoot(W, H);
    const parts = [["I", ["ch1", "ch2", "ch3", "ch4"], "--accent"], ["II", ["ch5", "ch6", "ch7", "ch8", "ch9"], "--accent-2"], ["III", ["ch10", "ch11", "ch12"], "--green"]];
    const colX = [140, 360, 580], node = {};
    parts.forEach((p, ci) => p[1].forEach((id, ri) => node[id] = { x: colX[ci], y: 70 + ri * 70, c: p[2] }));
    const links = [["ch1", "ch5"], ["ch2", "ch3"], ["ch3", "ch4"], ["ch5", "ch6"], ["ch6", "ch7"], ["ch7", "ch8"], ["ch8", "ch9"], ["ch9", "ch10"], ["ch5", "ch11"], ["ch10", "ch11"], ["ch11", "ch12"], ["ch9", "ch12"]];
    links.forEach(l => { const A = node[l[0]], B = node[l[1]]; svg.appendChild(s("path", { d: "M" + A.x + " " + A.y + " C " + ((A.x + B.x) / 2) + " " + A.y + ", " + ((A.x + B.x) / 2) + " " + B.y + ", " + B.x + " " + B.y, fill: "none", stroke: C("--border"), "stroke-width": 1.5 })); });
    parts.forEach((p, ci) => svg.appendChild(s("text", { x: colX[ci], y: 34, "text-anchor": "middle", fill: C(p[2]), "font-size": 12, "font-weight": 700, text: "Part " + p[0] })));
    Object.keys(node).forEach(id => {
      const n = node[id], ch = BOOK.chapters.find(c => c.id === id);
      const g = s("g", { class: "cm-node" }); g.style.cursor = "pointer";
      g.appendChild(s("rect", { x: n.x - 60, y: n.y - 20, width: 120, height: 40, rx: 9, fill: C("--bg-elev-2"), stroke: C(n.c), "stroke-width": 2 }));
      g.appendChild(s("text", { x: n.x, y: n.y - 3, "text-anchor": "middle", fill: C(n.c), "font-size": 11, "font-weight": 700, text: "Ch " + ch.num }));
      g.appendChild(s("text", { x: n.x, y: n.y + 12, "text-anchor": "middle", fill: C("--text-dim"), "font-size": 8.5, text: (ch.short || ch.title).slice(0, 20) }));
      g.addEventListener("click", () => onGo && onGo(id));
      g.addEventListener("mouseenter", () => g.querySelector("rect").setAttribute("fill", C("--bg-elev")));
      g.addEventListener("mouseleave", () => g.querySelector("rect").setAttribute("fill", C("--bg-elev-2")));
      svg.appendChild(g);
    });
    root.append(h("div", { class: "cm-svg-wrap" }, [svg]), h("div", { class: "cm-hint", text: "Click any chapter to jump in. Lines trace how the ideas build on one another." }));
  };

  window.VIZ = VIZ;
})();
