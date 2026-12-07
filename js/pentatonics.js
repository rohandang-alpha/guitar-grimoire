/* Guitar Grimoire · Volume 0 (a section of the app): Pentatonics & CAGED.
   Octave shapes and the five CAGED frames, the five pentatonic boxes, and each of the 34 scales drawn as a pentatonic box
   plus two notes, with the pentatonics that hide inside it. Every box plays over the backing chosen in the side panel. */
GG.section('pentatonics', function (root, app) {
  const G = window.GR, B = window.GRB, $ = s => root.querySelector(s), esc = G.esc;
  const SIX = ['d6', 'e6', 'dd6', 'dc6', 'db6'], SEVEN = ['b7', 'a7'];
  const SKEY = 'grimoire-pent-v1';
  const DEF = { root: 11, mode: 'aeolian', inst: 'seven', six: 'd6', seven: 'b7', lab: 'deg', pk: 'minor', blue: false, per: 2, speed: 'mid' };
  const SHARE = { root: 'root', mode: 'mode', inst: 'inst', six: 'six', seven: 'seven' };
  const STEP = { slow: 0.34, mid: 0.24, fast: 0.15 };
  const S = Object.assign({}, DEF);
  try { Object.assign(S, JSON.parse(localStorage.getItem(SKEY) || '{}')); } catch (e) {}
  app.load(S, SHARE);
  if (!(Number.isInteger(S.root) && S.root >= 0 && S.root < 12)) S.root = DEF.root;
  if (!G.MODE[S.mode]) S.mode = DEF.mode;
  if (['six', 'seven'].indexOf(S.inst) < 0) S.inst = DEF.inst;
  if (SIX.indexOf(S.six) < 0) S.six = DEF.six;
  if (SEVEN.indexOf(S.seven) < 0) S.seven = DEF.seven;
  if (['deg', 'note'].indexOf(S.lab) < 0) S.lab = DEF.lab;
  if (['minor', 'major'].indexOf(S.pk) < 0) S.pk = DEF.pk;
  S.blue = S.blue === true;
  if ([2, 3].indexOf(S.per) < 0) S.per = DEF.per;
  if (!STEP[S.speed]) S.speed = DEF.speed;
  function save() { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} }
  const ROOT = () => G.ROOTS[S.root];
  const TUN = () => G.TUN[S.inst === 'six' ? S.six : S.seven];
  const MODE = () => G.MODE[S.mode];
  const lab = (root, d) => S.lab === 'note' ? G.spell(root, d) : G.pretty(d);
  const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  const P = d => G.pretty(d);
  const ord = k => k + (k === 1 ? 'st' : k === 2 ? 'nd' : k === 3 ? 'rd' : 'th');

  /* ---------------- drawing ---------------- */
  const r1 = x => Math.round(x * 10) / 10;
  const MARK = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  function dot(cx, cy, R, cls, label, m) {
    const t = String(label), fs = t.length > 2 ? R * 0.78 : t.length > 1 ? R * 0.95 : R * 1.05;
    return `<g class="dt ${cls}"${m != null ? ` data-m="${m}"` : ''}><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}"/><text x="${r1(cx)}" y="${r1(cy + fs * 0.36)}" font-size="${r1(fs)}">${esc(t)}</text></g>`;
  }
  /* a horizontal neck from fret `from` to `to`, with notes, ghost rings, octave links and brackets above */
  function neck(o) {
    const tun = o.tun, n = tun.length, a = o.from, b = o.to, open = a === 0, first = Math.max(1, a);
    const FW = o.fw || 30, SG = o.sg || 17, L = 24, R = o.R || 7.8, OC = open ? 22 : 0;
    const rows = o.brackets && o.brackets.length ? Math.max.apply(null, o.brackets.map(x => x.row || 0)) + 1 : 0;
    const T = 10 + rows * 18;
    const along = f => f === 0 ? L + OC / 2 : L + OC + (f - first + 0.5) * FW;
    const wire = j => L + OC + (j - (first - 1)) * FW;
    const end = wire(b), y = s => T + (n - 1 - s) * SG;
    const W = end + 8, H = T + (n - 1) * SG + 26;
    const p = [`<svg${o.fill ? ` class="fill" style="min-width:${Math.round(W * 0.8)}px;max-width:${Math.round(W * 1.5)}px"` : ''} viewBox="0 0 ${r1(W)} ${r1(H)}" width="${r1(W)}" height="${r1(H)}" role="img" aria-label="${esc(o.aria || 'Fretboard')}">`];
    p.push(`<rect class="bd" x="${r1(wire(first - 1))}" y="${r1(T - 8)}" width="${r1(end - wire(first - 1))}" height="${r1((n - 1) * SG + 16)}"/>`);
    for (let j = first - 1; j <= b; j++) p.push(`<line class="${j === 0 ? 'nut' : 'fw'}" x1="${r1(wire(j))}" y1="${r1(T - 8)}" x2="${r1(wire(j))}" y2="${r1(T + (n - 1) * SG + 8)}"/>`);
    for (let s = 0; s < n; s++) p.push(`<line class="st" x1="${r1(open ? L + 3 : wire(first - 1))}" y1="${r1(y(s))}" x2="${r1(end)}" y2="${r1(y(s))}"/><text class="sn" x="${L - 7}" y="${r1(y(s) + 4)}">${esc(o.names[s])}</text>`);
    (o.brackets || []).forEach(k => {
      const x1 = along(k.lo) - FW * 0.42, x2 = along(k.hi) + FW * 0.42, yy = T - 15 - (k.row || 0) * 18, mid = (x1 + x2) / 2;
      p.push(`<line class="br c${k.c}" x1="${r1(x1)}" y1="${r1(yy)}" x2="${r1(x2)}" y2="${r1(yy)}"/><g class="bt c${k.c}"><circle cx="${r1(mid)}" cy="${r1(yy)}" r="7.6"/><text x="${r1(mid)}" y="${r1(yy + 3.6)}">${esc(k.label)}</text></g>`);
    });
    (o.links || []).forEach(k => p.push(`<line class="lk c${k.c || 0}" x1="${r1(along(k.a.f))}" y1="${r1(y(k.a.s))}" x2="${r1(along(k.b.f))}" y2="${r1(y(k.b.s))}"/>`));
    (o.ghosts || []).forEach(g => { if (g.f >= a && g.f <= b) p.push(`<circle class="gh" cx="${r1(along(g.f))}" cy="${r1(y(g.s))}" r="${r1(R - 1.2)}"/>`); });
    (o.notes || []).forEach(nt => { if (nt.f >= a && nt.f <= b) p.push(dot(along(nt.f), y(nt.s), R, nt.cls, nt.label, nt.midi)); });
    for (let j = first; j <= b; j++) p.push(`<text class="fn${MARK.indexOf(j) >= 0 ? ' mk' : ''}" x="${r1(along(j))}" y="${r1(H - 6)}">${j}</text>`);
    p.push('</svg>');
    return p.join('');
  }
  /* the fret span of a box on the strings in standard relation (a dropped low string sits two frets higher) */
  function span(notes, tun) {
    const drop = tun[1] - tun[0] === 7 ? 0 : -1, std = notes.filter(x => x.s !== drop);
    const fs = (std.length ? std : notes).map(x => x.f);
    return [Math.min.apply(null, fs), Math.max.apply(null, fs)];
  }
  function boxSVG(notes, tun, names, aria, ghosts) {
    const all = notes.map(x => x.f).concat((ghosts || []).map(g => g.f));
    const a = Math.max(0, Math.min.apply(null, all) - 1), b = Math.min(24, Math.max.apply(null, all) + 1);
    return neck({ tun, names, from: a, to: b, notes, ghosts, aria });
  }

  /* ---------------- sound ---------------- */
  const upDown = notes => { const u = notes.map(x => x.midi).sort((a, b) => a - b); return u.concat(u.slice(0, -1).reverse()); };
  /* up through one box and down through another: classical melodic minor comes down through its natural-minor notes */
  const upThenDown = (a, b) => { const u = a.map(x => x.midi).sort((p, q) => p - q), top = u[u.length - 1]; return u.concat(b.map(x => x.midi).filter(x => x < top).sort((p, q) => q - p)); };
  function play(ms, auto) {
    B.stop(); const I = B.io(); if (!I) return;
    const step = STEP[S.speed], t0 = I.ctx.currentTime + 0.12;
    ms.forEach((m, i) => B.pluck(m, t0 + i * step, step * 1.6, 0.3, I));
    B.under(t0, ms.length * step + 0.5, auto, I);
  }
  const homeChord = () => B.fromMode(G, MODE(), ROOT(), false);
  const pentChord = () => B.chord(ROOT().pc, S.pk === 'minor' ? [0, 3, 7] : [0, 4, 7], ROOT().n + (S.pk === 'minor' ? 'm' : ''));
  const PLAY = {};

  /* ---------------- 1 · octave shapes ---------------- */
  function rootsOn(tun, pc, to) {
    const out = [];
    for (let s = 0; s < tun.length; s++) for (let f = 0; f <= to; f++) if (G.mod(tun[s] + f - pc, 12) === 0) out.push({ s, f, midi: tun[s] + f });
    return out;
  }
  function frames(root, tun, to) {
    const out = [];
    G.cagedRegions(root.pc, tun).forEach((g, i) => [-12, 0, 12].forEach(d => { if (g.lo + d >= 0 && g.hi + d <= to) out.push({ lo: g.lo + d, hi: g.hi + d, label: g.k, c: i }); }));
    return out.sort((p, q) => p.lo - q.lo).map((x, i) => Object.assign(x, { row: i % 2 }));
  }
  function renderOctaves() {
    const t = TUN(), tun = t.strings, n = tun.length, root = ROOT(), to = 15;
    const roots = rootsOn(tun, root.pc, to), fr = frames(root, tun, to), links = [];
    fr.forEach(g => {
      const rs = roots.filter(r => r.f >= g.lo && r.f <= g.hi).sort((p, q) => p.s - q.s);
      for (let i = 1; i < rs.length; i++) if (rs[i].midi - rs[i - 1].midi === 12) links.push({ a: rs[i - 1], b: rs[i], c: g.c });
    });
    const notes = roots.map(r => ({ s: r.s, f: r.f, midi: r.midi, cls: 'r', label: S.lab === 'note' ? root.n : '1' }));
    $('#rootNeck').innerHTML = neck({ tun, names: t.names, from: 0, to, notes, links, brackets: fr, fw: 34, sg: 21, R: 8.8, fill: true, aria: `Every ${root.n} from the nut to fret ${to}, linked into the five CAGED frames` });
    $('#octLegend').innerHTML = `Every <b>${esc(root.n)}</b> on your ${esc(t.inst)} in ${esc(t.name)}. The lettered brackets are the five CAGED frames for ${esc(root.n)}; the lines, in each frame's colour, join its octaves.`;
    /* the table: each octave shape in this tuning, and the frames it appears in */
    const wide = rootsOn(tun, root.pc, 24), regs = frames(root, tun, 24);
    const rows = G.octaveShapes(tun).map(o => {
      const ks = {};
      regs.forEach(g => {
        const inR = wide.filter(r => r.f >= g.lo && r.f <= g.hi);
        if (inR.some(r => r.s === o.lo && inR.some(q => q.s === o.hi && q.f - r.f === o.frets && q.midi - r.midi === 12 * o.oct))) ks[g.label] = 1;
      });
      const how = o.frets > 0 ? `${o.frets} frets up` : o.frets < 0 ? `${-o.frets} frets back` : 'same fret';
      return `<tr><td>${ord(n - o.lo)} (${esc(t.names[o.lo])}) → ${ord(n - o.hi)} (${esc(t.names[o.hi])})</td><td>${how}${o.oct > 1 ? ', two octaves' : ''}</td><td>${Object.keys(ks).join(', ') || '–'}</td></tr>`;
    });
    $('#octTable').innerHTML = `<thead><tr><th>Root on</th><th>Octave above</th><th>Frames</th></tr></thead><tbody>${rows.join('')}</tbody>`;
  }

  /* ---------------- 2 · the five pentatonic boxes ---------------- */
  const pentMode = () => G.PENT[S.blue ? (S.pk === 'minor' ? 'blues' : 'major-blues') : S.pk];
  function pentBox(pos) {
    const t = TUN(), tun = t.strings, root = ROOT(), Pm = pentMode(), base = G.PENT[S.pk];
    if (S.per === 2) return G.pentScaleBox(Pm, root, tun, pos, 2);
    const k = Pm.deg.indexOf(base.deg[pos - 1]) + 1;
    return G.npsBox(Pm, root, tun, k, 3).map(x => Object.assign({}, x, { role: Pm.tell.indexOf(x.d) >= 0 ? 'add' : 'pent' }));
  }
  const pentCls = x => x.d === '1' ? 'r' : x.role === 'add' ? 'b' : 'p';
  function renderBoxes() {
    const t = TUN(), tun = t.strings, root = ROOT(), Pm = pentMode(), base = G.PENT[S.pk];
    seg('#pk', 'pk', [['minor', 'Minor'], ['major', 'Major']]);
    seg('#blue', 'blue', [[false, 'Pentatonic'], [true, S.pk === 'minor' ? '+ ♭5 (blues)' : '+ ♭3 (major blues)']]);
    seg('#per', 'per', [[2, '2 per string'], [3, '3 per string']]);
    $('#pentNotes').innerHTML = `<b>${esc(root.n)} ${esc(Pm.name.toLowerCase())}</b>: ` + Pm.deg.map(d => `${esc(G.spell(root, d))} <small>(${esc(P(d))})</small>`).join(' · ') +
      (S.pk === 'minor' ? ` · same notes as ${esc(G.spell(root, 'b3'))} major pentatonic` : ` · same notes as ${esc(G.spell(root, '6'))} minor pentatonic`);
    const boxes = [1, 2, 3, 4, 5].map(pentBox);
    $('#pentCards').innerHTML = boxes.map((bx, i) => {
      const sp = span(bx, tun), k = G.cagedOf(bx, root.pc, tun);
      PLAY['p' + i] = { ms: upDown(bx), auto: pentChord };
      const notes = bx.map(x => ({ s: x.s, f: x.f, midi: x.midi, cls: pentCls(x), label: lab(root, x.d) }));
      const title = S.per === 2 ? `Box ${i + 1}${k ? ` · ${k} shape` : ''}` : `Shape ${i + 1} · from the ${P(base.deg[i])}`;
      return `<article class="bx c${i}"><div class="bxh"><h3>${title}<small>frets ${sp[0]}–${sp[1]}</small></h3><button type="button" class="btn sm" data-play="p${i}" aria-label="Play ${esc(title)}">▶</button></div>` +
        `<div class="dg">${boxSVG(notes, tun, t.names, `${root.n} ${Pm.name}, ${title}, frets ${sp[0]} to ${sp[1]}`)}</div></article>`;
    }).join('');
    /* the whole neck: every note, with the boxes bracketed */
    const to = S.per === 3 ? 20 : 15, br = [];
    boxes.forEach((bx, i) => { const sp = span(bx, tun); [-12, 0, 12].forEach(d => { if (sp[0] + d >= 0 && sp[1] + d <= to) br.push({ lo: sp[0] + d, hi: sp[1] + d, label: i + 1, c: i }); }); });
    br.sort((p, q) => p.lo - q.lo).forEach((x, i) => { x.row = i % 2; });
    const all = G.neckNotes(Pm, root, tun, to).map(x => ({ s: x.s, f: x.f, midi: x.midi, cls: x.d === '1' ? 'r' : Pm.tell.indexOf(x.d) >= 0 ? 'b' : 'p', label: lab(root, x.d) }));
    $('#pentNeck').innerHTML = neck({ tun, names: t.names, from: 0, to, notes: all, brackets: br, fw: S.per === 3 ? 30 : 34, sg: 19, R: 8, fill: true, aria: `${root.n} ${Pm.name} across the neck, with the five ${S.per === 2 ? 'boxes' : 'shapes'} bracketed` });
  }

  /* ---------------- 3 · the scale grown from its pentatonic ---------------- */
  function growCls(x, m) { return x.d === '1' ? 'r' : m.tell.indexOf(x.d) >= 0 ? 't' : x.role === 'move' ? 'm' : x.role === 'add' ? 'a' : 'p'; }
  function renderGrow() {
    const m = MODE(), root = ROOT(), t = TUN(), tun = t.strings, sk = G.pentSkeleton(m), pn = sk.P.name.toLowerCase();
    const mv = sk.change.map(c => `${P(c.from)} → ${P(c.to)}`), add = sk.add.map(P), tl = m.tell.map(P);
    $('#growTitle').textContent = `${root.n} ${m.name} is ${root.n} ${pn}` + (mv.length ? ` with ${list(mv)}` : '') + (add.length ? ` + ${list(add)}` : '');
    $('#formula').innerHTML = m.deg.map((d, i) => {
      const c = d === '1' ? 'r' : m.tell.indexOf(d) >= 0 ? 't' : sk.role[i] === 'move' ? 'm' : sk.role[i] === 'add' ? 'a' : 'p';
      return `<span class="pill ${c}"><b>${esc(P(d))}</b><i>${esc(G.spell(root, d))}</i></span>`;
    }).join('') + `<span class="cap">&nbsp;= ${esc(pn)}${mv.length ? ', ' + esc(list(mv)) : ''}${add.length ? ', + ' + esc(list(add)) : ''}${sk.drop.length ? '; no ' + esc(list(sk.drop.map(P))) : ''}</span>`;
    const where = tl.map(d => { const i = m.deg.findIndex(x => P(x) === d), r = i >= 0 ? sk.role[i] : 'pent'; return r === 'add' ? 'one of the added notes' : r === 'move' ? 'the moved note' : 'already in the pentatonic'; });
    $('#growTheory').innerHTML = `${esc(m.name)} keeps ${sk.keep.length === 5 ? 'all five notes of the ' + esc(pn) : sk.keep.length + ' of the ' + esc(pn) + "'s five notes"}` + (mv.length ? `, moves ${esc(list(mv))} by a fret` : '') +
      (add.length ? ` and adds the ${esc(list(add))}` : '') + `. Its tell, the ${esc(list(tl))}, is ${esc(where[0] || 'in the pentatonic')}: the note to lean on so the scale is heard. ${esc(m.sound || '')}`;
    $('#growGuitar').innerHTML = `Keep the ${esc(pn)} boxes from section 2. The added ${add.length === 1 ? 'note sits' : 'notes sit'} in the gaps, a fret or two from a box note` +
      (mv.length ? `; the gold ${mv.length === 1 ? 'note is a pentatonic note' : 'notes are pentatonic notes'} moved one fret on the same string (the dashed ring is where ${mv.length === 1 ? 'it was' : 'they were'})` : '') +
      `. Each box below is one of the scale's five CAGED positions, so these are the same five places your hand already knows.` +
      (m.down ? ' The boxes show the notes going up; each ▶ comes back down through the natural-minor notes, as the scale does.' : '');
    $('#growDrill').textContent = `Play ${sk.P.name.toLowerCase()} box 1 over the chord, then the same box with the ${list(add) || 'new notes'}; land on the ${list(tl)} and hear it against the chord, then resolve it a fret to a chord tone.`;
    $('#growLinks').innerHTML = app.link('sequences', `Run sequences through these boxes`, { system: 'caged' }) + app.link('arpeggios', `Arpeggios in ${root.n} ${m.name}`, { scale: true }) +
      app.link('triads', `Its triads up the neck`) + app.link('auditioner', `Loop its chords`, { preset: 'home' }) + app.link('modes', `${m.name} in the mode atlas`, { at: 'atlas' });
    const boxes = [1, 2, 3, 4, 5].map(pos => G.pentScaleBox(m, root, tun, pos, 2));
    const md = m.down ? Object.assign({}, m, { id: m.id + '-down', deg: m.down.slice(), down: null, alt: null }) : null;
    $('#growCards').innerHTML = boxes.map((bx, i) => {
      const sp = span(bx, tun), notes = bx.map(x => ({ s: x.s, f: x.f, midi: x.midi, cls: growCls(x, m), label: lab(root, x.d) }));
      const ghosts = bx.filter(x => x.role === 'move').map(x => ({ s: x.s, f: x.from }));
      PLAY['g' + i] = { ms: md ? upThenDown(bx, G.pentScaleBox(md, root, tun, i + 1, 2)) : upDown(bx), auto: homeChord };
      const title = `Box ${i + 1}${bx.caged ? ` · ${bx.caged} shape` : ''}`;
      return `<article class="bx c${i}"><div class="bxh"><h3>${title}<small>frets ${sp[0]}–${sp[1]}</small></h3><button type="button" class="btn sm" data-play="g${i}" aria-label="Play ${esc(title)}">▶</button></div>` +
        `<div class="dg">${boxSVG(notes, tun, t.names, `${root.n} ${m.name} grown from ${pn} box ${i + 1}`, ghosts)}</div></article>`;
    }).join('');
  }

  /* ---------------- 4 · pentatonics inside the scale ---------------- */
  function renderInside() {
    const m = MODE(), root = ROOT(), t = TUN(), tun = t.strings, L = G.pentsInside(m, root), at = {};
    G.sems(m).forEach((x, i) => { at[x] = i; });
    if (!L.length) {
      $('#subs').innerHTML = `<p class="cap">No complete minor or major pentatonic fits inside ${esc(root.n)} ${esc(m.name)}: ${m.deg.length === 7 ? 'its moved note breaks every one' : 'its step pattern breaks every one'}. Use the pentatonic from section 3 with its moved note, or the triads in the Triad Map.</p>`;
      return;
    }
    const home = G.pentScaleBox(m, root, tun, 1, 2), homeLo = span(home, tun)[0];
    $('#subs').innerHTML = L.map((p, i) => {
      const Pm = G.PENT[p.k], pr = G.ROOTS[G.mod(root.pc + p.rel, 12)];
      let best = null;
      [1, 2, 3, 4, 5].forEach(pos => {
        const bx = G.npsBox(Pm, pr, tun, pos, 2), lo = span(bx, tun)[0];
        [-12, 0, 12].forEach(d => { if (lo + d < 0 || span(bx, tun)[1] + d > 24) return; const dist = Math.abs(lo + d - homeLo); if (!best || dist < best.dist) best = { bx, d, dist }; });
      });
      const bx = best.bx.map(x => Object.assign({}, x, { f: x.f + best.d, midi: x.midi + best.d }));
      const notes = bx.map(x => { const d = m.deg[at[G.mod(x.midi - root.pc, 12)]]; return { s: x.s, f: x.f, midi: x.midi, cls: d === '1' ? 'r' : m.tell.indexOf(d) >= 0 ? 't' : 'p', label: lab(root, d) }; });
      PLAY['s' + i] = { ms: upDown(bx), auto: homeChord };
      const rel = p.rel === 0 ? 'on the root' : p.rel <= 6 ? `on the ${P(p.d)}: ${p.rel} frets up` : `on the ${P(p.d)}: ${12 - p.rel} frets down`;
      const nm = `${p.name} ${p.k} pentatonic`;
      return `<article class="sbx${p.tells.length ? ' hit' : ''}"><div class="bxh"><h3>${esc(nm)}</h3><button type="button" class="btn sm" data-play="s${i}" aria-label="Play ${esc(nm)} over ${esc(homeChord().name)}">▶</button></div>` +
        `<p>${esc(rel)} · same notes as ${esc(p.alt.name)} ${esc(p.alt.k)} pentatonic</p>` +
        `<p>${p.tells.length ? `<b>Carries the ${esc(list(p.tells.map(P)))}</b>` : 'Leaves out the tell'} · skips the ${esc(list(p.omit.map(P)))}</p>` +
        `<div class="dg">${boxSVG(notes, tun, t.names, `${nm} near your box 1, numbered from ${root.n}`)}</div></article>`;
    }).join('');
  }

  /* ---------------- 5 · all 34 ---------------- */
  function renderAll() {
    const root = ROOT();
    let h = '<table class="all"><thead><tr><th>Scale</th><th>Pentatonic</th><th>Moves</th><th>Adds</th><th>Pentatonic with the tell</th></tr></thead><tbody>';
    Object.keys(G.FAM).forEach(f => {
      h += `<tr class="fam"><td colspan="5">${esc(G.FAM[f])}</td></tr>`;
      G.MODES.filter(m => m.fam === f).forEach(m => {
        const sk = G.pentSkeleton(m), tp = G.pentsInside(m, root).filter(p => p.tells.length);
        h += `<tr${m.id === S.mode ? ' class="on"' : ''}><td><button type="button" data-mode="${m.id}">${esc(m.name)}</button></td><td>${sk.pent}</td>` +
          `<td>${esc(sk.change.map(c => P(c.from) + '→' + P(c.to)).join(', ') || '–')}</td><td>${esc(sk.add.map(P).join(', ') || '–')}</td>` +
          `<td>${esc(tp.map(p => `${p.name}${p.k === 'minor' ? 'm' : ''} (${p.rel <= 6 ? p.rel + ' up' : 12 - p.rel + ' down'})`).join(', ') || '–')}</td></tr>`;
      });
    });
    $('#allTable').innerHTML = h + '</tbody></table>';
  }

  /* ---------------- controls ---------------- */
  function seg(sel, key, opts) {
    const el = $(sel);
    el.innerHTML = opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${S[key] === o[0]}">${esc(o[1])}</button>`).join('');
    el.onclick = e => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      const v = opts.find(o => String(o[0]) === b.dataset.v)[0];
      S[key] = v; save(); render();
    };
  }
  function renderControls() {
    seg('#ptLab', 'lab', [['deg', 'Degrees'], ['note', 'Notes']]);
    seg('#ptSpeed', 'speed', [['slow', 'Slow'], ['mid', 'Medium'], ['fast', 'Fast']]);
  }
  /* the scale is a shared setting; the minor/major choice follows it when it changes */
  function setMode(id) { app.set({ mode: id }); }
  let lastMode = null;
  function render() {
    app.load(S, SHARE);
    if (lastMode !== null && lastMode !== S.mode) S.pk = G.pentSkeleton(MODE()).pent;
    lastMode = S.mode;
    renderControls(); renderOctaves(); renderBoxes(); renderGrow(); renderInside(); renderAll();
  }

  root.addEventListener('click', e => {
    const p = e.target.closest('[data-play]');
    if (p) { const x = PLAY[p.dataset.play]; if (x) play(x.ms, x.auto()); return; }
    const md = e.target.closest('#allTable button[data-mode]');
    if (md) { setMode(md.dataset.mode); $('#grow').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); return; }
    const d = e.target.closest('.dt[data-m]');
    if (d) { const I = B.io(); if (I) B.pluck(+d.dataset.m, I.ctx.currentTime + 0.03, 1, 0.35, I); }
  });
  return { render, auto: homeChord, stop: () => B.stop() };
});
