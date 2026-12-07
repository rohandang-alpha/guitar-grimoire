/* Grimoire · the Arpeggios section: sweep shapes on 3 to 7 strings and every string group (Volume II, part 2), plus four
   arpeggio systems: CAGED positions, inversions up the neck, string skipping and spread triads. Any tuning.
   Uses GR, GR.A (arp.js) and GR.AS (arpsys.js). */
GG.section('arpeggios', function (root, app) {
  const G = window.GR, A = G.A, AS = G.AS;
  const $ = s => root.querySelector(s), esc = G.esc;
  const mq = window.matchMedia('(max-width: 599px)'), narrow = () => mq.matches;

  /* ---------------- state ---------------- */
  const SIX = ['d6', 'e6', 'dd6', 'dc6', 'db6'], SEVEN = ['b7', 'a7'];
  const TRI = ['maj', 'min', 'dim', 'aug'], SEV = ['maj7', 'dom7', 'min7', 'm7b5', 'dim7'];
  const QLAB = { maj: 'Maj', min: 'Min', dim: 'Dim', aug: 'Aug', maj7: 'Maj7', dom7: '7', min7: 'm7', m7b5: 'm7♭5', dim7: '°7' };
  const DEF = { root: 11, q: 'min', inst: 'seven', six: 'd6', seven: 'b7', lab: 'tone', n: 5, grp: 0, range: '15', speed: 'med', sKey: 11, sMode: 'aeolian', sys: 'sweep', par: 0 };
  const SYSN = [['sweep', 'Sweeps'], ['pos', 'CAGED positions'], ['inv', 'Inversions'], ['skip', 'String skipping'], ['spread', 'Spread triads']];
  const SKEY = 'grimoire-sweeps-v1';
  const S = Object.assign({}, DEF);
  try { const sv = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (sv) Object.keys(DEF).forEach(k => { if (sv[k] !== undefined) S[k] = sv[k]; }); } catch (e) {}
  const SHARE = { root: 'sKey', mode: 'sMode', inst: 'inst', six: 'six', seven: 'seven' };   /* the app's settings (GG): key, scale, guitar, tunings */
  app.load(S, SHARE);
  const VALID = { q: TRI.concat(SEV), inst: ['six', 'seven'], six: SIX, seven: SEVEN, lab: ['tone', 'finger', 'note'], range: ['15', '24'], speed: ['slow', 'med', 'fast'], sys: SYSN.map(x => x[0]), par: [0, 1, 2] };
  Object.keys(VALID).forEach(k => { if (VALID[k].indexOf(S[k]) < 0) S[k] = DEF[k]; });
  if (!(Number.isInteger(S.root) && S.root >= 0 && S.root < 12)) S.root = DEF.root;
  if (!Number.isInteger(S.n)) S.n = DEF.n;
  if (!Number.isInteger(S.grp)) S.grp = 0;
  if (!(Number.isInteger(S.sKey) && S.sKey >= 0 && S.sKey < 12)) S.sKey = DEF.sKey;
  if (!G.MODE[S.sMode]) S.sMode = DEF.sMode;
  function save() { try { const o = {}; Object.keys(DEF).forEach(k => { o[k] = S[k]; }); localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) {} }

  const tun = () => G.TUN[S.inst === 'six' ? S.six : S.seven];
  const DUR = { slow: 0.2, med: 0.12, fast: 0.075 };
  const ROLE = ['the root', 'the 3rd', 'the 5th', 'the 7th'];
  function chord(pc, q) { return Object.assign({ pc, q, lab: A.AQ[q].lab }, A.chordName(pc, q, G.ROOTS[pc].n)); }
  /* adjacent string groups of n strings, the top group first; strings are numbered 1 (high) to 6 or 7 (low) */
  function groups(t, n) {
    const N = t.strings.length, out = [];
    for (let lo = N - n; lo >= 0; lo--) {
      const top = N - lo, nums = [];
      for (let k = 0; k < n; k++) nums.push(top - k);
      out.push({ lo, n, S: t.strings.slice(lo, lo + n), names: t.names.slice(lo, lo + n), label: n <= 3 ? nums.join('–') : `${top}–${top - n + 1}` });
    }
    return out;
  }
  const RNM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  function numOf(d, q) {
    const R = RNM[G.dn(d) - 1], pre = G.pretty(d.replace(/[0-9]/g, '')), lower = ['min', 'dim', 'min7', 'm7b5', 'dim7'].indexOf(q) >= 0;
    return pre + (lower ? R.toLowerCase() : R) + ({ dim: '°', aug: '+', maj7: 'maj7', dom7: '7', min7: '7', m7b5: 'ø7', dim7: '°7' }[q] || '');
  }
  /* every arpeggio on the page whose notes all sit inside the scale, grouped by the scale note it starts on */
  function inScale(mode, root) {
    const tk = G.tokens(mode), set = {};
    tk.forEach(d => { set[G.mod(root.pc + G.SEMI[d], 12)] = 1; });
    return tk.map(d => {
      const pc = G.mod(root.pc + G.SEMI[d], 12);
      return { d, pc, list: A.QORD.filter(q => A.AQ[q].iv.every(x => set[G.mod(pc + x, 12)])).map(q => ({ q, name: chord(pc, q).name, num: numOf(d, q) })) };
    }).filter(r => r.list.length);
  }
  function labelOf(note, ch, fin, i) { return S.lab === 'finger' ? (fin ? fin[i] : '') : S.lab === 'note' ? ch.notes[note.r] : ch.lab[note.r]; }

  /* ---------------- audio: a plucked string, each note damped as the next one sounds ---------------- */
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
      const sr = ctx.sampleRate, f = hz(m), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 1.6);
      const b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), g = Math.pow(0.001, 1 / (f * 2.2));
      let prev = 0;
      for (let i = 0; i < N; i++) { prev = 0.5 * prev + 0.5 * (Math.random() * 2 - 1); d[i] = prev; }
      for (let i = N; i < len; i++) d[i] = g * 0.5 * (d[i - N] + (i - N - 1 >= 0 ? d[i - N - 1] : 0));
      let pk = 0; for (let i = 0; i < Math.min(len, N * 3); i++) pk = Math.max(pk, Math.abs(d[i]));
      if (pk > 0) for (let i = 0; i < len; i++) d[i] /= pk;
      cache[m] = b; return b;
    }
    function note(m, t, len, vel) {
      if (!init()) return;
      const s = ctx.createBufferSource(); s.buffer = ks(m);
      const g = ctx.createGain(); g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0, t + len, 0.025);
      s.connect(g); g.connect(out); s.start(t); s.stop(t + len + 0.3);
      srcs.push(s); s.onended = () => { const k = srcs.indexOf(s); if (k >= 0) srcs.splice(k, 1); };
    }
    function seq(items, dur) {
      stop(); if (!init()) return 0;
      const t0 = ctx.currentTime + 0.08;
      items.forEach((it, i) => note(it.p, t0 + i * dur, dur * (it.mark === 'h' || it.mark === 'p' ? 1.1 : 1.05), it.mark === 'h' || it.mark === 'p' ? 0.22 : 0.3));
      return t0;
    }
    function one(m) { if (!init()) return; note(m, ctx.currentTime + 0.03, 0.9, 0.35); }
    function stop() { srcs.slice().forEach(s => { try { s.stop(); } catch (e) {} }); srcs = []; if (window.GRB) window.GRB.stop(); }
    const io = () => (ctx ? { ctx, out } : null);
    if (window.GRB && window.GRB.onStop) window.GRB.onStop(stop);
    return { seq, one, stop, init, io };
  })();
  const PLAY = {};   // id -> items

  /* ---------------- drawing ---------------- */
  const r1 = x => Math.round(x * 10) / 10;
  const MARK = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  function dot(cx, cy, R, role, label, extra) {
    const lab = String(label);
    return `<g class="dt r${role}${extra.ext ? ' ext' : ''}"${extra.m != null ? ` data-m="${extra.m}"` : ''}><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}"/><text x="${r1(cx)}" y="${r1(cy + R * 0.36)}" font-size="${r1(lab.length > 2 ? R * 0.82 : R * 1.02)}">${esc(lab)}</text></g>`;
  }
  /* one shape: a short fretboard box with the sweep path */
  function shapeSVG(x, g, ch, k) {
    const fin = A.fingers(x), n = g.n;
    const a = Math.max(0, x.lo - 1), b = Math.min(A.FMAX, x.max + 1), open = a === 0, first = Math.max(1, a);
    const FW = 32, SG = 18, L = 24, T = 12, R = 8.2, OC = open ? 24 : 0;
    const along = f => f === 0 ? L + OC / 2 : L + OC + (f - first + 0.5) * FW;
    const wire = j => L + OC + (j - (first - 1)) * FW, end = wire(b);
    const y = s => T + (n - 1 - s) * SG;
    const W = end + 6, H = T + (n - 1) * SG + 24;
    const o = [`<svg class="shp" viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="${esc(`${ch.name} shape ${k + 1}, frets ${x.lo} to ${x.max}`)}">`];
    o.push(`<rect class="bd" x="${r1(wire(first - 1))}" y="${r1(T - 8)}" width="${r1(end - wire(first - 1))}" height="${r1((n - 1) * SG + 16)}"/>`);
    for (let j = first - 1; j <= b; j++) o.push(`<line class="${j === 0 ? 'nut' : 'fw'}" x1="${r1(wire(j))}" y1="${r1(T - 8)}" x2="${r1(wire(j))}" y2="${r1(T + (n - 1) * SG + 8)}"/>`);
    for (let s = 0; s < n; s++) o.push(`<line class="st" x1="${r1(open ? L + 2 : wire(first - 1))}" y1="${r1(y(s))}" x2="${r1(end)}" y2="${r1(y(s))}"/><text class="sn" x="${L - 8}" y="${r1(y(s) + 4)}">${esc(g.names[s])}</text>`);
    o.push(`<polyline class="path c${k % 6}" points="${x.notes.map(m => r1(along(m.f)) + ',' + r1(y(m.s))).join(' ')}"/>`);
    x.notes.forEach((m, i) => o.push(dot(along(m.f), y(m.s), R, m.r, labelOf(m, ch, fin, i), { ext: m.ext, m: m.p })));
    for (let j = first; j <= b; j++) o.push(`<text class="fn${MARK.indexOf(j) >= 0 ? ' mk' : ''}" x="${r1(along(j))}" y="${r1(H - 4)}">${j}</text>`);
    o.push('</svg>');
    return o.join('');
  }
  /* tab with pick strokes; segments are separated by bar lines and can carry a label */
  function tabSVG(segs, names) {
    const n = names.length, CW = 21, L = 20, LAB = segs.some(sg => sg.label) ? 16 : 0, MK = 15, SG = 13;
    const top = LAB + MK + 7;
    let x = L + 10; const cols = [];
    segs.forEach((sg, i) => { if (i) x += 12; sg.x0 = x - 6; sg.items.forEach(it => { cols.push({ x: x + CW / 2, it }); x += CW; }); sg.x1 = x; });
    const W = x + 6, H = top + (n - 1) * SG + 8, y = s => top + (n - 1 - s) * SG;
    const o = [`<svg class="tab" viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="Tab with pick strokes">`];
    for (let s = 0; s < n; s++) o.push(`<line class="tl" x1="${L}" y1="${r1(y(s))}" x2="${r1(W - 4)}" y2="${r1(y(s))}"/><text class="tn" x="${L - 5}" y="${r1(y(s) + 3.5)}">${esc(names[s])}</text>`);
    o.push(`<line class="tb" x1="${L}" y1="${r1(y(n - 1))}" x2="${L}" y2="${r1(y(0))}"/><line class="tb" x1="${r1(W - 4)}" y1="${r1(y(n - 1))}" x2="${r1(W - 4)}" y2="${r1(y(0))}"/>`);
    segs.forEach((sg, i) => {
      if (i) o.push(`<line class="tb" x1="${r1(sg.x0)}" y1="${r1(y(n - 1))}" x2="${r1(sg.x0)}" y2="${r1(y(0))}"/>`);
      if (sg.label) o.push(`<text class="tlab" x="${r1(sg.x0 + 4)}" y="12">${esc(sg.label)}</text>`);
    });
    cols.forEach(c => {
      const it = c.it, t = String(it.f), w = t.length > 1 ? 13 : 8;
      o.push(`<rect class="tbg" x="${r1(c.x - w / 2)}" y="${r1(y(it.s) - 6)}" width="${w}" height="12"/><text class="tf${it.ext ? ' ext' : ''}" x="${r1(c.x)}" y="${r1(y(it.s) + 4)}">${t}</text>`);
      o.push(`<text class="mk ${it.mark === 'h' || it.mark === 'p' ? 'lgt' : 'pk'}" x="${r1(c.x)}" y="${r1(LAB + MK)}">${it.mark}</text>`);
    });
    o.push('</svg>');
    return { svg: o.join(''), W };
  }
  const tabBox = r => `<div class="tabw"><div class="tabin" style="min-width:${Math.round(r.W * 0.8)}px;max-width:${Math.round(r.W)}px">${r.svg}</div></div>`;
  /* the whole group across the neck: every note of every shape, with brackets showing where each shape sits */
  function neckSVG(shapes, g, ch, to, v) {
    const n = g.n, first = 1, FW = v ? 24 : (to > 16 ? 30 : 36), SG = v ? 25 : 19, R = v ? 8.4 : 7.6, OC = 22;
    const items = [];
    shapes.forEach((x, k) => A.copies(x).forEach(c => { if (c.max <= to) items.push({ k, c }); }));
    items.sort((p, q) => p.c.lo - q.c.lo);
    const rows = [];
    items.forEach(it => { let r = 0; while (rows[r] !== undefined && rows[r] >= it.c.lo - 0.4) r++; rows[r] = it.c.max; it.row = r; });
    const NR = Math.max(1, rows.length), BR = 15;
    const A0 = v ? 44 : 30, PAD = 10, FNW = 22;
    const along = f => f === 0 ? A0 + OC / 2 : A0 + OC + (f - first + 0.5) * FW;
    const wire = j => A0 + OC + j * FW, end = wire(to);
    const BAND = v ? 0 : NR * BR + 6, lo = v ? FNW : BAND, hi = lo + PAD * 2 + (n - 1) * SG;
    const cross = s => v ? lo + PAD + s * SG : lo + PAD + (n - 1 - s) * SG;
    const P = (a, c) => v ? [c, a] : [a, c];
    const W = v ? hi + 8 + NR * BR + 4 : end + 8, H = v ? end + 8 : hi + 20;
    const o = [`<svg class="neck" viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="${esc(`${ch.name}: every shape on strings ${g.label}, frets 0 to ${to}`)}">`];
    const p1 = P(wire(0), lo), p2 = P(end, hi);
    o.push(`<rect class="bd" x="${r1(Math.min(p1[0], p2[0]))}" y="${r1(Math.min(p1[1], p2[1]))}" width="${r1(Math.abs(p2[0] - p1[0]))}" height="${r1(Math.abs(p2[1] - p1[1]))}"/>`);
    for (let j = 0; j <= to; j++) { const a = P(wire(j), lo), b = P(wire(j), hi); o.push(`<line class="${j === 0 ? 'nut' : 'fw'}" x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/>`); }
    for (let s = 0; s < n; s++) {
      const a = P(A0 + 2, cross(s)), b = P(end, cross(s)), t = v ? [cross(s), A0 - 10] : [A0 - 8, cross(s) + 4];
      o.push(`<line class="st" x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}"/><text class="sn${v ? '' : ' h'}" x="${r1(t[0])}" y="${r1(t[1])}">${esc(g.names[s])}</text>`);
    }
    items.forEach(it => {
      const a1 = along(it.c.lo) - FW * 0.42, a2 = along(it.c.max) + FW * 0.42, c = v ? hi + 10 + it.row * BR : BAND - 6 - it.row * BR;
      const q1 = P(a1, c), q2 = P(a2, c), mid = P((a1 + a2) / 2, c + (v ? 0 : -3)), tag = v ? [c + 0.5, (a1 + a2) / 2 + 4] : [mid[0], mid[1]];
      o.push(`<line class="br c${it.k % 6}" x1="${r1(q1[0])}" y1="${r1(q1[1])}" x2="${r1(q2[0])}" y2="${r1(q2[1])}"/>`);
      o.push(`<g class="bt c${it.k % 6}"><circle cx="${r1(tag[0])}" cy="${r1(v ? tag[1] - 4 : tag[1] + 3)}" r="6.6"/><text x="${r1(tag[0])}" y="${r1(v ? tag[1] - 0.5 : tag[1] + 6.5)}">${it.k + 1}</text></g>`);
    });
    const seen = {};
    items.forEach(it => it.c.notes.forEach(m => {
      const key = m.s + ':' + m.f; if (seen[key]) return; seen[key] = 1;
      const p = P(along(m.f), cross(m.s));
      o.push(dot(p[0], p[1], R, m.r, S.lab === 'note' ? ch.notes[m.r] : ch.lab[m.r], { ext: false, m: m.p }));
    }));
    for (let j = 1; j <= to; j++) { const p = v ? [FNW / 2, along(j) + 4] : [along(j), hi + 14]; o.push(`<text class="fn${MARK.indexOf(j) >= 0 ? ' mk' : ''}" x="${r1(p[0])}" y="${r1(p[1])}">${j}</text>`); }
    o.push('</svg>');
    return o.join('');
  }

  /* ---------------- drills ---------------- */
  const segOf = (label, x, ch) => ({ label, c: ch, items: A.cycle(x).map(c => ({ s: c.n.s, f: c.n.f, p: c.n.p, ext: c.n.ext, mark: c.mark })) });
  /* the backing chord for a sweep (js/backing.js); a drill through changes carries one per segment */
  const bk = (pc, q) => window.GRB ? window.GRB.chord(pc, A.AQ[q].iv, chord(pc, q).name) : null;
  /* played as items + items again without the first note: one backing segment per chord, both times round */
  function plan(segs, dur) {
    const out = []; let t = 0;
    [0, 1].forEach(pass => segs.forEach((sg, i) => { const n = sg.n - (pass && i === 0 ? 1 : 0); if (n > 0) { out.push({ t, d: n * dur, c: sg.c }); t += n * dur; } }));
    if (out.length) out[out.length - 1].d += 0.8;
    return out;
  }
  const near = (list, target) => list.slice().sort((a, b) => Math.abs(a.lo - target) - Math.abs(b.lo - target) || a.lo - b.lo)[0];
  function changes(pc, q) {
    const c = (d, qq) => ({ pc: G.mod(pc + d, 12), q: qq });
    switch (q) {
      case 'min': return { txt: 'i – ♭VI – ♭VII – V, the neoclassical minor loop with the harmonic-minor V', ch: [c(0, 'min'), c(8, 'maj'), c(10, 'maj'), c(7, 'maj')] };
      case 'maj': return { txt: 'I – vi – IV – V', ch: [c(0, 'maj'), c(9, 'min'), c(5, 'maj'), c(7, 'maj')] };
      case 'dim': return { txt: 'vii° – i, the leading-tone chord into its minor tonic', ch: [c(0, 'dim'), c(1, 'min'), c(0, 'dim'), c(1, 'min')] };
      case 'aug': return { txt: 'the same shape every 4 frets: an augmented triad repeats itself in major 3rds', ch: [c(0, 'aug'), c(4, 'aug'), c(8, 'aug'), c(12, 'aug')], climb: 4 };
      case 'maj7': return { txt: 'ii7 – V7 – Imaj7', ch: [c(2, 'min7'), c(7, 'dom7'), c(0, 'maj7')] };
      case 'dom7': return { txt: 'ii7 – V7 – Imaj7, with this chord as the V', ch: [c(7, 'min7'), c(0, 'dom7'), c(5, 'maj7')] };
      case 'min7': return { txt: 'ii7 – V7 – Imaj7, with this chord as the ii', ch: [c(0, 'min7'), c(5, 'dom7'), c(10, 'maj7')] };
      case 'm7b5': return { txt: 'iiø7 – V7 – i, the minor ii–V', ch: [c(0, 'm7b5'), c(5, 'dom7'), c(10, 'min')] };
      default: return { txt: 'the same shape every 3 frets: a diminished 7th repeats itself in minor 3rds', ch: [c(0, 'dim7'), c(3, 'dim7'), c(6, 'dim7'), c(9, 'dim7')], climb: 3 };
    }
  }
  function drills(shapes, g, gs, ch, to) {
    const out = [];
    // 1 · up the neck through every shape on this group
    const climb = shapes.map((x, k) => segOf(`Shape ${k + 1}`, x));
    const oct = A.copies(shapes[0]).find(c => c.lo > shapes[shapes.length - 1].lo && c.max <= to);
    if (oct) climb.push(segOf('Shape 1, octave up', oct));
    out.push({ id: 'd1', title: 'Climb the neck', text: 'Each shape up and back once, then straight into the next one. Then come back down the same way.', segs: climb, names: g.names });
    // 2 · same chord, one string group lower each time (same number of strings)
    if (gs.length > 1) {
      const anchor = near(shapes, 7).lo, segs = [];
      gs.forEach(gg => { const list = A.pick(ch.pc, ch.q, gg.S).flatMap(x => A.copies(x)).filter(c => c.max <= to); if (list.length) segs.push({ g: gg, x: near(list, anchor) }); });
      out.push({ id: 'd2', title: 'Down the string groups', text: `Same chord, same area of the neck, one string group lower each time (${g.n} strings). The tab shows each group on its own strings.`, groups: segs, names: null });
    }
    // 3 · changes in one position
    const pr = changes(ch.pc, ch.q), segs = [];
    let prev = near(shapes, 7).lo;
    pr.ch.forEach((c, i) => {
      const cc = chord(c.pc, c.q), list = A.pick(c.pc, c.q, g.S).flatMap(x => A.copies(x)).filter(z => z.max <= to);
      if (!list.length) return;
      const x = pr.climb ? (list.filter(z => z.lo >= prev + (i ? 1 : 0)).sort((a, b) => a.lo - b.lo)[0] || near(list, prev)) : near(list, prev);
      prev = x.lo; segs.push(segOf(cc.name, x, bk(c.pc, c.q)));
    });
    const sroot = G.ROOTS[S.sKey], smode = G.MODE[S.sMode], segs4 = [];
    let prev4 = near(shapes, 7).lo;
    G.chordsOf(smode, sroot).filter(c => A.AQ[c.q3]).forEach(c => {
      const list = A.pick(c.rootPc, c.q3, g.S).flatMap(x => A.copies(x)).filter(z => z.max <= to);
      if (!list.length) return;
      const x = near(list, prev4); prev4 = x.lo; segs4.push(segOf(chord(c.rootPc, c.q3).name, x, bk(c.rootPc, c.q3)));
    });
    if (segs4.length > 1) out.push({ id: 'd4', title: `Through ${sroot.n} ${smode.name}`, text: `Every triad built on the scale (set it under "Arpeggios inside a scale"), in order, each shape nearest the last.${smode.down ? ' This is the rising form; the falling form uses the natural-minor chords.' : ''}`, segs: segs4, names: g.names });
    out.push({ id: 'd3', title: pr.climb ? 'Move the shape' : 'Changes in one spot', text: pr.climb ? `${pr.txt}.` : `${pr.txt}. Each chord takes the shape nearest the last one, so the hand barely moves.`, segs, names: g.names });
    const d4 = out.findIndex(d => d.id === 'd4'); if (d4 >= 0) out.push(out.splice(d4, 1)[0]);
    return out;
  }

  /* ---------------- controls ---------------- */
  function seg(sel, key, opts) {
    const el = $(sel);
    el.innerHTML = opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${String(S[key]) === String(o[0])}">${o[1]}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; const v = typeof DEF[key] === 'number' ? +b.dataset.v : b.dataset.v; if (S[key] === v) return; S[key] = v; save(); render(); };
  }
  function renderControls() {
    const r = $('#root');
    r.innerHTML = G.ROOTS.map((x, i) => `<option value="${i}"${i === S.root ? ' selected' : ''}>${esc(x.n)}</option>`).join('');
    r.onchange = () => { S.root = +r.value; save(); render(); };
    const chips = list => list.map(q => `<button type="button" class="chip${S.q === q ? ' on' : ''}" data-q="${q}" aria-pressed="${S.q === q}"><b>${esc(chord(G.ROOTS[S.root].pc, q).name)}</b><small>${esc(QLAB[q])}</small></button>`).join('');
    $('#qTri').innerHTML = chips(TRI);
    $('#qSev').innerHTML = chips(SEV);
    seg('#arLab', 'lab', [['tone', 'R 3 5'], ['finger', 'Fingers'], ['note', 'Notes']]);
    seg('#arSpeed', 'speed', [['slow', 'Slow'], ['med', 'Medium'], ['fast', 'Fast']]);
    $('#sys').innerHTML = SYSN.map(o => `<button type="button" data-sys="${o[0]}" aria-pressed="${S.sys === o[0]}">${o[1]}</button>`).join('');
    const sroot = G.ROOTS[S.sKey], smode = G.MODE[S.sMode];
    $('#sTitle').textContent = `Arpeggios inside ${sroot.n} ${smode.name}`;
    $('#sChips').innerHTML = inScale(smode, sroot).map(r => `<div class="srow"><span class="sdeg">${esc(r.d === '1' ? 'R' : G.pretty(r.d))}</span><div class="chips">${r.list.map(c => `<button type="button" class="chip sm${c.q === S.q && r.pc === G.ROOTS[S.root].pc ? ' on' : ''}" data-q="${c.q}" data-pc="${r.pc}"><b>${esc(c.name)}</b><small>${esc(c.num)}</small></button>`).join('')}</div></div>`).join('');
  }

  /* ---------------- arpeggio systems ---------------- */
  const INV = ['Root position', '1st inversion', '2nd inversion', '3rd inversion'];
  const SYS = {
    pos: {
      theory: 'Every chord tone inside one hand position. The CAGED system cuts the neck into five overlapping frames named after the open chords C, A, G, E and D; each frame holds one full grip of the chord, so it also holds the arpeggio.',
      guitar: 'Fret the grip, then pick its notes one at a time from the lowest string up: that is the position arpeggio. Five of them cover the neck and sit on top of the five pentatonic boxes and scale positions in the other tabs, so you can switch between chord tones and the scale without moving.',
      drill: ['Up one, down the next', 'Up the first position, down the second, up the third, and so on along the neck: it joins the five shapes into one line.'],
      src: 'guitar.com CAGED part 5 · JustinGuitar · Applied Guitar Theory'
    },
    inv: {
      theory: 'An inversion starts the chord on a note other than the root: the 3rd (1st inversion), the 5th (2nd) or, for a 7th chord, the 7th (3rd). Same notes; the bottom note and the order change.',
      guitar: 'Start the arpeggio on each chord tone of the lowest string and run it two octaves in one position. Each start sits further up the neck, so one chord covers the fretboard; when the chord changes, an inversion of the next chord is usually a fret or two away instead of a jump.',
      drill: ['Climb through the inversions', 'Each inversion up and back, then straight into the next one up the neck.'],
      src: 'Berklee Online Metal Guitar, lesson 6 · Guitar Player, arpeggios in one hour · Shaun Baxter, Guitar Techniques'
    },
    skip: {
      theory: 'Two neighbouring chord tones on a string, then skip a string and carry on. The line moves in wider intervals than a scale-order arpeggio: 6ths and 7ths instead of 3rds.',
      guitar: 'Two notes a string with the hand in one position, some with a stretch; keep the skipped string quiet with the fretting hand\'s spare fingers. Where the next chord tone can\'t be reached in position the line jumps past it, which adds to the wide sound. Each card starts from a different chord tone.',
      drill: null,
      src: 'Berklee Online Metal Guitar, lesson 10'
    },
    spread: {
      theory: 'Octave displacement: move the middle note of a close triad up an octave. R–3–5 becomes R–5–3, a 5th then a 6th, so three notes cover more than an octave and sound open instead of clustered. The three orders R–5–3, 3–R–5 and 5–3–R are the triad\'s three spread voicings.',
      guitar: 'About one note a string, skipping a string where the leap is bigger than a 4th; on a 7-string the pattern runs one note further. With a 7th chord selected this uses its triad.',
      drill: null,
      src: 'Berklee Online Metal Guitar, lesson 11 · Premier Guitar, Style Guide: all about arpeggios'
    }
  };
  /* the shapes of one chord in the current system */
  function sysOf(pc, iv, t) {
    if (S.sys === 'pos') return AS.positions(pc, iv, t.strings);
    if (S.sys === 'inv') return AS.inversions(pc, iv, t.strings);
    if (S.sys === 'skip') return AS.skips(pc, iv, t.strings, S.par);
    return AS.spread(pc, iv, t.strings);
  }
  const asShape = x => ({ notes: x.notes.map(n => ({ s: n.s, f: n.f, p: n.p, r: n.r, ext: false })), lo: x.lo, hi: x.hi, max: x.hi });
  const run = seq => AS.strokes(seq).map(z => ({ s: z.n.s, f: z.n.f, p: z.n.p, mark: z.mark }));
  function renderSys() {
    const t = tun(), N = t.strings.length, pc = G.ROOTS[S.root].pc, ch = chord(pc, S.q), iv = A.AQ[S.q].iv, info = SYS[S.sys];
    const g = { n: N, names: t.names };
    const sets = AS.skipSets(t.strings).map(x => x.map(si => N - si));
    if (S.par >= sets.length) S.par = 0;
    $('#parTabs').hidden = S.sys !== 'skip';
    $('#parTabs').innerHTML = sets.map((x, i) => `<button type="button" data-par="${i}" aria-pressed="${S.par === i}">Strings ${x.join('–')}</button>`).join('');
    $('#sysTxt').innerHTML = `<p><b>Theory.</b> ${esc(info.theory)}</p><p><b>On the guitar.</b> ${esc(info.guitar)}</p>`;
    const shapes = sysOf(pc, iv, t);
    const title = x => S.sys === 'pos' ? `${x.k} shape` : S.sys === 'spread' ? x.pat.map(i => ch.lab[i]).join('–') : INV[x.k];
    const meta = x => {
      const per = {}; x.notes.forEach(n => { per[n.s] = (per[n.s] || 0) + 1; });
      const bits = [`frets ${x.lo}–${x.hi}`, `starts on ${ROLE[x.notes[0].r]}`];
      if (S.sys === 'skip') bits.push(x.missing && x.missing.length ? `leaves out the ${x.missing.join(' and ')}: try another string set` : x.jumps ? `jumps past ${x.jumps} chord tone${x.jumps > 1 ? 's' : ''}` : 'every chord tone in order');
      if (S.sys === 'inv' || S.sys === 'pos') bits.push(`${Object.keys(per).length} strings`);
      if (x.hi - x.lo >= 5) bits.push(`${x.hi - x.lo + 1}-fret stretch`);
      return bits.join(' · ');
    };
    $('#sysCards').innerHTML = shapes.length ? shapes.map((x, k) => {
      const id = 'y' + k, items = run(x.notes.concat(x.notes.slice(0, -1).reverse()));
      PLAY[id] = { items: items.map(it => ({ p: it.p, mark: it.mark })), segs: [{ n: items.length, c: bk(pc, S.q) }] };
      return `<article class="card sc c${k % 6}"><header class="sch"><h3><span class="num c${k % 6}">${k + 1}</span>${esc(title(x))}</h3><button type="button" class="btn sm" data-play="${id}" aria-label="Play ${esc(title(x))} up and back">▶ Play</button></header>
        <p class="meta">${esc(meta(x))}</p>
        <div class="dg">${shapeSVG(asShape(x), g, ch, k)}</div>
        ${tabBox(tabSVG([{ label: '', items }], t.names))}</article>`;
    }).join('') : '<p class="cap">No shape fits in one position here.</p>';
    $('#sysCards').className = 'cards' + (S.sys === 'pos' || S.sys === 'inv' ? ' wide' : '');
    /* drills: one along this chord's shapes, one through the key's chords */
    const ds = [];
    if (info.drill && shapes.length > 1) {
      const segs = shapes.map((x, k) => {
        const seq = S.sys === 'pos' ? (k % 2 ? x.notes.slice().reverse() : x.notes) : x.notes.concat(x.notes.slice(0, -1).reverse());
        return { label: title(x), items: run(seq), c: bk(pc, S.q) };
      });
      ds.push({ id: 'y1', title: info.drill[0], text: info.drill[1], segs });
    }
    const sroot = G.ROOTS[S.sKey], smode = G.MODE[S.sMode], sev = SEV.indexOf(S.q) >= 0, segs = [];
    let prev = shapes.length ? AS.centre(shapes[0]) : 7;
    G.chordsOf(smode, sroot).forEach(c => {
      const tri = G.QIV[c.q3]; if (!tri) return;
      const civ = sev && G.Q7IV[c.q7] != null ? tri.concat([G.Q7IV[c.q7]]) : tri.slice();
      const list = sysOf(c.rootPc, civ, t); if (!list.length) return;
      const x = list.slice().sort((a, b) => Math.abs(AS.centre(a) - prev) - Math.abs(AS.centre(b) - prev))[0];
      prev = AS.centre(x);
      segs.push({ label: sev && G.Q7IV[c.q7] != null ? c.sev : c.tri, items: run(x.notes.concat(x.notes.slice(0, -1).reverse())), c: window.GRB ? window.GRB.chord(c.rootPc, civ, c.tri) : null });
    });
    if (segs.length > 1) ds.push({ id: 'y2', title: `Through ${sroot.n} ${smode.name}`, text: `Every ${sev ? '7th chord' : 'triad'} of the key in order, each shape the one nearest the last, so the hand moves as little as the system allows.${smode.down ? ' This is the rising form.' : ''}`, segs });
    $('#sysDrills').innerHTML = ds.map(d => {
      PLAY[d.id] = { items: d.segs.flatMap(sg => sg.items.map(it => ({ p: it.p, mark: it.mark }))), segs: d.segs.map(sg => ({ n: sg.items.length, c: sg.c })) };
      return `<article class="drill"><header class="sch"><h3>${esc(d.title)}</h3><button type="button" class="btn sm" data-play="${d.id}">▶ Play</button></header><p class="meta">${esc(d.text)}</p><div class="tabw">${tabSVG(d.segs, t.names).svg}</div></article>`;
    }).join('');
    $('#sysSrc').textContent = `Sources: ${info.src} (listed at the foot of this tab).`;
  }

  /* ---------------- render ---------------- */
  function renderMain() {
    const pc = G.ROOTS[S.root].pc, ch = chord(pc, S.q), c = { pc, iv: A.AQ[S.q].iv.slice() };
    $('#arCName').textContent = ch.name;
    $('#arCWhat').textContent = `${A.AQ[S.q].name} arpeggio`;
    $('#arCNotes').innerHTML = ch.notes.map((nm, i) => `<span class="cn r${i}"><b>${esc(nm)}</b><i>${esc(ch.lab[i])}</i></span>`).join('');
    $('#arpLinks').innerHTML = app.link('auditioner', `Add ${ch.name} to the progression`, { add: c }) + app.link('triads', `${ch.name} as triad grips`, { chord: c });
    $('#pSweep').hidden = S.sys !== 'sweep'; $('#pSys').hidden = S.sys === 'sweep';
    if (S.sys === 'sweep') renderSweep(); else renderSys();
  }
  function renderSweep() {
    const t = tun(), N = t.strings.length, v = narrow();
    if (S.n < 3 || S.n > N) S.n = Math.min(5, N);
    const gs = groups(t, S.n);
    if (S.grp < 0 || S.grp >= gs.length) S.grp = 0;
    const g = gs[S.grp], pc = G.ROOTS[S.root].pc, ch = chord(pc, S.q), to = S.range === '24' ? 24 : 15;
    $('#counts').innerHTML = [3, 4, 5, 6, 7].filter(k => k <= N).map(k => `<button type="button" data-n="${k}" aria-pressed="${S.n === k}">${k} strings</button>`).join('');
    $('#groups').innerHTML = gs.map((gg, i) => `<button type="button" data-g="${i}" aria-pressed="${S.grp === i}">${gg.label}<small>${esc(gg.names.join(' '))}</small></button>`).join('');
    $('#arRange').innerHTML = [['15', 'Frets 0–15'], ['24', v ? '0–24' : 'Whole neck 0–24']].map(o => `<button type="button" data-range="${o[0]}" aria-pressed="${S.range === o[0]}">${o[1]}</button>`).join('');
    const shapes = A.pick(pc, S.q, g.S);
    $('#where').textContent = `${shapes.length} shape${shapes.length === 1 ? '' : 's'} on strings ${g.label} (${g.names.join(' ')}), ${t.name}`;
    $('#neck').innerHTML = shapes.length ? neckSVG(shapes, g, ch, to, v) : '<p class="cap">No sweepable shape fits a five-fret box here.</p>';
    $('#neck').className = 'neckwrap' + (v ? ' v' : '');
    $('#cards').innerHTML = shapes.map((x, k) => {
      const cyc = A.cycle(x), id = 's' + k, items = cyc.map(c => ({ p: c.n.p, mark: c.mark }));
      PLAY[id] = { items, segs: [{ n: items.length, c: bk(pc, S.q) }] };
      const per = x.per.map((c, s) => c === 2 ? N - (g.lo + s) : null).filter(Boolean);
      const low = x.notes.find(m => m.r === 0), lowStr = low ? N - (g.lo + low.s) : null;
      const bits = [`starts on ${ROLE[x.start]}`, lowStr ? `lowest root on string ${lowStr}` : 'no root in the shape', per.length ? `two notes on string${per.length > 1 ? 's' : ''} ${per.length > 1 ? per.slice(0, -1).join(', ') + ' and ' + per[per.length - 1] : per[0]}` : 'one note per string'];
      if (x.ext) bits.push('dashed note: stretch or tap');
      return `<article class="card sc c${k % 6}"><header class="sch"><h3><span class="num c${k % 6}">${k + 1}</span>Frets ${x.lo}–${x.max}</h3><button type="button" class="btn sm" data-play="${id}" aria-label="Play shape ${k + 1} up and back">▶ Play</button></header>
        <p class="meta">${esc(bits.join(' · '))}</p>
        <div class="dg">${shapeSVG(x, g, ch, k)}</div>
        ${tabBox(tabSVG([segOf('', x)], g.names))}</article>`;
    }).join('');
    const widest = Math.max(0, ...shapes.map(x => 30 + (x.notes.length * 2 - 1) * 21));
    $('#cards').className = 'cards' + (widest > 440 ? ' wide' : '');
    const ds = shapes.length ? drills(shapes, g, gs, ch, to) : [];
    $('#drills').innerHTML = ds.map(d => {
      let tab = '';
      if (d.groups) {
        const items = [];
        tab = d.groups.map(sg => { const s1 = segOf(`Strings ${sg.g.label}`, sg.x); items.push(...s1.items); return `<div class="tabw">${tabSVG([s1], sg.g.names).svg}</div>`; }).join('');
        PLAY[d.id] = { items, segs: [{ n: items.length, c: bk(pc, S.q) }] };
      } else {
        PLAY[d.id] = { items: d.segs.flatMap(s1 => s1.items), segs: d.segs.map(s1 => ({ n: s1.items.length, c: s1.c || bk(pc, S.q) })) };
        tab = `<div class="tabw">${tabSVG(d.segs, d.names).svg}</div>`;
      }
      return `<article class="drill"><header class="sch"><h3>${esc(d.title)}</h3><button type="button" class="btn sm" data-play="${d.id}">▶ Play</button></header><p class="meta">${esc(d.text)}</p>${tab}</article>`;
    }).join('');
    $('#arNote').textContent = t.drop && g.lo === 0 ? `${t.name}: this group includes the dropped string, a 5th below its neighbour instead of a 4th, so these shapes differ from the standard-tuning ones.` : '';
  }
  /* follow the key: a new key or scale in the settings bar loads its home chord */
  let lastKey = null;
  function render() {
    app.load(S, SHARE);
    const k = S.sKey + '|' + S.sMode;
    if (lastKey !== null && lastKey !== k) {
      const c = G.chordsOf(G.MODE[S.sMode], G.ROOTS[S.sKey])[0];
      if (c && A.AQ[c.q3]) { S.root = c.rootPc; S.q = c.q3; save(); }
    }
    lastKey = k;
    renderControls(); renderMain();
  }
  /* a chord passed from another tab, or a request to show the scale's arpeggios */
  function open(p) {
    if (!p) return;
    const c = p.chord;
    if (c && Array.isArray(c.iv)) {
      /* the exact chord if this tab has it, otherwise its 7th chord or triad (the link that sends it says which) */
      const key = c.iv.map(x => G.mod(x, 12)).join(','), q = A.QORD.find(x => A.AQ[x].iv.join(',') === key) || A.QORD.find(x => A.AQ[x].iv.join(',') === c.iv.slice(0, 4).map(x => G.mod(x, 12)).join(',')) || A.QORD.find(x => A.AQ[x].iv.join(',') === c.iv.slice(0, 3).join(','));
      if (q) { S.root = G.mod(c.pc, 12); S.q = q; }
    }
    if (p.sys && VALID.sys.indexOf(p.sys) >= 0) S.sys = p.sys;
    if ((c && Array.isArray(c.iv)) || p.sys) { save(); renderControls(); renderMain(); }
    if (p.scale) { const b = $('#scaleBox'); if (b) { b.open = true; b.scrollIntoView(); } }
  }

  root.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) {
      if (b.dataset.go) return;
      if (b.dataset.sys) { if (S.sys !== b.dataset.sys) { S.sys = b.dataset.sys; save(); renderControls(); renderMain(); } return; }
      if (b.dataset.par) { const k = +b.dataset.par; if (S.par !== k) { S.par = k; save(); renderMain(); } return; }
      if (b.dataset.q) { const pc = b.dataset.pc != null ? +b.dataset.pc : null; if (S.q !== b.dataset.q || (pc != null && S.root !== pc)) { S.q = b.dataset.q; if (pc != null) S.root = pc; save(); render(); } return; }
      if (b.dataset.n) { const k = +b.dataset.n; if (S.n !== k) { S.n = k; S.grp = 0; save(); renderSweep(); } return; }
      if (b.dataset.g) { const k = +b.dataset.g; if (S.grp !== k) { S.grp = k; save(); renderSweep(); } return; }
      if (b.dataset.range) { if (S.range !== b.dataset.range) { S.range = b.dataset.range; save(); renderMain(); } return; }
      if (b.dataset.play) {
        const x = PLAY[b.dataset.play]; if (!x) return;
        const t0 = AU.seq(x.items.concat(x.items.slice(1)), DUR[S.speed]);
        if (t0 && window.GRB) window.GRB.under(t0, 0, plan(x.segs, DUR[S.speed]), AU.io());
        return;
      }
      return;
    }
    const d = e.target.closest('[data-m]');
    if (d) AU.one(+d.dataset.m);
  });
  const onMq = () => renderMain();
  if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
  const sbx = $('#scaleBox'); if (sbx && !narrow()) sbx.open = true;
  lastKey = S.sKey + '|' + S.sMode;
  return { render, open, stop: () => AU.stop(), auto: () => bk(G.ROOTS[S.root].pc, S.q) };
});
