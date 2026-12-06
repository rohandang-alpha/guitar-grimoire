/* Grimoire Volume III · tapping: exercises generated in your key, scale and tuning. Uses GR (engine.js) and GR.A (arp.js). */
{
  const G = window.GR, A = G.A;
  const $ = s => document.querySelector(s), esc = G.esc;

  /* ---------------- state ---------------- */
  const SIX = ['d6', 'e6', 'dd6', 'dc6', 'db6'], SEVEN = ['b7', 'a7'];
  const DEF = { root: 11, mode: 'aeolian', inst: 'seven', six: 'd6', seven: 'b7', speed: 'med' };
  const SKEY = 'grimoire-tapping-v1';
  const S = Object.assign({}, DEF);
  try { const sv = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (sv) Object.keys(DEF).forEach(k => { if (sv[k] !== undefined) S[k] = sv[k]; }); } catch (e) {}
  const SHARE = { root: 'root', mode: 'mode', inst: 'inst', six: 'six', seven: 'seven' };   /* settings shared across the site (js/shared.js), when present */
  if (window.GRS) window.GRS.load(S, SHARE);
  const VALID = { inst: ['six', 'seven'], six: SIX, seven: SEVEN, speed: ['slow', 'med', 'fast'] };
  Object.keys(VALID).forEach(k => { if (VALID[k].indexOf(S[k]) < 0) S[k] = DEF[k]; });
  if (!(Number.isInteger(S.root) && S.root >= 0 && S.root < 12)) S.root = DEF.root;
  if (!G.MODE[S.mode]) S.mode = DEF.mode;
  function save() { try { const o = {}; Object.keys(DEF).forEach(k => { o[k] = S[k]; }); localStorage.setItem(SKEY, JSON.stringify(o)); } catch (e) {} if (window.GRS) window.GRS.save(S, SHARE); }
  const tun = () => G.TUN[S.inst === 'six' ? S.six : S.seven];
  const ROOT = () => G.ROOTS[S.root], MODE = () => G.MODE[S.mode];
  const DUR = { slow: 0.21, med: 0.13, fast: 0.085 };
  const TRI = ['maj', 'min', 'dim', 'aug'];
  const Q7I = { maj7: [0, 4, 7, 11], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], 'm7♭5': [0, 3, 6, 10], '°7': [0, 3, 6, 9], 'm(maj7)': [0, 3, 7, 11], 'maj7♯5': [0, 4, 8, 11], '7♯5': [0, 4, 8, 10], '7♭5': [0, 4, 6, 10], '°(maj7)': [0, 3, 6, 11], 'maj7♭5': [0, 4, 6, 11], 'm7♯5': [0, 3, 8, 10], m6: [0, 3, 7, 9], '6': [0, 4, 7, 9] };

  /* ---------------- music helpers ---------------- */
  const pcsOf = (pc, q) => G.QIV[q].map(x => G.mod(pc + x, 12));
  const next = (p, pcs) => { for (let x = p + 1; x <= p + 12; x++) if (pcs.indexOf(G.mod(x, 12)) >= 0) return x; return null; };
  const near = (list, target) => list.slice().sort((a, b) => Math.abs(a.lo - target) - Math.abs(b.lo - target) || a.lo - b.lo)[0];
  /* the changes every exercise runs through: i–♭VI–♭VII–V in minor, I–vi–IV–V in major, symmetric moves otherwise */
  function changes() {
    const m = MODE(), r = ROOT(), up = G.chordsOf(m, r), ok = c => c && TRI.indexOf(c.q3) >= 0;
    let list;
    if (m.down) { const dn = G.chordsOf(m, r, 'down'); list = [up[0], dn[5], dn[6], up[4]]; }
    else if (m.deg.length === 7) list = (['min', 'dim'].indexOf(up[0].q3) >= 0 ? [0, 5, 6, 4] : [0, 5, 3, 4]).map(i => up[i]);
    else list = [0, 2, 4, 6].map(i => up[i]);
    list = list.filter(ok);
    if (list.length < 3) list = up.filter(ok).slice(0, 4);
    return list.map(c => ({ pc: c.rootPc, q: c.q3, pcs: pcsOf(c.rootPc, c.q3), name: c.tri, num: c.num, sev: c.sev,
      pcs7: Q7I[c.q7] ? Q7I[c.q7].map(x => G.mod(c.rootPc + x, 12)) : null }));
  }
  const strNum = (t, si) => t.length - si;

  /* ---------------- generators: each returns tab segments ---------------- */
  /* 1 · one string through the changes: tap, pull-off, hammer-on */
  function exOneString() {
    const t = tun().strings, si = t.length - 2, segs = [];
    let pos = 7;
    changes().forEach(c => {
      let best = null;
      for (let f1 = 1; f1 <= 19; f1++) {
        const p1 = t[si] + f1; if (c.pcs.indexOf(G.mod(p1, 12)) < 0) continue;
        const p2 = next(p1, c.pcs), p3 = next(p2, c.pcs), f2 = p2 - t[si], f3 = p3 - t[si];
        if (f2 - f1 > 5 || f3 - f2 < 3 || f3 > 22) continue;
        const sc = Math.abs(f1 - pos); if (!best || sc < best.sc) best = { f1, f2, f3, p1, p2, p3, sc };
      }
      if (!best) return;
      pos = best.f1;
      const items = [];
      for (let k = 0; k < 2; k++) items.push({ s: si, f: best.f3, p: best.p3, mark: 'T' }, { s: si, f: best.f1, p: best.p1, mark: 'p' }, { s: si, f: best.f2, p: best.p2, mark: 'h' });
      segs.push({ label: c.name, items });
    });
    return segs;
  }
  /* 3NPS box on the top strings, in a mid-neck position */
  function box3(nStr) {
    const t = tun().strings, N = t.length, m = MODE(), r = ROOT();
    let best = null;
    for (let pos = 1; pos <= m.deg.length; pos++) {
      const nb = G.npsBox(m, r, t, pos, 3).filter(n => n.s >= N - nStr);
      if (nb.length < nStr * 3) continue;
      const lo = Math.min(...nb.map(n => n.f)), hi = Math.max(...nb.map(n => n.f));
      if (hi > 20) continue;
      const sc = Math.abs(lo - 7); if (!best || sc < best.sc) best = { nb, sc };
    }
    if (!best) return null;
    const by = {}; best.nb.forEach(n => (by[n.s] = by[n.s] || []).push({ s: n.s, f: n.f, p: n.midi }));
    return Object.keys(by).map(Number).sort((a, b) => a - b).map(s => by[s].sort((a, b) => a.f - b.f));
  }
  /* 2a · linear tapping (Greg Howe): two fretted notes and a tap per string */
  function exLinear() {
    const rows = box3(4); if (!rows) return [];
    const up = [], down = [];
    rows.forEach((r, i) => up.push(Object.assign({ mark: i ? 'L' : '⊓' }, r[0]), Object.assign({ mark: 'h' }, r[1]), Object.assign({ mark: 'T' }, r[2])));
    rows.slice().reverse().forEach((r, i) => { if (i) down.push(Object.assign({ mark: 'T' }, r[2])); down.push(Object.assign({ mark: 'p' }, r[1]), Object.assign({ mark: 'p' }, r[0])); });
    return [{ label: 'Up', items: up }, { label: 'Down', items: down }];
  }
  /* 2b · Martone's order on each string: low, high, low, mid, high, mid */
  function exMartone() {
    const rows = box3(3); if (!rows) return [];
    const items = [];
    rows.forEach((r, i) => {
      const [lo, mid, hi] = r;
      items.push(Object.assign({ mark: i ? 'L' : '⊓' }, lo), Object.assign({ mark: 'T' }, hi), Object.assign({ mark: 'p' }, lo), Object.assign({ mark: 'h' }, mid), Object.assign({ mark: 'T' }, hi), Object.assign({ mark: 'p' }, mid));
    });
    return [{ label: 'Low · high · low · mid · high · mid', items }];
  }
  /* 3 · sweep up, tap above the shape, sweep down */
  function exSweepTap() {
    const t = tun().strings, N = t.length, c = changes()[0];
    if (!c || !A.AQ[c.q]) return [];
    const S5 = t.slice(N - 5), list = A.pick(c.pc, c.q, S5).flatMap(x => A.copies(x)).filter(x => x.max <= 15 && x.lo >= 1);
    if (!list.length) return [];
    const x = near(list, 8), notes = x.notes.filter(n => !n.ext).map(n => ({ s: n.s + N - 5, f: n.f, p: n.p }));
    const top = notes[notes.length - 1], ts = N - 1;
    let p1 = next(top.p, c.pcs); while (p1 - t[ts] < top.f + 2) p1 = next(p1, c.pcs);
    const p2 = next(p1, c.pcs), f1 = p1 - t[ts], f2 = p2 - t[ts];
    if (f2 > 24) return [];
    const items = notes.map((n, i) => Object.assign({ mark: i && notes[i - 1].s === n.s ? 'h' : '⊓' }, n));
    items.push({ s: ts, f: f1, p: p1, mark: 'T' }, { s: ts, f: f2, p: p2, mark: 'T' }, { s: ts, f: f1, p: p1, mark: 'p' }, Object.assign({ mark: 'p' }, top));
    for (let i = notes.length - 2; i >= 0; i--) items.push(Object.assign({ mark: notes[i + 1].s === notes[i].s ? 'p' : 'V' }, notes[i]));
    return [{ label: `${c.name}: sweep up, two taps, sweep down`, items }];
  }
  /* 4 · string-skipping tapped arpeggio, three notes per string on strings 5, 3 and 1 */
  function exSkip(seventh) {
    const t = tun().strings, N = t.length, strs = [N - 5, N - 3, N - 1], segs = [];
    changes().filter(c => !seventh || c.pcs7).slice(0, 2).forEach(c => {
      const pcs = seventh ? c.pcs7 : c.pcs;
      let best = null;
      for (let f0 = 2; f0 <= 12; f0++) {
        const p0 = t[strs[0]] + f0; if (pcs.indexOf(G.mod(p0, 12)) < 0) continue;
        const seq = [p0]; for (let k = 1; k < 9; k++) seq.push(next(seq[k - 1], pcs));
        const rows = strs.map((s, k) => [seq[3 * k], seq[3 * k + 1], seq[3 * k + 2]].map(p => ({ s, f: p - t[s], p })));
        const ok = rows.every(r => r[0].f >= 1 && r[1].f - r[0].f >= 1 && r[1].f - r[0].f <= 5 && r[2].f - r[1].f >= 2 && r[2].f <= 22);
        if (!ok) continue;
        const shift = Math.abs(rows[1][0].f - rows[0][0].f) + Math.abs(rows[2][0].f - rows[1][0].f);
        const sc = shift + Math.abs(f0 - 7) * 0.8 + 1.5 * rows.filter(r => r[1].f - r[0].f >= 5).length + rows.filter(r => r[2].f - r[1].f < 3).length;
        if (!best || sc < best.sc) best = { rows, sc };
      }
      if (!best) return;
      const items = [];
      best.rows.forEach((r, i) => items.push(Object.assign({ mark: i ? 'L' : '⊓' }, r[0]), Object.assign({ mark: 'h' }, r[1]), Object.assign({ mark: 'T' }, r[2])));
      best.rows.slice().reverse().forEach((r, i) => { if (i) items.push(Object.assign({ mark: 'T' }, r[2])); items.push(Object.assign({ mark: 'p' }, r[1]), Object.assign({ mark: 'p' }, r[0])); });
      segs.push({ label: seventh ? c.sev : c.name, items });
    });
    return segs;
  }
  /* fretting-hand pair (root + 5th or 3rd) on strings 5 and 4, picking-hand pair on strings 2 and 1 */
  function twoHandVoicing(c, pos) {
    const t = tun().strings, N = t.length, L1 = N - 5, L2 = N - 4, R1 = N - 2, R2 = N - 1, third = G.mod(c.pcs[1], 12);
    let best = null;
    for (let fr = 1; fr <= 12; fr++) {
      const pc1 = G.mod(t[L1] + fr, 12); if (c.pcs.indexOf(pc1) < 0) continue;
      const inv = pc1 === c.pc ? 0 : 2.5;   /* root in the bass when it fits, otherwise an inversion */
      for (let f2 = Math.max(1, fr - 2); f2 <= fr + 3; f2++) {
        const p2 = t[L2] + f2, pc2 = G.mod(p2, 12); if (c.pcs.indexOf(pc2) < 0 || pc2 === pc1) continue;
        for (let a = fr + 5; a <= fr + 13; a++) for (let b = a - 2; b <= a + 3; b++) {
          if (a > 22 || b > 22 || b < 1) continue;
          const pa = t[R1] + a, pb = t[R2] + b;
          if (c.pcs.indexOf(G.mod(pa, 12)) < 0 || c.pcs.indexOf(G.mod(pb, 12)) < 0 || pa === pb || pa <= p2 || pb <= pa) continue;
          const has3 = [pc1, pc2, G.mod(pa, 12), G.mod(pb, 12)].indexOf(third) >= 0;
          const sc = inv + Math.abs(fr - pos) + Math.abs(a - (fr + 8)) * 0.4 + (has3 ? 0 : 3) + Math.abs(a - b) * 0.3;
          if (!best || sc < best.sc) best = { sc, lh: [{ s: L1, f: fr, p: t[L1] + fr }, { s: L2, f: f2, p: p2 }], rh: [{ s: R1, f: a, p: pa }, { s: R2, f: b, p: pb }] };
        }
      }
    }
    return best;
  }
  /* 5 · two-hand broken chords: fretting hand taps two low notes, picking hand two high ones */
  function exTwoHand() {
    let pos = 5; const segs = [];
    changes().forEach(c => {
      const v = twoHandVoicing(c, pos); if (!v) return; pos = v.lh[0].f;
      const items = [];
      for (let k = 0; k < 2; k++) items.push(Object.assign({ mark: 'L', ring: 1 }, v.lh[0]), Object.assign({ mark: 'L', ring: 1 }, v.lh[1]), Object.assign({ mark: 'T', ring: 1 }, v.rh[0]), Object.assign({ mark: 'T', ring: 1 }, v.rh[1]));
      segs.push({ label: c.name, items });
    });
    return segs;
  }
  /* 6 · octave mirror: tap 12 frets above, pull off to the fretted note, one octave of the scale on the low strings */
  function exMirror() {
    const t = tun().strings, r = ROOT(), m = MODE();
    let lo = 0; while (lo < t.length - 2 && G.mod(r.pc - t[lo], 12) > 9) lo++;
    const f0 = G.mod(r.pc - t[lo], 12), base = t[lo] + f0, sem = G.sems(m).concat([12]);
    const items = [];
    sem.forEach(x => {
      const p = base + x; let s = lo, f = p - t[lo];
      if (f > f0 + 4) { s = lo + 1; f = p - t[lo + 1]; }
      if (f < 0 || f + 12 > 24) return;
      items.push({ s, f: f + 12, p: p + 12, mark: 'T' }, { s, f, p, mark: 'p' });
    });
    return [{ label: `${r.n} ${m.name}, strings ${strNum(t, lo)} and ${strNum(t, lo + 1)}`, items }];
  }
  /* 7 · tapped harmonics over the changes: hold the triad, tap the fret wire 12 frets higher */
  function exHarm() {
    const t = tun().strings, segs = [];
    changes().forEach(c => {
      const v = G.triadVoicing(c.pcs, t, 5); if (!v || Math.max(...v.fr) > 12) return;
      const held = v.strings.map((s, i) => ({ s, f: v.fr[i], p: t[s] + v.fr[i] }));
      const items = [{ multi: held, mark: 'hold' }];
      [0, 1, 2, 1].forEach(i => items.push({ s: held[i].s, f: held[i].f + 12, p: held[i].p + 12, mark: 'H', harm: true }));
      segs.push({ label: c.name, items });
    });
    return segs;
  }
  /* 8 · clean two-hand texture in 3+3+2: fretting hand alone, then a picking-hand double-stop */
  function exTexture() {
    let pos = 5; const segs = [];
    changes().forEach(c => {
      const v = twoHandVoicing(c, pos); if (!v) return; pos = v.lh[0].f;
      const L1 = Object.assign({ mark: 'L', ring: 1 }, v.lh[0]), L2 = Object.assign({ mark: 'L', ring: 1 }, v.lh[1]), RR = { multi: v.rh, mark: 'TT', ring: 1 };
      segs.push({ label: c.name, items: [L1, L2, RR, L1, L2, RR, L1, RR] });
    });
    return segs;
  }

  /* ---------------- tab ---------------- */
  const r1 = x => Math.round(x * 10) / 10;
  function tabSVG(segs, names) {
    const n = names.length, CW = 22, L = 20, LAB = segs.some(sg => sg.label) ? 16 : 0, MK = 15, SG = 13;
    const top = LAB + MK + 7;
    let x = L + 10; const cols = [];
    segs.forEach((sg, i) => { if (i) x += 12; sg.x0 = x - 6; sg.items.forEach(it => { const w = it.harm || (it.multi && it.multi.some(m => m.f > 9)) ? CW + 6 : CW; cols.push({ x: x + w / 2, it }); x += w; }); });
    const W = x + 6, H = top + (n - 1) * SG + 8, y = s => top + (n - 1 - s) * SG;
    const o = [`<svg class="tab" viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="Tab with tapping marks">`];
    for (let s = 0; s < n; s++) o.push(`<line class="tl" x1="${L}" y1="${r1(y(s))}" x2="${r1(W - 4)}" y2="${r1(y(s))}"/><text class="tn" x="${L - 5}" y="${r1(y(s) + 3.5)}">${esc(names[s])}</text>`);
    o.push(`<line class="tb" x1="${L}" y1="${r1(y(n - 1))}" x2="${L}" y2="${r1(y(0))}"/><line class="tb" x1="${r1(W - 4)}" y1="${r1(y(n - 1))}" x2="${r1(W - 4)}" y2="${r1(y(0))}"/>`);
    segs.forEach((sg, i) => {
      if (i) o.push(`<line class="tb" x1="${r1(sg.x0)}" y1="${r1(y(n - 1))}" x2="${r1(sg.x0)}" y2="${r1(y(0))}"/>`);
      if (sg.label) o.push(`<text class="tlab" x="${r1(sg.x0 + 4)}" y="12">${esc(sg.label)}</text>`);
    });
    const num = (s, f, cls, cx) => { const txt = cls.indexOf('harm') >= 0 ? `<${f}>` : String(f), w = txt.length > 2 ? 22 : txt.length > 1 ? 13 : 8; return `<rect class="tbg" x="${r1(cx - w / 2)}" y="${r1(y(s) - 6)}" width="${w}" height="12"/><text class="tf ${cls}" x="${r1(cx)}" y="${r1(y(s) + 4)}">${esc(txt)}</text>`; };
    cols.forEach(c => {
      const it = c.it, cls = it.mark === 'T' || it.mark === 'TT' ? 'tap' : it.mark === 'L' ? 'lh' : it.harm ? 'harm' : '';
      if (it.multi) it.multi.forEach(m => o.push(num(m.s, m.f, cls, c.x)));
      else o.push(num(it.s, it.f, cls, c.x));
      const mk = it.mark === 'hold' ? '' : it.mark === 'TT' ? 'T' : it.mark;
      if (mk) o.push(`<text class="mk ${cls || (mk === 'h' || mk === 'p' ? 'lg' : 'pk')}" x="${r1(c.x)}" y="${r1(LAB + MK)}">${esc(mk)}</text>`);
    });
    o.push('</svg>');
    return { svg: o.join(''), W };
  }

  /* ---------------- audio ---------------- */
  const AU = (() => {
    let ctx = null, out = null, srcs = [];
    const cache = {};
    function init() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      out = ctx.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 4; out.connect(ctx.destination);
      return ctx;
    }
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    function ks(m) {
      if (cache[m]) return cache[m];
      const sr = ctx.sampleRate, f = hz(m), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 1.8);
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
      const g = ctx.createGain(); g.gain.setValueAtTime(vel, t); g.gain.setTargetAtTime(0, t + len, 0.03);
      s.connect(g); g.connect(out); s.start(t); s.stop(t + len + 0.4);
      srcs.push(s); s.onended = () => { const k = srcs.indexOf(s); if (k >= 0) srcs.splice(k, 1); };
    }
    function bell(m, t, vel) {
      if (!init()) return;
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = hz(m);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vel, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      o.connect(g); g.connect(out); o.start(t); o.stop(t + 1.5); srcs.push(o);
    }
    function seq(items, dur) {
      stop(); if (!init()) return 0;
      const t0 = ctx.currentTime + 0.08;
      items.forEach((it, i) => {
        const t = t0 + i * dur;
        if (it.multi) it.multi.forEach(m => note(m.p, t, it.mark === 'hold' ? dur * 5 : it.ring ? dur * 3 : dur * 1.6, it.mark === 'hold' ? 0.16 : 0.24));
        else if (it.harm) bell(it.p, t, 0.22);
        else note(it.p, t, it.ring ? dur * 3.5 : dur * 1.08, it.mark === 'T' ? 0.32 : it.mark === 'p' || it.mark === 'h' || it.mark === 'L' ? 0.24 : 0.3);
      });
      return t0;
    }
    function stop() { srcs.slice().forEach(s => { try { s.stop(); } catch (e) {} }); srcs = []; if (window.GRB) window.GRB.stop(); }
    const io = () => (ctx ? { ctx, out } : null);
    return { seq, stop, init, io };
  })();

  /* ---------------- render ---------------- */
  const EX = { oneString: exOneString, linear: exLinear, martone: exMartone, sweepTap: exSweepTap, skip: () => exSkip(false), skip7: () => exSkip(true), twoHand: exTwoHand, mirror: exMirror, harm: exHarm, texture: exTexture };
  const PLAY = {};
  function seg(sel, key, opts) {
    const el = $(sel);
    el.innerHTML = opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${S[key] === o[0]}">${o[1]}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('button[data-v]'); if (!b || S[key] === b.dataset.v) return; S[key] = b.dataset.v; save(); render(); };
  }
  function renderControls() {
    const k = $('#key');
    k.innerHTML = G.ROOTS.map((x, i) => `<option value="${i}"${i === S.root ? ' selected' : ''}>${esc(x.n)}</option>`).join('');
    k.onchange = () => { S.root = +k.value; save(); render(); };
    const m = $('#mode');
    m.innerHTML = Object.keys(G.FAM).map(f => `<optgroup label="${esc(G.FAM[f])}">${G.MODES.filter(x => x.fam === f).map(x => `<option value="${x.id}"${x.id === S.mode ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('');
    m.onchange = () => { S.mode = m.value; save(); render(); };
    seg('#inst', 'inst', [['seven', '7-string'], ['six', '6-string']]);
    const tn = $('#tuning'), list = S.inst === 'six' ? SIX : SEVEN, cur = S.inst === 'six' ? S.six : S.seven;
    tn.innerHTML = list.map(x => `<option value="${x}"${x === cur ? ' selected' : ''}>${esc(G.TUN[x].name)} · ${esc(G.TUN[x].names.join(' '))}</option>`).join('');
    tn.onchange = () => { S[S.inst] = tn.value; save(); render(); };
    seg('#speed', 'speed', [['slow', 'Slow'], ['med', 'Medium'], ['fast', 'Fast']]);
  }
  /* the backing chord for a tab segment (js/backing.js): the chord in its label, or the home chord for scale runs */
  function chordFor(label, ch) {
    if (!window.GRB || !ch.length) return null;
    const L = String(label || ''), c = ch.find(x => L === x.name || L === x.sev || L.indexOf(x.name + ':') === 0) || ch[0], sev = L === c.sev && c.pcs7;
    const pcs = sev ? c.pcs7 : c.pcs;
    return window.GRB.chord(c.pc, pcs.map(p => G.mod(p - c.pc, 12)).sort((a, b) => a - b), sev ? c.sev : c.name);
  }
  function render() {
    renderControls();
    if (window.GRB) window.GRB.refresh();
    const t = tun(), ch = changes();
    $('#changes').innerHTML = `${esc(ROOT().n)} ${esc(MODE().name)} · the exercises run through <b>${ch.map(c => esc(c.name)).join(' – ')}</b> (${ch.map(c => esc(c.num)).join(' – ')}) on ${esc(t.inst)} ${esc(t.name)}.`;
    Object.keys(EX).forEach(id => {
      const el = document.querySelector(`[data-ex="${id}"]`); if (!el) return;
      let segs = [];
      try { segs = EX[id](); } catch (e) { segs = []; }
      if (!segs.length) { el.innerHTML = '<p class="cap">This exercise does not fit this key and tuning; try another root.</p>'; PLAY[id] = null; return; }
      const r = tabSVG(segs, t.names);
      PLAY[id] = { items: segs.flatMap(sg => sg.items), segs: segs.map(sg => ({ n: sg.items.length, c: chordFor(sg.label, ch) })) };
      el.innerHTML = `<div class="tabw"><div class="tabin" style="min-width:${Math.round(r.W * 0.85)}px;max-width:${Math.round(r.W)}px">${r.svg}</div></div><div class="btns"><button type="button" class="btn sm" data-play="${id}">▶ Play</button></div>`;
    });
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.play) {
      const x = PLAY[b.dataset.play]; if (!x) return;
      const dur = DUR[S.speed], t0 = AU.seq(x.items.concat(x.items), dur);
      if (t0 && window.GRB) {
        const plan = []; let t = 0;
        [0, 1].forEach(() => x.segs.forEach(sg => { plan.push({ t, d: sg.n * dur, c: sg.c }); t += sg.n * dur; }));
        plan[plan.length - 1].d += 1;
        window.GRB.under(t0, 0, plan, AU.io());
      }
      return;
    }
    if (b.id === 'stop') AU.stop();
  });
  if (window.GRB) window.GRB.mount($('#backing'), () => ({ follow: true, short: 'follows', text: 'Follows the chords of each exercise; scale runs play over the home chord.' }));
  render();
}
