/* Guitar Grimoire · Sequences (a section of the app): a pattern walked through a box of the key's scale, written out
   as tab with strict alternate picking and played over the chord. Uses GR, GR.SQ (seq.js) and GRB (backing.js). */
GG.section('sequences', function (root, app) {
  const G = window.GR, SQ = G.SQ, B = window.GRB, $ = s => root.querySelector(s), esc = G.esc;
  const SKEY = 'grimoire-seq-v1';
  const SYS = [['pent', 'Pentatonic'], ['caged', 'CAGED'], ['nps', '3 per string']];
  const DIRS = { group: [['up', 'Up'], ['down', 'Down'], ['both', 'Up and down']], int: [['up', 'Up'], ['down', 'Down'], ['both', 'Alternating']] };
  const DEF = { root: 11, mode: 'aeolian', inst: 'seven', six: 'd6', seven: 'b7', system: 'caged', pos: 1, pat: 'g4', dir: 'up', bpm: 70, lab: 'deg' };
  const SHARE = { root: 'root', mode: 'mode', inst: 'inst', six: 'six', seven: 'seven' };
  const S = Object.assign({}, DEF);
  try { const sv = JSON.parse(localStorage.getItem(SKEY) || 'null'); if (sv) ['system', 'pos', 'pat', 'dir', 'bpm', 'lab'].forEach(k => { if (sv[k] !== undefined) S[k] = sv[k]; }); } catch (e) {}
  if (!SYS.some(x => x[0] === S.system)) S.system = DEF.system;
  if (!SQ.PAT[S.pat]) S.pat = DEF.pat;
  if (['up', 'down', 'both'].indexOf(S.dir) < 0) S.dir = DEF.dir;
  if (!(S.bpm >= 40 && S.bpm <= 180)) S.bpm = DEF.bpm;
  if (!Number.isInteger(S.pos) || S.pos < 1) S.pos = 1;
  if (['deg', 'note'].indexOf(S.lab) < 0) S.lab = DEF.lab;
  app.load(S, SHARE);
  function save() { try { localStorage.setItem(SKEY, JSON.stringify({ system: S.system, pos: S.pos, pat: S.pat, dir: S.dir, bpm: S.bpm, lab: S.lab })); } catch (e) {} }
  const ROOT = () => G.ROOTS[S.root], MODE = () => G.MODE[S.mode], TUN = () => G.TUN[S.inst === 'six' ? S.six : S.seven];
  const lab = d => S.lab === 'note' ? G.spell(ROOT(), d) : d === '1' ? 'R' : G.pretty(d);

  /* ---------------- drawing ---------------- */
  const r1 = x => Math.round(x * 10) / 10;
  const MARK = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  function dot(cx, cy, R, cls, label, m) {
    const t = String(label), fs = t.length > 2 ? R * 0.78 : t.length > 1 ? R * 0.95 : R * 1.05;
    return `<g class="dt ${cls}"${m != null ? ` data-m="${m}"` : ''}><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}"/><text x="${r1(cx)}" y="${r1(cy + fs * 0.36)}" font-size="${r1(fs)}">${esc(t)}</text></g>`;
  }
  /* the box on a short neck, lowest string at the bottom */
  function boxSVG(notes, t, aria) {
    const tun = t.strings, n = tun.length, fs = notes.map(x => x.f);
    const a = Math.max(0, Math.min.apply(null, fs) - 1), b = Math.min(24, Math.max.apply(null, fs) + 1), open = a === 0, first = Math.max(1, a);
    const FW = 34, SG = 18, L = 24, R = 8.2, OC = open ? 22 : 0, T = 10;
    const along = f => f === 0 ? L + OC / 2 : L + OC + (f - first + 0.5) * FW;
    const wire = j => L + OC + (j - (first - 1)) * FW, end = wire(b), y = s => T + (n - 1 - s) * SG;
    const W = end + 8, H = T + (n - 1) * SG + 26, m = MODE();
    const o = [`<svg viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="${esc(aria)}">`];
    o.push(`<rect class="bd" x="${r1(wire(first - 1))}" y="${r1(T - 8)}" width="${r1(end - wire(first - 1))}" height="${r1((n - 1) * SG + 16)}"/>`);
    for (let j = first - 1; j <= b; j++) o.push(`<line class="${j === 0 ? 'nut' : 'fw'}" x1="${r1(wire(j))}" y1="${r1(T - 8)}" x2="${r1(wire(j))}" y2="${r1(T + (n - 1) * SG + 8)}"/>`);
    for (let s = 0; s < n; s++) o.push(`<line class="st" x1="${r1(open ? L + 3 : wire(first - 1))}" y1="${r1(y(s))}" x2="${r1(end)}" y2="${r1(y(s))}"/><text class="sn" x="${L - 7}" y="${r1(y(s) + 4)}">${esc(t.names[s])}</text>`);
    notes.forEach(x => o.push(dot(along(x.f), y(x.s), R, x.d === '1' ? 'r' : m.tell.indexOf(x.d) >= 0 ? 't' : '', lab(x.d), x.midi)));
    for (let j = first; j <= b; j++) o.push(`<text class="fn${MARK.indexOf(j) >= 0 ? ' mk' : ''}" x="${r1(along(j))}" y="${r1(H - 6)}">${j}</text>`);
    o.push('</svg>');
    return o.join('');
  }
  /* tab, one row per few groups; bar lines between groups; the first note of each group in the accent colour */
  function tabRows(groups, names, per) {
    const n = names.length, CW = 21, L = 20, SG = 13, top = 24, rows = [];
    for (let r = 0; r < groups.length; r += per) {
      const gs = groups.slice(r, r + per);
      let x = L + 10; const cols = [], bars = [];
      gs.forEach((g, i) => { if (i) { bars.push(x - 5); x += 8; } g.forEach((it, j) => { cols.push({ x: x + CW / 2, it, acc: j === 0 }); x += CW; }); });
      const W = x + 6, H = top + (n - 1) * SG + 8, y = s => top + (n - 1 - s) * SG;
      const o = [`<svg viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="Tab, groups ${r + 1} to ${r + gs.length}">`];
      for (let s = 0; s < n; s++) o.push(`<line class="tl" x1="${L}" y1="${r1(y(s))}" x2="${r1(W - 4)}" y2="${r1(y(s))}"/><text class="tn" x="${L - 5}" y="${r1(y(s) + 3.5)}">${esc(names[s])}</text>`);
      [L, W - 4].concat(bars).forEach(bx => o.push(`<line class="tb" x1="${r1(bx)}" y1="${r1(y(n - 1))}" x2="${r1(bx)}" y2="${r1(y(0))}"/>`));
      cols.forEach(c => {
        const t = String(c.it.n.f), w = t.length > 1 ? 13 : 8;
        o.push(`<rect class="tbg" x="${r1(c.x - w / 2)}" y="${r1(y(c.it.n.s) - 6)}" width="${w}" height="12"/><text class="tf${c.acc ? ' acc' : ''}" x="${r1(c.x)}" y="${r1(y(c.it.n.s) + 4)}">${t}</text>`);
        o.push(`<text class="mk" x="${r1(c.x)}" y="14">${c.it.mark}</text>`);
      });
      o.push('</svg>');
      rows.push(`<div class="tabw">${o.join('')}</div>`);
    }
    return rows.join('');
  }

  /* in a five-note box, "3rds" counted in box steps skip one box note and make mostly 4ths, so they are named for what they do */
  const patName = x => S.system === 'pent' && x.kind === 'int' ? `Skip ${x.k - 1}` : x.name;
  /* ---------------- controls ---------------- */
  function seg(sel, key, opts) {
    const el = $(sel);
    el.innerHTML = opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${String(S[key]) === String(o[0])}">${esc(o[1])}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; const v = typeof DEF[key] === 'number' ? +b.dataset.v : b.dataset.v; if (S[key] === v) return; S[key] = v; if (key === 'system') S.pos = 1; save(); render(); };
  }
  let BX = [], SEQ = [], lastW = 0;
  /* redraw the tab when the width changes enough to change how many groups fit a row */
  window.addEventListener('resize', () => { if (app.current() === 'sequences' && Math.abs($('#seqSec').clientWidth - lastW) > 40) render(); });
  function render() {
    app.load(S, SHARE);
    const m = MODE(), r = ROOT(), t = TUN(), p = SQ.PAT[S.pat];
    BX = SQ.boxes(m, r, t.strings, S.system);
    /* classical melodic minor comes down through its natural-minor notes */
    const md = m.down ? Object.assign({}, m, { id: m.id + '-down', deg: m.down.slice(), down: null, alt: null }) : null;
    const BXD = md ? SQ.boxes(md, r, t.strings, S.system) : null;
    if (S.pos > BX.length) S.pos = 1;
    seg('#system', 'system', SYS);
    seg('#sqPos', 'pos', BX.map(b => [b.pos, S.system === 'caged' && b.caged ? `${b.pos} · ${b.caged}` : String(b.pos)]));
    seg('#pat', 'pat', SQ.PATS.map(x => [x.id, patName(x)]));
    seg('#dir', 'dir', DIRS[p.kind]);
    seg('#sqLab', 'lab', [['deg', 'Degrees'], ['note', 'Notes']]);
    const bp = $('#sqBpm'); bp.value = S.bpm; $('#sqBpmVal').textContent = S.bpm + ' bpm';
    bp.oninput = () => { S.bpm = +bp.value; $('#sqBpmVal').textContent = S.bpm + ' bpm'; save(); };
    const bx = BX[S.pos - 1], bxd = BXD ? BXD[Math.min(S.pos, BXD.length) - 1] : null;
    if (!bx) { $('#box').innerHTML = ''; $('#tab').innerHTML = '<p class="cap">No box for this scale here.</p>'; return; }
    const groups = !bxd || S.dir === 'up' || (p.kind === 'int' && S.dir === 'both') ? SQ.sequence(bx.notes, S.pat, S.dir)
      : S.dir === 'down' ? SQ.sequence(bxd.notes, S.pat, 'down') : SQ.sequence(bx.notes, S.pat, 'up').concat(SQ.sequence(bxd.notes, S.pat, 'down').slice(1));
    SEQ = SQ.strokes(groups);
    const sysName = (S.system === 'pent' ? `${r.n} ${bx.pent.name}: five notes of ${r.n} ${m.name}` : `${r.n} ${m.name}`) + (bxd && S.dir !== 'up' ? ', natural minor on the way down' : '');
    const dirName = DIRS[p.kind].find(x => x[0] === S.dir)[1].toLowerCase();
    $('#what').innerHTML = `<b>${esc(patName(p))}</b>${esc(dirName)} · ${esc(sysName)} · position ${bx.pos}${S.system === 'caged' && bx.caged ? ` (${esc(bx.caged)} shape)` : ''}`;
    const sp = SQ.spans(groups), feel = p.sub === 3 ? 'triplets' : p.sub === 6 ? 'sextuplets' : '16th notes';
    const ivn = x => ({ 1: 'm2', 2: 'M2', 3: 'm3', 4: 'M3', 5: 'P4', 6: 'tritone', 7: 'P5', 8: 'm6', 9: 'M6', 10: 'm7', 11: 'M7', 12: 'octave' }[x] || x + ' frets');
    $('#whatSub').textContent = `${SEQ.length} groups, ${SEQ.reduce((a, g) => a + g.length, 0)} notes, played as ${feel} at ${S.bpm} bpm on ${t.inst} ${t.name}.` +
      (p.kind === 'int' ? ` The pairs here are ${sp.map(ivn).join(', ')} apart.` : '');
    $('#tellLg').textContent = m.tell.map(G.pretty).join(' ');
    const shown = bxd && S.dir === 'down' ? bxd : bx;
    $('#box').innerHTML = boxSVG(shown.notes, t, `${sysName}, position ${bx.pos}, ${t.name}`);
    /* as many groups to a row as fit the width, so the tab reads down the page instead of scrolling sideways */
    const gw = (p.kind === 'int' ? 2 : p.n) * 21 + 8, avail = ($('#seqSec').clientWidth || 900) - 40;
    const per = Math.max(1, Math.min(p.kind === 'int' ? 8 : p.n === 3 ? 6 : p.n === 4 ? 4 : 3, Math.floor((avail - 30) / gw)));
    $('#tab').innerHTML = tabRows(SEQ, t.names, per);
    lastW = $('#seqSec').clientWidth;
    $('#seqLinks').innerHTML = app.link('pentatonics', 'Where this box comes from') + app.link('arpeggios', `Arpeggios in ${r.n} ${m.name}`, { scale: true }) + app.link('tapping', 'Tapping in this scale');
  }

  /* ---------------- sound ---------------- */
  const homeChord = () => B.fromMode(G, MODE(), ROOT(), false);
  function play() {
    B.stop(); const I = B.io(); if (!I || !SEQ.length) return;
    const p = SQ.PAT[S.pat], step = 60 / S.bpm / p.sub, t0 = I.ctx.currentTime + 0.12;
    let k = 0;
    SEQ.forEach(g => g.forEach((it, j) => { B.pluck(it.n.midi, t0 + k * step, step * 1.5, j === 0 ? 0.36 : 0.24, I); k++; }));
    B.under(t0, k * step + 0.6, homeChord(), I);
  }
  root.addEventListener('click', e => {
    if (e.target.closest('#sqPlay')) { play(); return; }
    const d = e.target.closest('[data-m]');
    if (d) { const I = B.io(); if (I) B.pluck(+d.dataset.m, I.ctx.currentTime + 0.03, 1, 0.35, I); }
  });
  /* context from another tab: a box type or position, a pattern ({ pattern: 'i6' }) and a direction */
  function open(p) {
    if (!p) return;
    let ch = false;
    if (p.system && SYS.some(x => x[0] === p.system)) { S.system = p.system; S.pos = p.pos || 1; ch = true; }
    if (p.pattern && SQ.PAT[p.pattern]) { S.pat = p.pattern; if (p.dir && ['up', 'down', 'both'].indexOf(p.dir) >= 0) S.dir = p.dir; ch = true; }
    if (ch) { save(); render(); }
  }
  return { render, open, stop: () => B.stop(), auto: homeChord };
});
