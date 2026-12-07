/* Triad Map v2 (a section of the app) · the teacher's sheet: three strings at a time, up the whole neck. Uses GR (engine.js) and GR.T (triad.js). */
GG.section('triads', function (root, app) {
  const G = window.GR, T = G.T;
  if (!T.TQ.sus4) T.TQ.sus4 = { iv: [0, 5, 7], lab: ['R', '4', '5'], sym: 'sus4', name: 'sus4', steps: [0, 3, 4] };
  const $ = s => root.querySelector(s);
  const esc = G.esc;
  const mq = window.matchMedia('(max-width: 599px)');
  const narrow = () => mq.matches;

  /* ---------------- state ---------------- */
  const SIX = ['d6', 'e6', 'dd6', 'dc6', 'db6'], SEVEN = ['b7', 'a7'];
  const DEF = { root: 11, mode: 'aeolian', inst: 'seven', six: 'd6', seven: 'b7', lab: 'tone', view: 'one', set: 'S1', range: '15' };
  const SKEY = 'grimoire-triad-sheet-v2';
  const S = Object.assign({}, DEF, { d: 0, q: 'min' });
  try { const sv = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (sv) Object.keys(DEF).forEach(k => { if (sv[k] !== undefined) S[k] = sv[k]; }); } catch (e) {}
  const SHARE = { root: 'root', mode: 'mode', inst: 'inst', six: 'six', seven: 'seven' };   /* the app's settings (GG): key, scale, guitar, tunings */
  app.load(S, SHARE);
  const VALID = { inst: ['six', 'seven'], six: SIX, seven: SEVEN, lab: ['tone', 'note'], view: ['one', 'key'], range: ['15', '24'] };
  Object.keys(VALID).forEach(k => { if (VALID[k].indexOf(S[k]) < 0) S[k] = DEF[k]; });
  if (!(Number.isInteger(S.root) && S.root >= 0 && S.root < 12)) S.root = DEF.root;
  if (!G.MODE[S.mode]) S.mode = DEF.mode;
  if (!/^S[1-5]$/.test(String(S.set))) S.set = DEF.set;
  function save() { try { const o = {}; Object.keys(DEF).forEach(k => { o[k] = S[k]; }); localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) {} }

  const QN = [['maj', 'Maj'], ['min', 'Min'], ['dim', 'Dim'], ['aug', 'Aug'], ['sus', 'Sus2'], ['sus4', 'Sus4']];
  const QWORD = { maj: 'Major', min: 'Minor', dim: 'Diminished', aug: 'Augmented', sus: 'Sus2', sus4: 'Sus4', 'maj♭5': 'Major ♭5', 'sus2♭5': 'Sus2 ♭5' };
  const INV = ['Root pos.', '1st inv.', '2nd inv.'], INVL = ['Root position', '1st inversion', '2nd inversion'];
  const MARK = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];

  let H, HN, CH;
  function setHome() {
    H = T.home(S.root, S.mode); HN = H.tokens.map(d => G.spell(H.root, d));
    const up = G.chordsOf(H.mode, H.root).filter(c => T.TQ[c.q3]);
    if (H.mode.down) {
      const down = G.chordsOf(H.mode, H.root, 'down').filter(c => T.TQ[c.q3]), same = (a, b) => a.rootPc === b.rootPc && a.q3 === b.q3;
      CH = up.map(c => Object.assign({}, c, { dir: down.some(x => same(x, c)) ? '' : 'up' })).concat(down.filter(c => !up.some(x => same(x, c))).map(c => Object.assign({}, c, { dir: 'down' })));
    } else CH = up;
  }
  const arrow = c => c.dir === 'up' ? ' ↑' : c.dir === 'down' ? ' ↓' : '';
  function toTonic() { setHome(); S.d = 0; S.q = H.tonic.q; }
  const tun = () => G.TUN[S.inst === 'six' ? S.six : S.seven];
  const numeral = (d, q) => q === 'sus4' ? T.numeral(d, 'maj') + 'sus4' : T.numeral(d, q);
  /* a triad measured against the key; in-key triads keep the key's own spelling */
  function info(d, q) {
    const pc = G.mod(H.root.pc + d, 12), a = T.analyze(H, pc, q);
    const c = a.nOut === 0 ? CH.find(x => x.rootPc === pc && x.q3 === q) : null;
    const notes = a.nOut === 0 ? a.pcs.map(p => HN[H.pcs.indexOf(p)]) : a.notes;
    return Object.assign({}, a, { q, name: c ? c.tri : a.name, notes, num: c ? c.num : numeral(d, q) });
  }
  /* the note(s) a neighbouring mode changes, e.g. "G → G♯" */
  function change(m) {
    const tk = G.tokens(m), pc = d => G.mod(H.root.pc + G.SEMI[d], 12), src = tk.map(pc);
    const gone = H.tokens.filter(d => src.indexOf(pc(d)) < 0), added = tk.filter(d => H.pcs.indexOf(pc(d)) < 0), out = [];
    gone.slice().forEach(g => { const k = added.findIndex(a => G.dn(a) === G.dn(g)); if (k >= 0) { out.push(G.spell(H.root, g) + ' → ' + G.spell(H.root, added[k])); added.splice(k, 1); gone.splice(gone.indexOf(g), 1); } });
    if (gone.length) out.push('drops ' + gone.map(d => G.spell(H.root, d)).join(', '));
    if (added.length) out.push('adds ' + added.map(d => G.spell(H.root, d)).join(', '));
    return out.join('; ');
  }
  /* triads with exactly one note outside the key, grouped by the mode they come from */
  function borrow() {
    const list = [], aug = {};
    const sc = x => (HN.indexOf(x.notes[0]) >= 0 ? 0 : 2) + (/♯♯|♭♭/.test(x.notes.join('')) ? 4 : 0) + x.d / 100;
    for (let d = 0; d < 12; d++) ['maj', 'min', 'dim', 'aug'].forEach(q => {
      const a = info(d, q);
      if (a.nOut !== 1 || !a.nearest) return;
      if (q !== 'aug') { list.push(a); return; }
      const k = a.pcs.slice().sort((x, y) => x - y).join('.');   // C+ = E+ = G♯+: one name per set
      if (!aug[k] || sc(a) < sc(aug[k])) aug[k] = a;
    });
    Object.keys(aug).forEach(k => list.push(aug[k]));
    const QO = { maj: 0, min: 1, dim: 2, aug: 3 }, by = {}, order = G.MODES.map(m => m.id);
    list.forEach(a => { const id = a.nearest.id; (by[id] = by[id] || { m: G.MODE[id], dist: a.nearest.dist, items: [] }).items.push(a); });
    return Object.keys(by).map(k => by[k])
      .sort((x, y) => x.dist - y.dist || order.indexOf(x.m.id) - order.indexOf(y.m.id))
      .map(g => { g.items.sort((x, y) => x.d - y.d || QO[x.q] - QO[y.q]); g.change = change(g.m); return g; });
  }

  /* ---------------- audio ---------------- */
  const AU = (() => {
    let ctx = null, out = null, srcs = [];
    const cache = {};
    function init() {
      /* one audio context for the whole app (js/backing.js) */
      const I = window.GRB && window.GRB.io();
      if (!I) return null;
      ctx = I.ctx; out = I.out;
      return ctx;
    }
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    function ks(m) {
      if (cache[m]) return cache[m];
      const sr = ctx.sampleRate, f = hz(m), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 2.2);
      const b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), g = Math.pow(0.001, 1 / (f * 2.4));
      let prev = 0;
      for (let i = 0; i < N; i++) { prev = 0.55 * prev + 0.45 * (Math.random() * 2 - 1); d[i] = prev; }
      for (let i = N; i < len; i++) d[i] = g * 0.5 * (d[i - N] + (i - N - 1 >= 0 ? d[i - N - 1] : 0));
      let pk = 0; for (let i = 0; i < Math.min(len, N * 3); i++) pk = Math.max(pk, Math.abs(d[i]));
      if (pk > 0) for (let i = 0; i < len; i++) d[i] /= pk;
      cache[m] = b; return b;
    }
    function pluck(m, t, vel) {
      if (!init()) return;
      const s = ctx.createBufferSource(); s.buffer = ks(m);
      const g = ctx.createGain(); g.gain.setValueAtTime(vel || 0.3, t); g.gain.setTargetAtTime(0, t + 1.6, 0.08);
      s.connect(g); g.connect(out); s.start(t); s.stop(t + 2.2);
      srcs.push(s); s.onended = () => { const k = srcs.indexOf(s); if (k >= 0) srcs.splice(k, 1); };
    }
    const now = () => { init(); return ctx ? ctx.currentTime + 0.05 : 0; };
    function strum(ms, t) { ms.forEach((m, i) => pluck(m, t + i * 0.028, 0.27)); }
    function stop() { srcs.slice().forEach(s => { try { s.stop(); } catch (e) {} }); srcs = []; if (window.GRB) window.GRB.stop(); }
    const io = () => (ctx ? { ctx, out } : null);
    if (window.GRB && window.GRB.onStop) window.GRB.onStop(stop);
    return { init, pluck, strum, now, stop, io };
  })();

  /* ---------------- grips ---------------- */
  const pat = x => x.fr.map(f => f % 12).join(',');
  /* one fingering per inversion (plus its octave copies): the tightest span, then the close voicing.
     Only the drop-tuned bottom set ever offers two. */
  function pickGrips(list) {
    const best = {};
    list.forEach(x => { const score = (x.max - x.min) * 2 + (x.spread ? 1 : 0); if (!best[x.inv] || score < best[x.inv].score) best[x.inv] = { key: pat(x), score }; });
    return list.filter(x => best[x.inv].key === pat(x));
  }
  function dotsFor(items, t3) {
    const dots = [], seen = {};
    items.forEach(it => it.x.fr.forEach((f, i) => {
      const key = i + ':' + f; if (seen[key]) return; seen[key] = 1;
      const p = G.mod(t3[i] + f, 12), r = it.x.ri[i];
      dots.push({ s: i, f, role: r, label: S.lab === 'note' ? it.a.notes[it.a.pcs.indexOf(p)] : T.TQ[it.a.q].lab[r], midi: it.x.midi[i], out: it.ring ? it.a.out.indexOf(p) >= 0 : false });
    }));
    return dots;
  }
  /* view 1: one chord, every string set */
  function buildOne(t, a, from, to) {
    return T.sets(t.strings).map(st => {
      const t3 = st.idx.map(i => t.strings[i]);
      const items = pickGrips(T.shapes(a.pc, a.q, t.strings, st.idx)).filter(x => x.min >= from && x.max <= to).map(x => ({ x, a, ring: true }));
      return { label: st.label, cap: `Strings ${st.label}`, names3: st.idx.map(i => t.names[i]), dots: dotsFor(items, t3),
        shapes: items.map(it => ({ fr: it.x.fr, inv: it.x.inv, midi: it.x.midi, lines: [INV[it.x.inv]], tip: `${a.name}, ${INVL[it.x.inv]}: strings ${st.label}, frets ${it.x.fr.join('–')}` })) };
    });
  }
  /* view 2: every chord of the key, one string set, one row per inversion */
  function buildKey(t, st, from, to) {
    const t3 = st.idx.map(i => t.strings[i]), selPc = G.mod(H.root.pc + S.d, 12);
    return [0, 1, 2].map(inv => {
      const items = [];
      CH.forEach((c, k) => {
        if (!T.TQ[c.q3]) return;
        const a = info(G.mod(c.rootPc - H.root.pc, 12), c.q3);
        pickGrips(T.shapes(c.rootPc, c.q3, t.strings, st.idx)).filter(x => x.inv === inv && x.min >= from && x.max <= to).forEach(x => items.push({ k, a, x, dir: c.dir }));
      });
      items.sort((p, q) => p.x.min - q.x.min || p.x.max - q.x.max);
      return { label: ['Root', '1st', '2nd'][inv], cap: INVL[inv], names3: st.idx.map(i => t.names[i]), dots: dotsFor(items, t3), line: true,
        shapes: items.map(it => ({ fr: it.x.fr, inv, midi: it.x.midi, lines: [it.a.num + (it.dir === 'up' ? '↑' : it.dir === 'down' ? '↓' : ''), it.a.name], tonic: it.k === 0, sel: it.a.pc === selPc && it.a.q === S.q, tip: `${it.a.name} (${it.a.num}): frets ${it.x.fr.join('–')}` })) };
    });
  }

  /* ---------------- the sheet: long three-string strips, one per group ---------------- */
  function sheetSVG(groups, o) {
    const v = !!o.vertical, from = o.from, to = o.to, open = from === 0, first = Math.max(1, from), key = !!o.key;
    const FW = v ? 26 : (to - from > 16 ? 34 : 40), SG = v ? 22 : 24, PAD = v ? 10 : 11, OC = open ? (v ? 22 : 28) : 0;
    const A0 = v ? 46 : 40, NUMW = v ? 22 : 0, BOARD = 2 * PAD + 2 * SG, R = SG * 0.42;
    const CAP = 18, FN = 16, GAP = v ? 6 : 14, SIDE = v && key ? 36 : 0, ROWH = key ? 27 : 14;
    const along = f => f === 0 ? A0 + OC / 2 : A0 + OC + (f - first + 0.5) * FW;
    const wire = k => A0 + OC + (k - (first - 1)) * FW, end = wire(to);
    const P = (a, c) => v ? [c, a] : [a, c], r1 = x => Math.round(x * 10) / 10;
    const rect = (a1, a2, c1, c2, cls, extra, tip) => { const p = P(a1, c1), q = P(a2, c2); return `<rect class="${cls}" x="${r1(Math.min(p[0], q[0]))}" y="${r1(Math.min(p[1], q[1]))}" width="${r1(Math.abs(q[0] - p[0]))}" height="${r1(Math.abs(q[1] - p[1]))}"${extra || ''}` + (tip ? `><title>${esc(tip)}</title></rect>` : '/>'); };
    const span = sh => [Math.min(...sh.fr), Math.max(...sh.fr)];
    // layout: overlapping grips (drop-tuned bottom set) are drawn as lines; labels get extra rows when they would collide
    let pos = NUMW;
    groups.forEach(g => {
      const sp = g.shapes.map(span);
      g.line = g.line || sp.some((s, i) => sp.some((u, j) => j > i && s[0] <= u[1] && u[0] <= s[1]));
      const ends = [];
      g.shapes.map((sh, i) => ({ i, x: (along(sp[i][0]) + along(sp[i][1])) / 2, w: Math.max(...sh.lines.map(l => String(l).length)) * 7 + 10 }))
        .sort((p, q) => p.x - q.x)
        .forEach(L => { let r = 0; while (ends[r] !== undefined && ends[r] > L.x - L.w / 2) r++; ends[r] = L.x + L.w / 2; g.shapes[L.i].row = r; });
      g.rows = Math.max(1, ends.length);
      if (v) { g.lo = pos; g.hi = pos + BOARD; pos = g.hi + SIDE + GAP; }
      else { g.c0 = pos; g.lo = pos + CAP + g.rows * ROWH + 4; g.hi = g.lo + BOARD; pos = g.hi + FN + GAP; }
    });
    const total = pos - GAP;
    const W = v ? total + 2 : end + 10, Hh = v ? end + 10 : total + 2;
    const cross = (g, s) => v ? g.lo + PAD + s * SG : g.lo + PAD + (2 - s) * SG;
    const out = [`<svg class="sheetsvg" viewBox="0 0 ${r1(W)} ${r1(Hh)}" width="${r1(W)}" height="${r1(Hh)}" role="img" aria-label="${esc(o.aria || 'Triad sheet')}">`];
    const nut = wire(first - 1), sStart = open ? A0 + 2 : nut;
    groups.forEach(g => {
      out.push(rect(nut, end, g.lo, g.hi, 'bd'));
      if (v) out.push(`<text class="gcap" x="${r1(g.lo + BOARD / 2)}" y="15">${esc(g.label)}</text>`);
      else out.push(`<text class="gcap s" x="2" y="${r1(g.c0 + 13)}">${esc(g.cap)}<tspan class="gsub"> · ${esc(g.names3.join(' '))}</tspan></text>`);
      // grips: tinted boxes, or lines when they overlap
      g.shapes.forEach((sh, k) => {
        const [mn, mx] = span(sh), a1 = mn === 0 ? A0 + 1 : along(mn) - FW * 0.46, a2 = along(mx) + FW * 0.46;
        if (!g.line) out.push(rect(a1, a2, g.lo + PAD - SG * 0.56, g.hi - PAD + SG * 0.56, 'bx b' + sh.inv, ` rx="9" data-midis="${sh.midi.join(',')}"`, sh.tip));
        if (!v) {
          const x = r1((along(mn) + along(mx)) / 2), y = g.lo - 5 - sh.row * ROWH;
          if (key) out.push(`<text class="nl${sh.tonic ? ' t' : ''}${sh.sel ? ' sel' : ''}" x="${x}" y="${r1(y - 13)}">${esc(sh.lines[0])}</text><text class="nn" x="${x}" y="${r1(y)}">${esc(sh.lines[1])}</text>`);
          else out.push(`<text class="bl b${sh.inv}" x="${x}" y="${r1(y)}">${esc(sh.lines[0])}</text>`);
        } else if (key) out.push(`<text class="nl vl${sh.tonic ? ' t' : ''}${sh.sel ? ' sel' : ''}" x="${r1(g.hi + 6)}" y="${r1((along(mn) + along(mx)) / 2 + 4)}">${esc(sh.lines[0])}</text>`);
      });
      for (let k = first - 1; k <= to; k++) { const a = wire(k), p = P(a, g.lo), q = P(a, g.hi); out.push(`<line class="${k === 0 ? 'nut' : 'fw'}" x1="${r1(p[0])}" y1="${r1(p[1])}" x2="${r1(q[0])}" y2="${r1(q[1])}"/>`); }
      [0, 1, 2].forEach(s => {
        const c = cross(g, s), p = P(sStart, c), q = P(end, c), n = v ? [c, A0 - 9] : [A0 - 9, c + 4];
        out.push(`<line class="st st${s}" x1="${r1(p[0])}" y1="${r1(p[1])}" x2="${r1(q[0])}" y2="${r1(q[1])}"/><text class="sn${v ? '' : ' h'}" x="${r1(n[0])}" y="${r1(n[1])}">${esc(g.names3[s])}</text>`);
      });
      if (g.line) g.shapes.forEach((sh, k) => {
        const pts = sh.fr.map((f, i) => P(along(f), cross(g, i)));
        const cls = key ? 'ln k' + (k % 2) + (sh.tonic ? ' t' : '') + (sh.sel ? ' sel' : '') : 'ln i' + sh.inv;
        out.push(`<polyline class="${cls}" points="${pts.map(p => r1(p[0]) + ',' + r1(p[1])).join(' ')}"/>`);
        const [mn, mx] = span(sh);
        out.push(rect(along(mn) - FW * 0.42, along(mx) + FW * 0.42, g.lo, g.hi, 'hit', ` data-midis="${sh.midi.join(',')}"`, sh.tip));
      });
      g.dots.forEach(d => {
        const p = P(along(d.f), cross(g, d.s)), lab = String(d.label);
        out.push(`<g class="dt r${d.role}" data-m="${d.midi}">${d.out ? `<circle class="oring" cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(R + 3.6)}"/>` : ''}<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(R)}"/><text x="${r1(p[0])}" y="${r1(p[1] + SG * 0.16)}" font-size="${r1(lab.length > 2 ? SG * 0.36 : SG * 0.45)}">${esc(lab)}</text></g>`);
      });
      if (!v) for (let f = first; f <= to; f++) out.push(`<text class="fn${MARK.indexOf(f) >= 0 ? ' mk' : ''}" x="${r1(along(f))}" y="${r1(g.hi + 13)}">${f}</text>`);
    });
    if (v) for (let f = first; f <= to; f++) out.push(`<text class="fn${MARK.indexOf(f) >= 0 ? ' mk' : ''}" x="${NUMW / 2}" y="${r1(along(f) + 4)}">${f}</text>`);
    out.push('</svg>');
    return { svg: out.join(''), W, H: Hh };
  }

  /* ---------------- controls ---------------- */
  function seg(sel, key, opts) {
    const el = $(sel);
    el.innerHTML = opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${S[key] === o[0]}">${o[1]}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('button[data-v]'); if (!b || S[key] === b.dataset.v) return; S[key] = b.dataset.v; save(); render(); };
  }
  function chip(d, q, name, num, cls) {
    const on = d === S.d && q === S.q;
    return `<button type="button" class="chip${cls}${on ? ' on' : ''}" data-d="${d}" data-q="${q}" aria-pressed="${on}"><b>${esc(name)}</b><small>${esc(num)}</small></button>`;
  }
  function renderControls() {
    seg('#lab', 'lab', [['tone', 'R 3 5'], ['note', 'Notes']]);
    $('#inKeyH').textContent = `In ${H.root.n} ${H.mode.name}`;
    $('#inKey').innerHTML = CH.map(c => chip(G.mod(c.rootPc - H.root.pc, 12), c.q3, c.tri, c.num + arrow(c), '')).join('');
    const bg = borrow();
    $('#borrowN').textContent = bg.reduce((n, g) => n + g.items.length, 0);
    $('#borrow').innerHTML = bg.map(g => `<div class="bg"><p class="bgh"><b>${esc(H.root.n)} ${esc(g.m.name)}</b><span>${esc(g.change)}</span></p><div class="chips">${g.items.map(a => chip(a.d, a.q, a.name, a.num, ' b')).join('')}</div></div>`).join('');
    const ar = $('#anyRoot');
    ar.innerHTML = Array.from({ length: 12 }, (_, d) => `<option value="${d}"${d === S.d ? ' selected' : ''}>${esc(G.spell(H.root, T.DT[d]))}  (${T.RN[d]})</option>`).join('');
    ar.onchange = () => { S.d = +ar.value; render(); };
    $('#anyQ').innerHTML = QN.map(o => `<button type="button" data-d="${S.d}" data-q="${o[0]}" aria-pressed="${S.q === o[0]}">${o[1]}</button>`).join('');
  }

  /* ---------------- chord header, legend, notes ---------------- */
  function outText(a) {
    const home = `${H.root.n} ${H.mode.name}`;
    if (!a.nOut) return `All three notes are in ${esc(home)}.`;
    const outs = a.out.map(p => `<b>${esc(a.notes[a.pcs.indexOf(p)])}</b>`);
    const list = outs.length > 1 ? outs.slice(0, -1).join(', ') + ' and ' + outs[outs.length - 1] : outs[0];
    const src = a.nearest ? (a.nOut === 1 ? ` Borrowed from ${esc(H.root.n)} ${esc(a.nearest.name)} (${esc(change(G.MODE[a.nearest.id]))}).` : ` Closest ${esc(H.root.n)} mode that holds it: ${esc(a.nearest.name)} (${esc(change(G.MODE[a.nearest.id]))}).`) : ` No ${esc(H.root.n)} mode in the grimoire holds all three notes.`;
    return `${list} ${a.nOut > 1 ? 'are' : 'is'} outside ${esc(home)}.${src}`;
  }
  function legend(a) {
    const one = S.view === 'one', lab = one ? T.TQ[a.q].lab : ['R', '3', '5'];
    const names = one && (a.q === 'sus' || a.q === 'sus2♭5') ? ['Root', '2nd', '5th'] : one && a.q === 'sus4' ? ['Root', '4th', '5th'] : ['Root', '3rd', '5th'];
    let h = [0, 1, 2].map(i => `<span><i class="lg r${i}">${esc(lab[i])}</i>${names[i]}</span>`).join('');
    if (one) {
      if (a.nOut) h += '<span><i class="lg ring"></i>Outside the key</span>';
      h += [0, 1, 2].map(i => `<span><i class="sw b${i}"></i>${INVL[i]}</span>`).join('');
    } else {
      h += '<span><i class="lnsw t"></i>Tonic chord</span><span><i class="lnsw"></i>Lines join each grip</span>';
      if (a.d !== 0 && CH.some(c => c.rootPc === a.pc && c.q3 === a.q)) h += `<span><i class="lnsw sel"></i>${esc(a.name)}, picked</span>`;
    }
    $('#legend').innerHTML = h;
  }
  function tuningNote(t) {
    const sets = T.sets(t.strings), bottom = sets[sets.length - 1].label;
    if (t.drop) return `${t.name}: the outer strings of set ${bottom} are an octave apart, so root position there is the wide root–5th–10th grip, the power chord with the 3rd an octave up, and some grips mirror each other across the middle string. Where two grips overlap they are drawn as lines instead of boxes.`;
    const low = t.strings.length === 7 ? '7–6–5, 6–5–4 and 5–4–3' : '6–5–4 and 5–4–3';
    return `${t.name}: sets ${low} share the same grips. Only G to B is a major 3rd, so the sets that cross it, 4–3–2 and 3–2–1, each have their own.`;
  }

  /* ---------------- render ---------------- */
  function renderSheet() {
    const t = tun(), a = info(S.d, S.q), sets = T.sets(t.strings), v = narrow();
    const from = 0, to = S.range === '24' ? 24 : 15;
    if (!sets.some(s => s.id === S.set)) S.set = sets[0].id;
    const st = sets.find(s => s.id === S.set);
    if (S.view === 'one') {
      $('#cName').textContent = a.name;
      $('#cWhat').textContent = `${QWORD[a.q]} triad · ${a.num} in ${H.root.n} ${H.mode.name}`;
      $('#cNotes').innerHTML = a.notes.map((n, i) => `<span class="cn r${i}${a.out.indexOf(a.pcs[i]) >= 0 ? ' out' : ''}"><b>${esc(n)}</b><i>${esc(T.TQ[a.q].lab[i])}</i></span>`).join('');
      $('#cOut').innerHTML = outText(a);
    } else {
      $('#cName').textContent = `${H.root.n} ${H.mode.name}`;
      $('#cWhat').textContent = `Every triad in the key on strings ${st.label}`;
      $('#cNotes').innerHTML = HN.map((n, i) => { const d = H.tokens[i], alt = H.mode.alt && H.mode.alt.indexOf(d) >= 0, up = H.mode.alt && !alt && H.mode.tell.indexOf(d) >= 0; return `<span class="cn${i === 0 ? ' r0' : ''}${alt ? ' alt' : ''}"><b>${esc(n)}</b><i>${esc(G.pretty(d))}${alt ? ' ↓' : up ? ' ↑' : ''}</i></span>`; }).join('');
      $('#cOut').innerHTML = 'Each row is one inversion; a line joins the three notes of each grip. Pick a chord on the left to highlight it.';
    }
    const n = narrow();
    $('#views').innerHTML = [['one', n ? 'This chord' : 'This chord, every string set'], ['key', n ? 'Whole key' : 'Whole key, one string set']].map(o => `<button type="button" data-view="${o[0]}" aria-pressed="${S.view === o[0]}">${o[1]}</button>`).join('');
    $('#range').innerHTML = [['15', 'Frets 0–15'], ['24', n ? '0–24' : 'Whole neck 0–24']].map(o => `<button type="button" data-range="${o[0]}" aria-pressed="${S.range === o[0]}">${o[1]}</button>`).join('');
    $('#setRow').hidden = S.view !== 'key';
    $('#setChips').innerHTML = sets.map(s => `<button type="button" data-set="${s.id}" aria-pressed="${S.set === s.id}">${s.label}<small>${esc(s.idx.map(i => t.names[i]).join(' '))}</small></button>`).join('');
    let groups, seq = [], aria;
    if (S.view === 'one') {
      groups = buildOne(t, a, from, to);
      seq = groups[0].shapes.map(s => s.midi);
      if (v) groups = groups.slice().reverse();   // phone: low strings on the left, like the guitar in front of you
      aria = `${a.name}: every grip on every string set, frets ${from} to ${to}, ${t.name}`;
      $('#playUp').textContent = `▶ Strings ${sets[0].label}, up and back`;
    } else {
      groups = buildKey(t, st, from, to);
      const g0 = groups[0].shapes, i0 = g0.findIndex(s => s.tonic);
      seq = (i0 >= 0 ? g0.slice(i0, i0 + 8) : g0).map(s => s.midi);
      aria = `${H.root.n} ${H.mode.name}: every triad of the key on strings ${st.label}, one row per inversion, ${t.name}`;
      $('#playUp').textContent = '▶ The key, up and back';
    }
    const r = sheetSVG(groups, { vertical: v, from, to, key: S.view === 'key', aria });
    const sheet = $('#sheet');
    sheet.className = 'sheet' + (v ? ' v' : '');
    sheet.innerHTML = `<div class="sv" style="max-width:${v ? r.W : Math.round(r.W * 1.2)}px;min-width:${v ? 0 : Math.round(r.W * 0.72)}px">${r.svg}</div>`;
    legend(a);
    $('#playUp').dataset.seq = seq.map(m => m.join(',')).join('|');
    $('#note').textContent = tuningNote(t);
  }
  /* the key's home chord: what the ▶ Play strips sound over (js/backing.js), unless the player picks another */
  const homeChord = () => window.GRB ? window.GRB.fromMode(G, H.mode, H.root, false) : null;
  /* links from the chord on the sheet to the other tabs */
  /* try the chord in your loop without changing it: bar n of the Auditioner's progression is swapped for this triad
     for two passes (the line on top follows the chords, so the borrowed note is heard) */
  function renderLinks() {
    const a = info(S.d, S.q), iv = T.TQ[a.q].iv.slice(), c = { pc: a.pc, iv, n: a.name };
    const L = window.GRL, loop = L ? L.slots() : [], Hk = L ? L.key().H : null;
    const bar = Math.min(+(S.tryBar || 1), Math.max(1, loop.length));
    const tryRow = S.view === 'one' && loop.length
      ? `<span class="tryrow"><button type="button" class="go" id="tryLoop">▶ Hear ${esc(a.name)} in my loop, bar</button><select id="tryBar" aria-label="Bar of your loop">${loop.map((sl, i) => `<option value="${i + 1}"${i + 1 === bar ? ' selected' : ''}>${i + 1} (${esc(L.name(sl, Hk))})</option>`).join('')}</select></span>` : '';
    $('#triLinks').innerHTML = S.view === 'one'
      ? tryRow + app.link('auditioner', `Add ${a.name} to my loop`, { add: c }) + app.link('arpeggios', `${a.name} as sweeps and arpeggios`, { chord: c })
      : app.link('auditioner', `Load the key's vamp in the Auditioner`, { preset: 'vamp', replace: true }) + app.link('modes', `${H.root.n} ${H.mode.name} in the mode atlas`, { at: 'atlas' });
  }
  function playInLoop() {
    const L = window.GRL; if (!L) return;
    const a = info(S.d, S.q), Hk = L.key().H, loop = L.slots().map(x => Object.assign({}, x));
    const i = Math.min(+(S.tryBar || 1), loop.length) - 1; if (i < 0) return;
    const lt = L.ltOf(a.name, Hk), sl = { rel: G.mod(a.pc - Hk.root.pc, 12), iv: T.TQ[a.q].iv.slice(), beats: loop[i].beats };
    if (lt != null) sl.lt = lt;
    loop[i] = sl;
    L.play({ slots: loop, listen: 'follow', passes: 2, label: 'Trying ' + a.name });
  }
  let lastKey = null;
  function render() {
    app.load(S, SHARE);
    const k = S.root + '|' + S.mode;
    if (lastKey !== null && lastKey !== k) toTonic();
    lastKey = k;
    setHome(); renderControls(); renderSheet(); renderLinks();
  }
  /* a chord passed from another tab: show it here */
  function open(p) {
    const c = p && p.chord; if (!c || !Array.isArray(c.iv)) return;
    const tri = c.iv.slice(0, 3).map(x => G.mod(x, 12)).join(',');
    const q = Object.keys(T.TQ).find(k => T.TQ[k].iv.join(',') === tri) || (c.iv[1] === 3 ? 'min' : 'maj');
    S.d = G.mod(c.pc - H.root.pc, 12); S.q = q; S.view = 'one'; save(); renderControls(); renderSheet(); renderLinks();
  }

  root.addEventListener('change', e => { if (e.target.id === 'tryBar') { S.tryBar = +e.target.value; } });
  root.addEventListener('click', e => {
    if (e.target.closest('#tryLoop')) { playInLoop(); return; }
    const b = e.target.closest('button');
    if (b) {
      if (b.dataset.go) return;
      if (b.dataset.q && b.dataset.d != null) { S.d = +b.dataset.d; S.q = b.dataset.q; render(); return; }
      if (b.dataset.view) { if (S.view !== b.dataset.view) { S.view = b.dataset.view; save(); renderSheet(); renderLinks(); } return; }
      if (b.dataset.range) { if (S.range !== b.dataset.range) { S.range = b.dataset.range; save(); renderSheet(); } return; }
      if (b.dataset.set) { if (S.set !== b.dataset.set) { S.set = b.dataset.set; save(); renderSheet(); } return; }
      if (b.id === 'playUp') {
        AU.stop(); AU.init();
        const seq = (b.dataset.seq || '').split('|').filter(Boolean).map(x => x.split(',').map(Number)), t0 = AU.now() + 0.08;
        const all = seq.concat(seq.slice(0, -1).reverse());
        all.forEach((m, i) => AU.strum(m, t0 + i * 0.62));
        if (window.GRB && all.length) window.GRB.under(t0, all.length * 0.62 + 1.2, homeChord(), AU.io());
        return;
      }
      return;
    }
    const d = e.target.closest('[data-m]');
    if (d) { AU.init(); AU.pluck(+d.dataset.m, AU.now(), 0.42); return; }
    const box = e.target.closest('[data-midis]');
    if (box) { AU.init(); AU.strum(box.dataset.midis.split(',').map(Number), AU.now()); }
  });
  const onMq = () => renderSheet();
  if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);

  setHome(); S.d = 0; S.q = H.tonic.q; lastKey = S.root + '|' + S.mode;
  const bb = $('#borrowBox'); if (bb && !narrow()) bb.open = true;
  return { render, open, stop: () => AU.stop(), auto: homeChord };
});
