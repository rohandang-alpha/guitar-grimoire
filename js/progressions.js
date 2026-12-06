/* Guitar Grimoire · Progression Auditioner (a section of the app).
   Chords are stored as semitones above the key root plus their intervals, so changing the key transposes the progression.
   Each chord gets the scale that fits it with the fewest changes to the key; the progression loops with a backing style
   and, if chosen, a line on top built from the key's scale, each chord's scale, its pentatonic, arpeggios or voice-led triads. */
GG.section('auditioner', function (root, app) {
  const G = window.GR, T = G.T, B = window.GRB, $ = s => root.querySelector(s), esc = G.esc, mod = x => G.mod(x, 12);
  const SIX = ['d6', 'e6', 'dd6', 'dc6', 'db6'], SEVEN = ['b7', 'a7'];
  const SKEY = 'grimoire-prog-v1';
  const STYLES = [['strum', 'Strum: open chords'], ['pad', 'Pad: sustained'], ['tremolo', 'Tremolo: post-rock, blackgaze'], ['arp', 'Arpeggio: picked'], ['power', 'Power chords: palm-muted']];
  const OVERS = [['none', 'Nothing: just the chords'], ['scale', "The key's scale"], ['cscale', "Each chord's own scale"], ['pent', "Each chord's pentatonic"], ['arp', 'Arpeggios of each chord'], ['triad', 'Voice-led triads']];
  const DEF = { root: 11, mode: 'aeolian', inst: 'seven', six: 'd6', seven: 'b7', bpm: 100, beats: 4, style: 'strum', over: 'cscale', loop: true, pos: 1, lab: 'chord', slots: null };
  const SHARE = { root: 'root', mode: 'mode', inst: 'inst', six: 'six', seven: 'seven' };
  const S = Object.assign({}, DEF);
  try { Object.assign(S, JSON.parse(localStorage.getItem(SKEY) || '{}')); } catch (e) {}
  app.load(S, SHARE);
  if (!(Number.isInteger(S.root) && S.root >= 0 && S.root < 12)) S.root = DEF.root;
  if (!G.MODE[S.mode]) S.mode = DEF.mode;
  if (['six', 'seven'].indexOf(S.inst) < 0) S.inst = DEF.inst;
  if (SIX.indexOf(S.six) < 0) S.six = DEF.six;
  if (SEVEN.indexOf(S.seven) < 0) S.seven = DEF.seven;
  if (!(Number.isInteger(S.bpm) && S.bpm >= 50 && S.bpm <= 220)) S.bpm = DEF.bpm;
  if ([2, 4, 8].indexOf(S.beats) < 0) S.beats = DEF.beats;
  if (!STYLES.some(o => o[0] === S.style)) S.style = DEF.style;
  if (!OVERS.some(o => o[0] === S.over)) S.over = DEF.over;
  S.loop = S.loop !== false;
  if (!(Number.isInteger(S.pos) && S.pos >= 1 && S.pos <= 5)) S.pos = DEF.pos;
  if (['chord', 'key', 'note'].indexOf(S.lab) < 0) S.lab = DEF.lab;
  const okSlot = x => x && Number.isInteger(x.rel) && x.rel >= 0 && x.rel < 12 && Array.isArray(x.iv) && x.iv.length >= 2 && x.iv.every(Number.isInteger) && Number.isInteger(x.beats) && x.beats >= 1 && x.beats <= 16;
  S.slots = Array.isArray(S.slots) ? S.slots.filter(okSlot).slice(0, 32) : null;
  function save() { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} }
  const ROOT = () => G.ROOTS[S.root], MODE = () => G.MODE[S.mode], TUN = () => G.TUN[S.inst === 'six' ? S.six : S.seven];
  const P = d => G.pretty(d), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  let H = null, sel = 0, cur = -1, playing = false, timers = [];

  /* ---------------- chords ---------------- */
  const EXTRA = { '0,4,6': '(♭5)', '0,2,6': 'sus2(♭5)', '0,4,8,10': '7♯5', '0,4,6,10': '7♭5', '0,3,7,9': 'm6', '0,4,7,9': '6', '0,3,6,11': '°(maj7)', '0,4,6,11': 'maj7♭5' };
  function suffix(iv) { const k = iv.join(','), q = B.QS.find(x => x[3].join(',') === k); return q ? q[1] : EXTRA[k] != null ? EXTRA[k] : ''; }
  function rootName(rel) { const pc = mod(H.root.pc + rel), i = H.pcs.indexOf(pc); return i >= 0 ? G.spell(H.root, H.tokens[i]) : T.triName(pc, 'maj', H.preferFlat).root; }
  const rootObj = rel => { const n = rootName(rel); return { n, l: 'CDEFGAB'.indexOf(n[0]), pc: mod(H.root.pc + rel) }; };
  const nameOf = sl => rootName(sl.rel) + suffix(sl.iv);
  const TRIQ = { '0,4,7': 'maj', '0,3,7': 'min', '0,3,6': 'dim', '0,4,8': 'aug', '0,2,7': 'sus', '0,5,7': 'sus4', '0,4,6': 'maj♭5', '0,2,6': 'sus2♭5', '0,5,10': 'q4' };
  const triQ = iv => TRIQ[iv.slice(0, 3).join(',')] || (iv.length === 2 ? 'pow' : 'maj');
  const NSUF = { '0,7': '5', '0,3,6': '°', '0,4,8': '+', '0,2,7': 'sus2', '0,5,7': 'sus4', '0,4,7,11': 'maj7', '0,4,7,10': '7', '0,3,7,10': '7', '0,3,6,10': 'ø7', '0,3,6,9': '°7',
    '0,3,7,11': '(maj7)', '0,4,8,11': '+maj7', '0,4,7,10,13': '7♭9', '0,4,7,10,15': '7♯9', '0,4,7,14': 'add9', '0,3,7,14': '(add9)', '0,4,6': '(♭5)', '0,2,6': 'sus2(♭5)', '0,4,8,10': '+7', '0,4,6,10': '7♭5', '0,3,7,9': '6', '0,4,7,9': '6',
    '0,4,7,11,14': 'maj9', '0,3,7,10,14': '9', '0,4,7,10,14': '9', '0,3,7,10,14,17': '11', '0,4,7,9,14': '6/9', '0,4,7,11,18': 'maj7♯11', '0,5,7,10': '7sus4', '0,5,10,15': ' 4ths' };
  function numeral(sl) {
    const q = triQ(sl.iv), m = /^(♭?)(.*)$/.exec(T.RN[sl.rel]);
    return m[1] + (q === 'min' || q === 'dim' ? m[2].toLowerCase() : m[2]) + (NSUF[sl.iv.join(',')] || '');
  }
  /* an engine chord (G.chordsOf) as a slot: its triad, or its 7th chord */
  function fromEngine(c, sev) {
    const iv = [0, mod(c.pcs[1] - c.pcs[0]), mod(c.pcs[2] - c.pcs[0])];
    if (sev) { const x = G.Q7IV[c.q7]; if (x == null) return null; iv.push(x); }
    return { rel: mod(c.rootPc - H.root.pc), iv, beats: S.beats };
  }
  const tri = (pc, q) => ({ rel: mod(pc - H.root.pc), iv: T.TQ[q].iv.slice(), beats: S.beats });

  /* ---------------- the scale over each chord ---------------- */
  const FAMR = { maj: 0, hm: 1, mm: 2, hx: 3, ex: 6 };
  /* of the 34 scales built on the chord's root whose home chord is this chord, the one that changes the fewest notes of the key */
  function chordScale(sl) {
    const key = H.pcs, pc = mod(H.root.pc + sl.rel), cp = sl.iv.map(x => mod(pc + x)), q = triQ(sl.iv);
    let best = null;
    G.MODES.forEach(m => {
      if (m.down) return;
      const pcs = G.sems(m).map(x => mod(pc + x));
      if (!cp.every(p => pcs.indexOf(p) >= 0)) return;
      if (['pow', 'sus', 'sus4', 'q4'].indexOf(q) < 0 && G.chordsOf(m, G.ROOTS[pc])[0].q3 !== q) return;
      const out = pcs.filter(p => key.indexOf(p) < 0).length, sc = out * 10 + FAMR[m.fam] + (pcs.length !== 7 ? 4 : 0);
      if (!best || sc < best.sc) best = { m, sc };
    });
    if (!best) return null;
    const r = rootObj(sl.rel), m = best.m, names = m.deg.map(d => G.spell(r, d)), pcs = G.sems(m).map(x => mod(r.pc + x));
    const keyNames = H.tokens.map(d => G.spell(H.root, d)), changes = [];
    pcs.forEach((p, i) => { if (key.indexOf(p) >= 0) return; const k = keyNames.find(n => n[0] === names[i][0]); changes.push(k ? `${k} → ${names[i]}` : `+ ${names[i]}`); });
    return { m, r, names, pcs, changes, parent: G.parentName(m, r) };
  }

  /* ---------------- sound ---------------- */
  const LO = 55, HI = 79;
  function pool(kind, sl, info) {
    const pc = mod(H.root.pc + sl.rel), chord = sl.iv.map(x => mod(pc + x));
    if (kind === 'arp' || kind === 'triad') return chord;
    if (kind === 'scale' || !info) return H.pcs;
    if (kind === 'pent') { const sk = G.pentSkeleton(info.m); return info.pcs.filter((p, i) => sk.role[i] !== 'add'); }
    return info.pcs;
  }
  /* a stepwise line through the pool: it starts each chord on the chord tone nearest the last note and keeps its direction */
  function line(pcs, chord, n, st) {
    const ps = []; for (let m = LO; m <= HI; m++) if (pcs.indexOf(mod(m)) >= 0) ps.push(m);
    if (!ps.length) return [];
    let i = 0, bd = 1e9;
    ps.forEach((m, k) => { if (chord.indexOf(mod(m)) < 0) return; const d = Math.abs(m - st.prev); if (d < bd) { bd = d; i = k; } });
    const out = [];
    for (let k = 0; k < n; k++) { out.push(ps[i]); let j = i + st.dir; if (j < 0 || j >= ps.length) { st.dir = -st.dir; j = i + st.dir; } i = Math.max(0, Math.min(ps.length - 1, j)); }
    st.prev = out[out.length - 1];
    return out;
  }
  /* close-position triads, each the inversion nearest the last one, broken 1-2-3-2 */
  function triads(chord, n, st) {
    const tones = chord.slice(0, 3), cands = [];
    for (let b = LO; b <= HI; b++) {
      if (tones.indexOf(mod(b)) < 0) continue;
      const v = [b]; let x = b;
      while (v.length < tones.length) { x++; if (tones.indexOf(mod(x)) >= 0 && !v.some(y => mod(y) === mod(x))) v.push(x); }
      if (v[v.length - 1] <= HI) cands.push(v);
    }
    if (!cands.length) return [];
    const dist = (a, b) => a.reduce((s, x, i) => s + Math.abs(x - (b[i] != null ? b[i] : b[b.length - 1])), 0);
    const v = st.v ? cands.reduce((a, c) => dist(c, st.v) < dist(a, st.v) ? c : a, cands[0]) : cands[Math.floor(cands.length / 2)];
    st.v = v;
    const pat = v.length === 3 ? [v[0], v[1], v[2], v[1]] : [v[0], v[1]];
    const out = []; for (let k = 0; k < n; k++) out.push(pat[k % pat.length]);
    st.prev = out[out.length - 1];
    return out;
  }
  const fifth = iv => iv.find(x => x >= 6 && x <= 8);
  function voicing(pc, iv) {
    const r = 40 + mod(pc - 4), f = fifth(iv), v = [r];
    if (f != null) v.push(r + f);
    v.push(r + 12); iv.slice(1).forEach(x => v.push(r + 12 + x));
    return Array.from(new Set(v)).sort((a, b) => a - b);
  }
  const lowest = pc => { const t = TUN().strings[0]; return t + mod(pc - t); };
  function slotSound(sl, t, st, I) {
    const pc = mod(H.root.pc + sl.rel), b = 60 / S.bpm, d = sl.beats * b, e = b / 2;
    if (S.style === 'pad') B.pad(pc, sl.iv, t, d, 1, I);
    else if (S.style === 'strum') { const v = voicing(pc, sl.iv); for (let k = 0; k < sl.beats; k++) B.strum(k % 2 ? v.slice(0, 4) : v, t + k * b, b * 0.95, k === 0 ? 0.2 : 0.13, 0.016, I); }
    else if (S.style === 'tremolo') B.tremolo(pc, sl.iv, t, d, 4 / b, I);
    else if (S.style === 'power') { const r = lowest(pc), f = fifth(sl.iv), v = f != null ? [r, r + f, r + 12] : [r, r + 12]; for (let k = 0; k < sl.beats * 2; k++) B.chug(v, t + k * e, e * 0.8, k % 2 ? 0.2 : 0.3, I); }
    else { const v = voicing(pc, sl.iv), sq = v.concat(v.slice(1, -1).reverse()); for (let k = 0; k < sl.beats * 2; k++) B.pluck(sq[k % sq.length], t + k * e, e * 2.2, 0.2, I); }
    if (S.over === 'none') return;
    const chord = sl.iv.map(x => mod(pc + x)), n = sl.beats * 2;
    const ms = S.over === 'triad' ? triads(chord, n, st) : line(pool(S.over, sl, chordScale(sl)), chord, n, st);
    ms.forEach((m, k) => B.pluck(m, t + k * e, e * 1.6, 0.27, I));
  }
  function audition(sl) {
    if (playing) return;
    const I = B.io(); if (!I) return;
    B.stop(); B.strum(voicing(mod(H.root.pc + sl.rel), sl.iv), I.ctx.currentTime + 0.04, 1.6, 0.2, 0.02, I);
  }
  function stopAll() {
    timers.forEach(clearTimeout); timers = []; B.stop(); playing = false; cur = -1;
    $('#play').textContent = '▶ Play'; markCur();
  }
  function play() {
    stopAll();
    const I = B.io(); if (!I || !S.slots.length) return;
    playing = true; $('#play').textContent = '↻ Restart';
    const st = { prev: 67, dir: 1, v: null };
    const at = (when, fn) => timers.push(setTimeout(fn, Math.max(0, (when - I.ctx.currentTime) * 1000)));
    (function pass(t0) {
      const sl = S.slots.slice(); if (!sl.length) { stopAll(); return; }
      let t = t0;
      sl.forEach((s, i) => { slotSound(s, t, st, I); at(t, () => { cur = i; markCur(); }); t += s.beats * 60 / S.bpm; });
      if (S.loop) at(t - 0.35, () => pass(t)); else at(t + 0.8, stopAll);
    })(I.ctx.currentTime + 0.12);
  }

  /* ---------------- drawing (the same small necks as Volume 0) ---------------- */
  const r1 = x => Math.round(x * 10) / 10;
  const MARK = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  function dot(cx, cy, R, cls, label, m) {
    const t = String(label), fs = t.length > 2 ? R * 0.78 : t.length > 1 ? R * 0.95 : R * 1.05;
    return `<g class="dt ${cls}"${m != null ? ` data-m="${m}"` : ''}><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}"/><text x="${r1(cx)}" y="${r1(cy + fs * 0.36)}" font-size="${r1(fs)}">${esc(t)}</text></g>`;
  }
  function neck(o) {
    const n = o.tun.length, a = o.from, b = o.to, open = a === 0, first = Math.max(1, a);
    const FW = o.fw || 30, SG = o.sg || 17, L = 24, R = o.R || 7.8, OC = open ? 22 : 0, Tp = 10;
    const along = f => f === 0 ? L + OC / 2 : L + OC + (f - first + 0.5) * FW;
    const wire = j => L + OC + (j - (first - 1)) * FW;
    const end = wire(b), y = s => Tp + (n - 1 - s) * SG, W = end + 8, H = Tp + (n - 1) * SG + 26;
    const p = [`<svg class="fill" style="min-width:${Math.round(W * 0.8)}px;max-width:${Math.round(W * 1.4)}px" viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="${esc(o.aria)}">`];
    p.push(`<rect class="bd" x="${r1(wire(first - 1))}" y="${r1(Tp - 8)}" width="${r1(end - wire(first - 1))}" height="${r1((n - 1) * SG + 16)}"/>`);
    for (let j = first - 1; j <= b; j++) p.push(`<line class="${j === 0 ? 'nut' : 'fw'}" x1="${r1(wire(j))}" y1="${r1(Tp - 8)}" x2="${r1(wire(j))}" y2="${r1(Tp + (n - 1) * SG + 8)}"/>`);
    for (let s = 0; s < n; s++) p.push(`<line class="st" x1="${r1(open ? L + 3 : wire(first - 1))}" y1="${r1(y(s))}" x2="${r1(end)}" y2="${r1(y(s))}"/><text class="sn" x="${L - 7}" y="${r1(y(s) + 4)}">${esc(o.names[s])}</text>`);
    o.notes.forEach(nt => { if (nt.f >= a && nt.f <= b) p.push(dot(along(nt.f), y(nt.s), R, nt.cls, nt.label, nt.midi)); });
    for (let j = first; j <= b; j++) p.push(`<text class="fn${MARK.indexOf(j) >= 0 ? ' mk' : ''}" x="${r1(along(j))}" y="${r1(H - 6)}">${j}</text>`);
    p.push('</svg>');
    return p.join('');
  }

  /* ---------------- render ---------------- */
  function presets() {
    const up = G.chordsOf(MODE(), ROOT()).filter(c => G.S3[c.q3] !== undefined), dg = k => up.find(c => G.dn(c.d) === k);
    const m = MODE(), minor = m.deg.indexOf('b3') >= 0 && m.deg.indexOf('3') < 0, sig = up.find(c => c.sig && G.dn(c.d) !== 1);
    const out = [];
    if (sig) out.push([dg(1), sig, dg(1), sig]);
    out.push(minor ? [dg(1), dg(6), dg(7), dg(1)] : [dg(1), dg(5), dg(6), dg(4)]);
    out.push([dg(1), dg(4), dg(5), dg(1)]);
    out.push(up.slice());
    const seen = {};
    return out.filter(cs => cs.length && cs.every(Boolean)).map(cs => cs.map(c => fromEngine(c, false))).filter(sl => { const k = sl.map(x => x.rel + ':' + x.iv).join('|'); if (seen[k]) return false; seen[k] = 1; return true; });
  }
  function renderProg() {
    const total = S.slots.reduce((a, s) => a + s.beats, 0);
    $('#progCap').textContent = S.slots.length ? `${S.slots.length} chord${S.slots.length > 1 ? 's' : ''} · ${total} beats · ${(total * 60 / S.bpm).toFixed(1)} s a pass at ${S.bpm} bpm. Tap a chord to hear it and see its scale in section 3; ← → move it, − + change how many beats it lasts.` : '';
    $('#prog').innerHTML = S.slots.length ? S.slots.map((sl, i) => {
      const info = chordScale(sl), nm = nameOf(sl);
      return `<article class="slot${i === sel ? ' on' : ''}${i === cur ? ' cur' : ''}" data-i="${i}" tabindex="0" aria-label="${esc(nm)}, ${sl.beats} beats">` +
        `<div class="sh"><span>${esc(numeral(sl))}</span><span>${sl.beats} beat${sl.beats > 1 ? 's' : ''}</span></div><h3>${esc(nm)}</h3>` +
        `<p class="cs">${info ? `${esc(info.r.n)} ${esc(info.m.name)}${info.changes.length ? ` · <b>${esc(info.changes.join(', '))}</b>` : ''}` : 'no single scale'}</p>` +
        `<div class="sctl"><button type="button" data-act="left" aria-label="Move earlier">←</button><button type="button" data-act="minus" aria-label="One beat shorter">−</button><button type="button" data-act="plus" aria-label="One beat longer">+</button><button type="button" data-act="right" aria-label="Move later">→</button><button type="button" data-act="del" aria-label="Remove">×</button></div></article>`;
    }).join('') : '<p class="empty">No chords yet: add some from section 2, or start from one below.</p>';
    $('#presets').innerHTML = presets().map((p, k) => `<button type="button" class="btn sm" data-preset="${k}">Start from ${esc(p.map(numeral).join(' – '))}</button>`).join('') +
      (S.slots.length ? '<button type="button" class="btn sm" data-preset="clear">Clear</button>' : '');
  }
  const chip = (sl, label, small, cls) => `<button type="button" class="chip${cls ? ' ' + cls : ''}" data-rel="${sl.rel}" data-iv="${sl.iv.join(',')}"><b>${esc(label)}</b><small>${esc(small)}</small></button>`;
  function change(m) {
    const tk = G.tokens(m), pcOf = d => mod(H.root.pc + G.SEMI[d]), src = tk.map(pcOf);
    const gone = H.tokens.filter(d => src.indexOf(pcOf(d)) < 0), added = tk.filter(d => H.pcs.indexOf(pcOf(d)) < 0), out = [];
    gone.slice().forEach(g => { const k = added.findIndex(a => G.dn(a) === G.dn(g)); if (k >= 0) { out.push(G.spell(H.root, g) + ' → ' + G.spell(H.root, added[k])); added.splice(k, 1); gone.splice(gone.indexOf(g), 1); } });
    return out.concat(gone.length ? ['drops ' + gone.map(d => G.spell(H.root, d)).join(', ')] : [], added.length ? ['adds ' + added.map(d => G.spell(H.root, d)).join(', ')] : []).join('; ');
  }
  function renderPalette() {
    const up = G.chordsOf(MODE(), ROOT());
    $('#auInKeyH').textContent = `In ${ROOT().n} ${MODE().name}`;
    $('#auInKey').innerHTML = up.filter(c => G.S3[c.q3] !== undefined).map(c => chip(fromEngine(c, false), c.tri, c.num, c.sig ? 'sig' : '')).join('');
    $('#inKey7').innerHTML = up.map(c => { const sl = fromEngine(c, true); return sl ? chip(sl, c.sev, numeral(sl), c.sig ? 'sig' : '') : ''; }).join('');
    /* colour chords: every 9th, 11th, 6/9, ♯11, sus and 4ths chord on a scale note whose notes are all in the key */
    const COL = ['add9', 'madd9', 'maj9', 'm9', '9', 'm11', '69', 'maj7s11', 'sus2', 'sus4', '7sus4', 'q4'];
    const col = [];
    H.tokens.forEach(d => { if (H.mode.down && H.mode.deg.indexOf(d) < 0) return; const rel = G.SEMI[d]; COL.forEach(id => { const q = B.Q[id]; if (q.iv.every(x => H.pcs.indexOf(mod(H.root.pc + rel + x)) >= 0)) col.push({ rel, iv: q.iv.slice(), beats: S.beats }); }); });
    $('#colour').innerHTML = col.map(sl => chip(sl, nameOf(sl), numeral(sl))).join('') || '<p class="cap">None in this scale.</p>';
    $('#colourN').textContent = col.length ? `(${col.length})` : '';
    $('#moves').innerHTML = T.recipes(H).map(r => { const sl = tri(r.pc, r.q); return `<button type="button" class="chip wide" data-rel="${sl.rel}" data-iv="${sl.iv.join(',')}" title="${esc(r.why)}"><b>${esc(T.triName(r.pc, r.q, H.preferFlat).name)} · ${esc(r.name)}</b><small>${esc(r.why)}</small></button>`; }).join('');
    const by = {};
    for (let d = 0; d < 12; d++) ['maj', 'min', 'dim', 'aug'].forEach(q => {
      const a = T.analyze(H, mod(H.root.pc + d), q);
      if (a.nOut !== 1 || !a.nearest) return;
      (by[a.nearest.id] = by[a.nearest.id] || { m: G.MODE[a.nearest.id], dist: a.nearest.dist, items: [] }).items.push(a);
    });
    const order = G.MODES.map(m => m.id);
    $('#auBorrow').innerHTML = Object.keys(by).map(k => by[k]).sort((x, y) => x.dist - y.dist || order.indexOf(x.m.id) - order.indexOf(y.m.id)).map(g =>
      `<h4 class="ph">From ${esc(ROOT().n)} ${esc(g.m.name)} <span class="chg">· ${esc(change(g.m))}</span></h4><div class="chips">${g.items.map(a => chip(tri(a.pc, a.q), a.name, a.num)).join('')}</div>`).join('') || '<p class="cap">None.</p>';
    const ar = $('#auAnyRoot'), aq = $('#auAnyQ'), keepR = ar.value, keepQ = aq.value;
    ar.innerHTML = Array.from({ length: 12 }, (_, r) => `<option value="${r}">${esc(rootName(r))}</option>`).join('');
    aq.innerHTML = B.QS.map(q => `<option value="${q[0]}">${esc(q[2])}</option>`).join('');
    if (keepR) ar.value = keepR; if (keepQ) aq.value = keepQ;
  }
  function renderOver() {
    const i = playing && cur >= 0 ? cur : sel, sl = S.slots[i];
    if (!sl) {
      $('#overTitle').textContent = 'Over each chord';
      $('#overTheory').textContent = 'Add a chord, then tap it to see the scale that fits it.'; $('#overGuitar').textContent = '';
      $('#overNotes').innerHTML = ''; $('#overNeck').innerHTML = ''; $('#auPos').innerHTML = ''; $('#auLab').innerHTML = ''; $('#overLinks').innerHTML = '';
      return;
    }
    const info = chordScale(sl), nm = nameOf(sl), num = numeral(sl), r = rootObj(sl.rel), chord = sl.iv.map(x => mod(r.pc + x));
    const cc = { pc: r.pc, iv: sl.iv.slice() };
    $('#overLinks').innerHTML = app.link('triads', `${nm} as triad grips`, { chord: cc }) + app.link('arpeggios', `${nm} as arpeggios`, { chord: cc });
    $('#overTitle').textContent = info ? `Over ${nm} (${num}): ${r.n} ${info.m.name}` : `Over ${nm} (${num})`;
    if (!info) {
      $('#overTheory').textContent = `No scale in the grimoire has ${nm} as its home chord; the line over it uses the key's notes.`;
      $('#overGuitar').textContent = ''; $('#overNotes').innerHTML = ''; $('#overNeck').innerHTML = ''; return;
    }
    const m = info.m, tell = m.tell.map(P);
    $('#overTheory').innerHTML = (info.changes.length
      ? `${esc(nm)} is outside the key, so the scale over it changes ${esc(list(info.changes))}: ${esc(r.n)} ${esc(m.name)}, the same notes as ${esc(info.parent)}.`
      : `${esc(nm)} is in the key, so its scale is the key's own notes heard from ${esc(r.n)}: ${esc(r.n)} ${esc(m.name)}.`) +
      ` Its tell is the ${esc(list(tell))}. ${esc(m.sound || '')}`;
    $('#overGuitar').innerHTML = `Stay in one position and let the chord tones move under you: the red and black dots are ${esc(nm)}, the hollow ones the rest of its scale. Land on a chord tone as each chord arrives` +
      (info.changes.length ? `, and move the changed note (${esc(list(info.changes))}) a fret for this chord only.` : ', and pass through the tell on the way.');
    $('#overNotes').innerHTML = m.deg.map((d, k) => {
      const pc = info.pcs[k], c = d === '1' ? 'r' : chord.indexOf(pc) >= 0 ? 'p' : m.tell.indexOf(d) >= 0 ? 't' : 'a';
      return `<span class="pill ${c}"><b>${esc(d === '1' ? 'R' : P(d))}</b><i>${esc(info.names[k])}</i></span>`;
    }).join('');
    const t = TUN(), tun = t.strings, boxes = [1, 2, 3, 4, 5].map(pos => G.pentScaleBox(MODE(), ROOT(), tun, pos, 2));
    $('#auPos').innerHTML = boxes.map((bx, k) => `<button type="button" data-pos="${k + 1}" aria-pressed="${S.pos === k + 1}">${k + 1}${bx.caged ? ' · ' + bx.caged : ''}</button>`).join('');
    $('#auLab').innerHTML = [['chord', 'From the chord'], ['key', 'From the key'], ['note', 'Notes']].map(o => `<button type="button" data-lab="${o[0]}" aria-pressed="${S.lab === o[0]}">${o[1]}</button>`).join('');
    const bx = boxes[S.pos - 1], drop = tun[1] - tun[0] === 7 ? 0 : -1, std = bx.filter(x => x.s !== drop), lo = Math.min(...std.map(x => x.f)), hi = Math.max(...std.map(x => x.f));
    const notes = [];
    for (let s = 0; s < tun.length; s++) for (let f = Math.max(0, lo + (s === drop ? 2 : 0)); f <= hi + (s === drop ? 2 : 0); f++) {
      const midi = tun[s] + f, k = info.pcs.indexOf(mod(midi)); if (k < 0) continue;
      const d = m.deg[k], pc = info.pcs[k], kk = H.pcs.indexOf(pc);
      const label = S.lab === 'note' ? info.names[k] : S.lab === 'key' ? (kk >= 0 ? (H.tokens[kk] === '1' ? 'R' : P(H.tokens[kk])) : T.REL[mod(pc - H.root.pc)]) : (d === '1' ? 'R' : P(d));
      notes.push({ s, f, midi, label, cls: d === '1' ? 'r' : chord.indexOf(pc) >= 0 ? 'p' : m.tell.indexOf(d) >= 0 ? 't' : 'a' });
    }
    $('#overNeck').innerHTML = neck({ tun, names: t.names, from: Math.max(0, lo - 1), to: Math.min(24, hi + 2), notes, fw: 40, sg: 22, R: 9.5, aria: `${nm} with ${r.n} ${m.name} in position ${S.pos}` });
  }
  function markCur() {
    root.querySelectorAll('#prog .slot').forEach((el, i) => { el.classList.toggle('cur', i === cur); el.classList.toggle('on', i === sel); });
    renderOver();
  }
  function seg(selr, key, opts) {
    const el = $(selr);
    el.innerHTML = opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${S[key] === o[0]}">${esc(o[1])}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; S[key] = opts.find(o => String(o[0]) === b.dataset.v)[0]; save(); renderControls(); renderProg(); };
  }
  function renderControls() {
    const bp = $('#bpm'); bp.value = S.bpm; $('#bpmVal').textContent = S.bpm + ' bpm';
    bp.oninput = () => { S.bpm = +bp.value; $('#bpmVal').textContent = S.bpm + ' bpm'; };
    bp.onchange = () => { save(); renderProg(); };
    seg('#loop', 'loop', [[true, 'Loop'], [false, 'Once']]);
    const sty = $('#style');
    sty.innerHTML = STYLES.map(o => `<option value="${o[0]}"${o[0] === S.style ? ' selected' : ''}>${esc(o[1])}</option>`).join('');
    sty.onchange = () => { S.style = sty.value; save(); };
    seg('#beats', 'beats', [[2, '2 beats'], [4, '4 beats'], [8, '8 beats']]);
    const ov = $('#over');
    ov.innerHTML = OVERS.map(o => `<option value="${o[0]}"${o[0] === S.over ? ' selected' : ''}>${esc(o[1])}</option>`).join('');
    ov.onchange = () => { S.over = ov.value; save(); };
  }
  function render() {
    app.load(S, SHARE);
    H = T.home(S.root, S.mode);
    if (!S.slots) { const p = presets(); S.slots = (p[1] || p[0] || []).slice(); save(); }
    if (sel >= S.slots.length) sel = Math.max(0, S.slots.length - 1);
    renderControls(); renderProg(); renderPalette(); renderOver();
  }

  /* ---------------- events ---------------- */
  root.addEventListener('click', e => {
    if (e.target.closest('#play')) { play(); return; }
    if (e.target.closest('#stop')) { stopAll(); return; }
    const add = e.target.closest('[data-rel][data-iv]');
    if (add) {
      const sl = { rel: +add.dataset.rel, iv: add.dataset.iv.split(',').map(Number), beats: S.beats };
      S.slots.push(sl); sel = S.slots.length - 1; save(); renderProg(); renderOver(); audition(sl); return;
    }
    if (e.target.closest('#anyAdd')) {
      const q = B.Q[$('#auAnyQ').value], sl = { rel: +$('#auAnyRoot').value, iv: q.iv.slice(), beats: S.beats };
      S.slots.push(sl); sel = S.slots.length - 1; save(); renderProg(); renderOver(); audition(sl); return;
    }
    const pr = e.target.closest('[data-preset]');
    if (pr) {
      if (pr.dataset.preset === 'clear') S.slots = []; else S.slots = presets()[+pr.dataset.preset].map(x => Object.assign({}, x));
      sel = 0; save(); renderProg(); renderOver(); return;
    }
    const ps = e.target.closest('#auPos [data-pos]'); if (ps) { S.pos = +ps.dataset.pos; save(); renderOver(); return; }
    const lb = e.target.closest('#auLab [data-lab]'); if (lb) { S.lab = lb.dataset.lab; save(); renderOver(); return; }
    const slot = e.target.closest('#prog .slot');
    if (slot) {
      const i = +slot.dataset.i, act = e.target.closest('[data-act]');
      if (act) {
        const a = act.dataset.act, sl = S.slots[i];
        if (a === 'del') { S.slots.splice(i, 1); if (sel >= S.slots.length) sel = S.slots.length - 1; }
        else if (a === 'minus') sl.beats = Math.max(1, sl.beats - 1);
        else if (a === 'plus') sl.beats = Math.min(16, sl.beats + 1);
        else if ((a === 'left' && i > 0) || (a === 'right' && i < S.slots.length - 1)) { const j = a === 'left' ? i - 1 : i + 1; S.slots.splice(j, 0, S.slots.splice(i, 1)[0]); sel = j; }
        save(); renderProg(); renderOver(); return;
      }
      sel = i; markCur(); audition(S.slots[i]); return;
    }
    const d = e.target.closest('.dt[data-m]');
    if (d && !playing) { const I = B.io(); if (I) B.pluck(+d.dataset.m, I.ctx.currentTime + 0.03, 1, 0.35, I); }
  });
  root.addEventListener('keydown', e => {
    const slot = e.target.closest && e.target.closest('#prog .slot');
    if (slot && (e.key === 'Enter' || e.key === ' ') && e.target === slot) { e.preventDefault(); sel = +slot.dataset.i; markCur(); audition(S.slots[sel]); }
  });
  /* context from another tab: a chord to add, or a preset to start from */
  function open(p) {
    if (!p) return;
    if (Array.isArray(p.progression) && p.progression.length) {
      p.progression.forEach(c => S.slots.push({ rel: mod(c.pc - H.root.pc), iv: c.iv.slice(), beats: S.beats }));
      sel = S.slots.length - p.progression.length; save(); renderProg(); renderOver(); return;
    }
    const c = p.add || p.chord;
    if (c && Array.isArray(c.iv)) {
      const sl = { rel: mod(c.pc - H.root.pc), iv: c.iv.slice(), beats: S.beats };
      S.slots.push(sl); sel = S.slots.length - 1; save(); renderProg(); renderOver(); audition(sl);
      const el = root.querySelectorAll('#prog .slot')[sel]; if (el) el.scrollIntoView({ block: 'nearest' });
    } else if (p.preset && !S.slots.length) { S.slots = (presets()[0] || []).map(x => Object.assign({}, x)); sel = 0; save(); renderProg(); renderOver(); }
  }
  const cb = $('#colourBox'); if (cb && !window.matchMedia('(max-width: 599px)').matches) cb.open = true;
  return { render, open, stop: stopAll, auto: () => ({ follow: true, short: 'your chords', text: 'Here the backing is your progression; Play over applies to the other tabs.' }) };
});
