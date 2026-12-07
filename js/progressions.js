/* Guitar Grimoire · Auditioner (a section of the app): the controls over the loop in js/loop.js.
   Type a progression or build it from the palettes; choose how the notes over each chord are picked (one mode, follow
   the chords, pitch axis); loop it with a backing style and a line on top. Every edit can be undone. */
GG.section('auditioner', function (root, app) {
  const G = window.GR, T = G.T, B = window.GRB, L = window.GRL, $ = s => root.querySelector(s), esc = G.esc, mod = x => G.mod(x, 12);
  const S = L.state();
  const P = d => G.pretty(d), list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  let H = null, sel = 0, addMode = 'end';
  const LISTEN_CAP = {
    one: 'The key\'s scale over every chord. A chord with a note outside it is marked ✕: the line rubs against it there.',
    follow: 'Each chord gets the scale on its root that holds it and changes the fewest notes of the key. In-key chords keep the same notes; borrowed chords change only what they must.',
    axis: 'The key\'s root held in the bass; over each chord, the mode on that root that holds it. The root never moves, the mode does.'
  };
  const keyName = () => `${H.root.n} ${H.mode.name}`;
  const nameOf = sl => L.name(sl, H);

  /* ---------------- controls ---------------- */
  function seg(selr, opts, cur, onPick) {
    const el = $(selr);
    el.innerHTML = opts.map(o => `<button type="button" data-v="${esc(String(o[0]))}" aria-pressed="${String(cur) === String(o[0])}">${esc(o[1])}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; const o = opts.find(x => String(x[0]) === b.dataset.v); if (o) onPick(o[0]); };
  }
  function renderControls() {
    seg('#listen', L.LISTEN, S.listen, v => { L.set({ listen: v }); renderControls(); renderProg(); renderOver(); restart(); });
    $('#listenCap').textContent = LISTEN_CAP[S.listen];
    const ln = $('#line'); ln.innerHTML = L.LINES.map(o => `<option value="${o[0]}"${o[0] === S.line ? ' selected' : ''}>${esc(o[1])}</option>`).join('');
    ln.onchange = () => { L.set({ line: ln.value }); restart(); };
    const sty = $('#style'); sty.innerHTML = L.STYLES.map(o => `<option value="${o[0]}"${o[0] === S.style ? ' selected' : ''}>${esc(o[1])}</option>`).join('');
    sty.onchange = () => { L.set({ style: sty.value }); restart(); };
    const bp = $('#bpm'); bp.value = S.bpm; $('#bpmVal').textContent = S.bpm + ' bpm';
    bp.oninput = () => { $('#bpmVal').textContent = bp.value + ' bpm'; };
    bp.onchange = () => { L.set({ bpm: +bp.value }); renderProg(); restart(); };
    seg('#loop', [[true, 'Loop'], [false, 'Once']], S.loop, v => { L.set({ loop: v }); renderControls(); });
    seg('#beats', [[2, '2 beats'], [4, '4 beats'], [8, '8 beats']], S.beats, v => { L.set({ beats: v }); renderControls(); });
    seg('#addMode', [['end', 'At the end'], ['after', 'After the selected chord'], ['replace', 'Replace the selected chord']], addMode, v => { addMode = v; renderControls(); });
    $('#addCap').textContent = 'Tap a chord to hear it and put it in. Teal edges mark the scale\'s signature chords.';
  }
  /* a change to the sound restarts a playing loop so it is heard at once */
  function restart() { if (L.playing()) L.play(); }

  /* ---------------- the progression ---------------- */
  function cardLabel(sl) {
    const sc = L.scaleFor(sl, S.listen, H);
    if (S.listen === 'one') {
      if (sc.clash.length) return `<span class="x">✕ ${esc(list(sc.clash))} not in ${esc(keyName())}</span>`;
      if (sc.tell.length) return `<span class="t">has the tell: ${esc(list(sc.tell))}</span>`;
      return `<span class="s">in ${esc(keyName())}</span>`;
    }
    if (!sc) return '<span class="x">no scale on this root holds it</span>';
    return `${esc(sc.r.n)} ${esc(sc.m.name)}${sl.scale ? '<span class="set" title="Chosen in the bar under the chords; Auto gives the choice back to the app">chosen</span>' : ''} · ` +
      (sc.changes.length ? `<b>${esc(sc.changes.map(L.changeText).join(', '))}</b>` : '<span class="s">same notes</span>');
  }
  function renderProg() {
    const sl = L.slots(), total = sl.reduce((a, s) => a + s.beats, 0);
    if (sel >= sl.length) sel = sl.length - 1;
    const cur = L.playing() ? L.current() : -1;
    $('#progCap').textContent = sl.length ? `${sl.length} chord${sl.length > 1 ? 's' : ''} · ${total} beats · ${(total * 60 / S.bpm).toFixed(1)} s a pass at ${S.bpm} bpm. Tap a chord to select and hear it.` : '';
    $('#prog').innerHTML = sl.length ? sl.map((s, i) =>
      `<article class="slot${i === sel ? ' on' : ''}${i === cur ? ' cur' : ''}" data-i="${i}" tabindex="0" aria-label="${esc(nameOf(s))}, ${s.beats} beats">` +
      `<div class="sh"><span>${esc(L.numeral(s))}</span><span>${s.beats} beat${s.beats > 1 ? 's' : ''}</span></div><h3>${esc(nameOf(s))}</h3><p class="cs">${cardLabel(s)}</p></article>`).join('')
      : '<p class="empty">No chords yet: type some above, tap them in from section 2, or start from one below.</p>';
    const ti = $('#typeIn'); if (document.activeElement !== ti) ti.value = L.text(sl, H, S.beats);
    renderSlotBar();
    const pr = L.presets(H);
    $('#presets').innerHTML = `<button type="button" class="btn sm" id="undo"${L.canUndo() ? '' : ' disabled'}>↶ Undo</button>` +
      pr.map((p, k) => `<button type="button" class="btn sm" data-preset="${k}">Start from ${esc(p.label)}: ${esc(p.slots.map(nameOf).join(' – '))}</button>`).join('') +
      (sl.length ? '<button type="button" class="btn sm" data-preset="clear">Clear</button>' : '');
  }
  function renderSlotBar() {
    const sl = L.slots(), s = sl[sel], bar = $('#slotBar');
    if (!s) { bar.hidden = true; bar.innerHTML = ''; return; }
    bar.hidden = false;
    const r = L.rootObj(s.rel, H, s.lt), bassRel = s.bass == null ? s.rel : s.bass;
    let h = `<b>${esc(nameOf(s))}</b><span class="grpb"><button type="button" data-act="left" aria-label="Move earlier">←</button><button type="button" data-act="right" aria-label="Move later">→</button></span>` +
      `<span class="grpb"><button type="button" data-act="minus" aria-label="One beat shorter">−</button><button type="button" data-act="plus" aria-label="One beat longer">+</button></span>` +
      `<button type="button" data-act="dup">Duplicate</button><button type="button" data-act="del">Remove</button>`;
    h += `<label>Bass <select id="slotBass" aria-label="Bass note">${Array.from({ length: 12 }, (_, k) => { const rel = mod(s.rel + k); return `<option value="${rel}"${rel === bassRel ? ' selected' : ''}>${k === 0 ? 'Root (' + esc(r.n) + ')' : esc(L.spellRel(rel, H))}</option>`; }).join('')}</select></label>`;
    if (S.listen !== 'one') {
      const opts = L.options(s, S.listen, H), on = S.listen === 'axis' ? H.root.n : r.n;
      h += `<label>Scale <select id="slotScale" aria-label="Scale over this chord"><option value="">Auto</option>${opts.map(m => `<option value="${m.id}"${s.scale === m.id ? ' selected' : ''}>${esc(on)} ${esc(m.name)}</option>`).join('')}</select></label>`;
    }
    bar.innerHTML = h;
  }
  function editSel(fn) { const sl = L.slots().map(x => Object.assign({}, x)); if (!sl[sel]) return; fn(sl); L.commit(sl); }

  /* ---------------- adding chords ---------------- */
  const chip = (sl, label, small, cls) => `<button type="button" class="chip${cls ? ' ' + cls : ''}" data-rel="${sl.rel}" data-iv="${sl.iv.join(',')}"${sl.lt != null ? ` data-lt="${sl.lt}"` : ''}><b>${esc(label)}</b><small>${esc(small)}</small></button>`;
  const tri = (pc, q, nm) => { const o = { rel: mod(pc - H.root.pc), iv: T.TQ[q].iv.slice(), beats: S.beats }, lt = L.ltOf(nm || '', H); if (lt != null) o.lt = lt; return o; };
  function change(m) {
    const tk = G.tokens(m), pcOf = d => mod(H.root.pc + G.SEMI[d]), src = tk.map(pcOf);
    const gone = H.tokens.filter(d => src.indexOf(pcOf(d)) < 0), added = tk.filter(d => H.pcs.indexOf(pcOf(d)) < 0), out = [];
    gone.slice().forEach(g => { const k = added.findIndex(a => G.dn(a) === G.dn(g)); if (k >= 0) { out.push(G.spell(H.root, g) + ' → ' + G.spell(H.root, added[k])); added.splice(k, 1); gone.splice(gone.indexOf(g), 1); } });
    return out.concat(gone.length ? ['drops ' + gone.map(d => G.spell(H.root, d)).join(', ')] : [], added.length ? ['adds ' + added.map(d => G.spell(H.root, d)).join(', ')] : []).join('; ');
  }
  function renderPalette() {
    const up = G.chordsOf(H.mode, H.root);
    $('#auInKeyH').textContent = `In ${keyName()}`;
    $('#auInKey').innerHTML = up.filter(c => G.S3[c.q3] !== undefined).map(c => chip(L.fromEngine(c, false, H), c.tri, c.num, c.sig ? 'sig' : '')).join('');
    $('#inKey7').innerHTML = up.map(c => { const sl = L.fromEngine(c, true, H); return sl ? chip(sl, c.sev, L.numeral(sl), c.sig ? 'sig' : '') : ''; }).join('');
    const COL = ['add9', 'madd9', 'maj9', 'm9', '9', 'm11', '69', 'maj7s11', 'sus2', 'sus4', '7sus4', 'q4'], col = [];
    H.tokens.forEach((d, i) => {
      if (H.mode.down && H.mode.deg.indexOf(d) < 0) return;
      const rel = G.SEMI[d], lt = L.ltOf(G.spell(H.root, d), H);
      COL.forEach(id => { const q = B.Q[id]; if (q.iv.every(x => H.pcs.indexOf(mod(H.root.pc + rel + x)) >= 0)) col.push({ rel, iv: q.iv.slice(), beats: S.beats, lt }); });
    });
    $('#colour').innerHTML = col.map(sl => chip(sl, nameOf(sl), L.numeral(sl))).join('') || '<p class="cap">None in this scale.</p>';
    $('#colourN').textContent = col.length ? `(${col.length})` : '';
    $('#moves').innerHTML = T.recipes(H).map(r => { const nm = T.triName(r.pc, r.q, H.preferFlat).name, sl = tri(r.pc, r.q, nm); return `<button type="button" class="chip wide" data-rel="${sl.rel}" data-iv="${sl.iv.join(',')}"${sl.lt != null ? ` data-lt="${sl.lt}"` : ''} title="${esc(r.why)}"><b>${esc(nm)} · ${esc(r.name)}</b><small>${esc(r.why)}</small></button>`; }).join('');
    const by = {};
    for (let d = 0; d < 12; d++) ['maj', 'min', 'dim', 'aug'].forEach(q => {
      const a = T.analyze(H, mod(H.root.pc + d), q);
      if (a.nOut !== 1 || !a.nearest) return;
      (by[a.nearest.id] = by[a.nearest.id] || { m: G.MODE[a.nearest.id], dist: a.nearest.dist, items: [] }).items.push(a);
    });
    const order = G.MODES.map(m => m.id);
    $('#auBorrow').innerHTML = Object.keys(by).map(k => by[k]).sort((x, y) => x.dist - y.dist || order.indexOf(x.m.id) - order.indexOf(y.m.id)).map(g =>
      `<h4 class="ph">From ${esc(H.root.n)} ${esc(g.m.name)} <span class="chg">· ${esc(change(g.m))}</span></h4><div class="chips">${g.items.map(a => chip(tri(a.pc, a.q, a.name), a.name, a.num)).join('')}</div>`).join('') || '<p class="cap">None.</p>';
    const ar = $('#auAnyRoot'), aq = $('#auAnyQ'), keepR = ar.value, keepQ = aq.value;
    ar.innerHTML = Array.from({ length: 12 }, (_, r) => `<option value="${r}">${esc(L.spellRel(r, H))}</option>`).join('');
    aq.innerHTML = B.QS.map(q => `<option value="${q[0]}">${esc(q[2])}</option>`).join('');
    if (keepR) ar.value = keepR; if (keepQ) aq.value = keepQ;
  }
  function place(sl) {
    const ls = L.slots().map(x => Object.assign({}, x));
    if (addMode === 'replace' && ls[sel]) { sl.beats = ls[sel].beats; ls[sel] = sl; }
    else if (addMode === 'after' && ls[sel]) { ls.splice(sel + 1, 0, sl); sel += 1; }
    else { ls.push(sl); sel = ls.length - 1; }
    L.commit(ls); audition(sl);
    const el = root.querySelectorAll('#prog .slot')[sel]; if (el) el.scrollIntoView({ block: 'nearest' });
  }
  function audition(sl) {
    if (L.playing()) return;
    const I = B.io(); if (!I) return;
    const pc = mod(H.root.pc + sl.rel), bass = sl.bass == null ? null : mod(H.root.pc + sl.bass);
    B.stop(); B.strum(L.voicing(pc, sl.iv, bass), I.ctx.currentTime + 0.04, 1.6, 0.2, 0.02, I);
  }

  /* ---------------- the scale over the selected chord ---------------- */
  const r1 = x => Math.round(x * 10) / 10;
  const MARK = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  function dot(cx, cy, R, cls, label, m) {
    const t = String(label), fs = t.length > 2 ? R * 0.78 : t.length > 1 ? R * 0.95 : R * 1.05;
    return `<g class="dt ${cls}"${m != null ? ` data-m="${m}"` : ''}><circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(R)}"/><text x="${r1(cx)}" y="${r1(cy + fs * 0.36)}" font-size="${r1(fs)}">${esc(t)}</text></g>`;
  }
  function neck(o) {
    const n = o.tun.length, a = o.from, b = o.to, open = a === 0, first = Math.max(1, a);
    const FW = o.fw || 30, SG = o.sg || 17, Lm = 24, R = o.R || 7.8, OC = open ? 22 : 0, Tp = 10;
    const along = f => f === 0 ? Lm + OC / 2 : Lm + OC + (f - first + 0.5) * FW;
    const wire = j => Lm + OC + (j - (first - 1)) * FW;
    const end = wire(b), y = s => Tp + (n - 1 - s) * SG, W = end + 8, Hh = Tp + (n - 1) * SG + 26;
    const p = [`<svg class="fill" style="min-width:${Math.round(W * 0.8)}px;max-width:${Math.round(W * 1.4)}px" viewBox="0 0 ${r1(W)} ${r1(Hh)}" width="${r1(W)}" height="${r1(Hh)}" role="img" aria-label="${esc(o.aria)}">`];
    p.push(`<rect class="bd" x="${r1(wire(first - 1))}" y="${r1(Tp - 8)}" width="${r1(end - wire(first - 1))}" height="${r1((n - 1) * SG + 16)}"/>`);
    for (let j = first - 1; j <= b; j++) p.push(`<line class="${j === 0 ? 'nut' : 'fw'}" x1="${r1(wire(j))}" y1="${r1(Tp - 8)}" x2="${r1(wire(j))}" y2="${r1(Tp + (n - 1) * SG + 8)}"/>`);
    for (let s = 0; s < n; s++) p.push(`<line class="st" x1="${r1(open ? Lm + 3 : wire(first - 1))}" y1="${r1(y(s))}" x2="${r1(end)}" y2="${r1(y(s))}"/><text class="sn" x="${Lm - 7}" y="${r1(y(s) + 4)}">${esc(o.names[s])}</text>`);
    o.notes.forEach(nt => { if (nt.f >= a && nt.f <= b) p.push(dot(along(nt.f), y(nt.s), R, nt.cls, nt.label, nt.midi)); });
    for (let j = first; j <= b; j++) p.push(`<text class="fn${MARK.indexOf(j) >= 0 ? ' mk' : ''}" x="${r1(along(j))}" y="${r1(Hh - 6)}">${j}</text>`);
    p.push('</svg>');
    return p.join('');
  }
  /* the Arpeggios tab has triads and 7th chords: send the exact chord when it has it, else say what it will show */
  function arpLink(nm, cc) {
    const A = G.A; if (!A) return '';
    const k = n => cc.iv.slice(0, n).map(x => mod(x)).join(','), find = key => A.QORD.find(x => A.AQ[x].iv.join(',') === key);
    const exact = find(cc.iv.map(x => mod(x)).join(',')), q = exact || find(k(4)) || find(k(3));
    if (!q) return '';
    const SUF = { maj: '', min: 'm', dim: '°', aug: '+', maj7: 'maj7', dom7: '7', min7: 'm7', m7b5: 'm7♭5', dim7: '°7' };
    const sub = exact ? `${nm} as arpeggios` : `${nm}: its ${nm.replace(/^([A-G][♯♭]*).*$/, '$1')}${SUF[q]} arpeggios`;
    return app.link('arpeggios', sub, { chord: cc });
  }
  function renderOver() {
    const sl = L.slots(), i = L.playing() && L.current() >= 0 ? L.current() : sel, s = sl[i];
    const clear = () => { ['#overGuitar', '#overNotes', '#overNeck', '#auPos', '#auLab', '#overLinks'].forEach(x => { $(x).innerHTML = ''; }); };
    if (!s) { $('#overTitle').textContent = 'Over each chord'; $('#overTheory').textContent = 'Add a chord, then tap it to see the notes heard over it.'; clear(); return; }
    const nm = nameOf(s), num = L.numeral(s), r = L.rootObj(s.rel, H, s.lt), chord = s.iv.map(x => mod(r.pc + x)), sc = L.scaleFor(s, S.listen, H);
    const cc = { pc: r.pc, iv: s.iv.slice() };
    $('#overLinks').innerHTML = app.link('triads', `${nm} as triad grips`, { chord: cc }) + arpLink(nm, cc);
    if (!sc) {
      $('#overTitle').textContent = `Over ${nm} (${num})`;
      $('#overTheory').textContent = `No scale on ${S.listen === 'axis' ? H.root.n : r.n} holds every note of ${nm}; the line uses the key's notes here.`;
      ['#overGuitar', '#overNotes', '#overNeck'].forEach(x => { $(x).innerHTML = ''; }); return;
    }
    const m = sc.m, tell = m.tell.map(P), ch = sc.changes.map(L.changeText), scName = `${sc.r.n} ${m.name}`;
    $('#overTitle').textContent = `Over ${nm} (${num}): ${scName}`;
    let th, gu;
    if (S.listen === 'one') {
      const fs = L.scaleFor(s, 'follow', H);
      if (sc.clash.length) th = `${esc(nm)} has ${esc(list(sc.clash))}, which ${sc.clash.length > 1 ? "aren't" : "isn't"} in ${esc(scName)}. In one-mode listening the line keeps the key's notes, so it rubs against the chord here.` +
        (fs ? ` Follow the chords would play ${esc(fs.r.n)} ${esc(fs.m.name)} over it${fs.changes.length ? ` (${esc(fs.changes.map(L.changeText).join(', '))})` : ''}.` : '');
      else if (sc.tell.length) th = `${esc(nm)} carries ${esc(scName)}'s tell (${esc(list(sc.tell))}): this is the chord that makes the mode audible.`;
      else th = `${esc(nm)} sits inside ${esc(scName)}: the line keeps the key's notes and the chord colours them.`;
      gu = `Stay in one position of ${esc(scName)}. The red and black dots are ${esc(nm)}'s tones; land on one as the chord arrives` + (sc.tell.length ? ', and lean on the tell.' : '.');
    } else if (S.listen === 'follow') {
      th = (ch.length ? `${esc(nm)} is outside the key, so the scale over it is ${esc(scName)}: ${esc(list(ch))}. Same notes as ${esc(sc.parent)}.`
        : `${esc(nm)} is in the key, so its scale is the key's own notes heard from ${esc(sc.r.n)}: ${esc(scName)}. Same notes, new centre.`) + (sc.manual ? ' (Set by you.)' : '');
      gu = `Stay in one position and let the chord tones move under you: the red and black dots are ${esc(nm)}, the hollow ones the rest of its scale.` + (ch.length ? ` Move the changed note${ch.length > 1 ? 's' : ''} (${esc(list(ch))}) for this chord only.` : ' Land on a chord tone as the chord arrives.');
    } else {
      th = `Over the held ${esc(H.root.n)}, ${esc(nm)} fits ${esc(scName)}` + (ch.length ? `: ${esc(list(ch))} against ${esc(keyName())}.` : `, the key's own notes.`) + ' The root never moves; the mode changes around it.' + (sc.manual ? ' (Set by you.)' : '');
      gu = `Keep your hand in one ${esc(H.root.n)} position and play the same phrase over every chord: the changed notes do the work.`;
    }
    $('#overTheory').innerHTML = th + ` Its tell is the ${esc(list(tell))}. ${esc(m.sound || '')}`;
    $('#overGuitar').innerHTML = gu;
    $('#overNotes').innerHTML = m.deg.map((d, k) => {
      const pc = sc.pcs[k], c = d === '1' ? 'r' : chord.indexOf(pc) >= 0 ? 'p' : m.tell.indexOf(d) >= 0 ? 't' : 'a';
      return `<span class="pill ${c}"><b>${esc(d === '1' ? 'R' : P(d))}</b><i>${esc(sc.names[k])}</i></span>`;
    }).join('');
    const k = L.key(), t = k.tun, tun = t.strings, boxes = [1, 2, 3, 4, 5].map(pos => G.pentScaleBox(H.mode, H.root, tun, pos, 2));
    $('#auPos').innerHTML = boxes.map((bx, j) => `<button type="button" data-pos="${j + 1}" aria-pressed="${S.pos === j + 1}">${j + 1}${bx.caged ? ' · ' + bx.caged : ''}</button>`).join('');
    $('#auLab').innerHTML = [['chord', 'From the chord'], ['key', 'From the key'], ['note', 'Notes']].map(o => `<button type="button" data-lab="${o[0]}" aria-pressed="${S.lab === o[0]}">${o[1]}</button>`).join('');
    const bx = boxes[S.pos - 1], drop = tun[1] - tun[0] === 7 ? 0 : -1, std = bx.filter(x => x.s !== drop), lo = Math.min(...std.map(x => x.f)), hi = Math.max(...std.map(x => x.f));
    const notes = [];
    for (let st = 0; st < tun.length; st++) for (let f = Math.max(0, lo + (st === drop ? 2 : 0)); f <= hi + (st === drop ? 2 : 0); f++) {
      const midi = tun[st] + f, j = sc.pcs.indexOf(mod(midi)); if (j < 0) continue;
      const d = m.deg[j], pc = sc.pcs[j], kk = H.pcs.indexOf(pc);
      const label = S.lab === 'note' ? sc.names[j] : S.lab === 'key' ? (kk >= 0 ? (H.tokens[kk] === '1' ? 'R' : P(H.tokens[kk])) : T.REL[mod(pc - H.root.pc)]) : (S.listen === 'follow' ? (d === '1' ? 'R' : P(d)) : T.REL[mod(pc - r.pc)]);
      notes.push({ s: st, f, midi, label, cls: pc === r.pc ? 'r' : chord.indexOf(pc) >= 0 ? 'p' : m.tell.indexOf(d) >= 0 ? 't' : 'a' });
    }
    $('#overNeck').innerHTML = neck({ tun, names: t.names, from: Math.max(0, lo - 1), to: Math.min(24, hi + 2), notes, fw: 40, sg: 22, R: 9.5, aria: `${nm} with ${scName} in position ${S.pos}` });
  }
  function markCur() {
    const cur = L.playing() ? L.current() : -1;
    root.querySelectorAll('#prog .slot').forEach((el, i) => { el.classList.toggle('cur', i === cur); el.classList.toggle('on', i === sel); });
    $('#play').textContent = L.playing() ? '↻ Restart' : '▶ Play';
    renderOver();
  }

  /* ---------------- render ---------------- */
  function render() {
    H = L.key().H;
    L.slots();
    renderControls(); renderProg(); renderPalette(); renderOver(); markCur();
  }

  /* ---------------- events ---------------- */
  L.on(ev => {
    if (!H) return;
    if (ev === 'slots') { renderProg(); renderOver(); }
    else if (ev === 'settings') { renderProg(); }
    else if (ev === 'slot' || ev === 'stop' || ev === 'play') markCur();
  });
  $('#typeForm').addEventListener('submit', e => {
    e.preventDefault();
    const r = L.parse($('#typeIn').value, H, S.beats), er = $('#typeErr');
    if (r.bad.length || !r.slots.length) { er.hidden = false; er.textContent = r.bad.length ? `Didn't recognise ${r.bad.map(x => '"' + x + '"').join(', ')}. Try names like Bm9, F#7, Gmaj7#11, Asus4, G/B, Em:2.` : 'Type at least one chord.'; return; }
    er.hidden = true; sel = 0; $('#typeIn').blur(); L.commit(r.slots); restart();
  });
  $('#typeAdd').addEventListener('click', () => {
    const r = L.parse($('#typeIn').value, H, S.beats), er = $('#typeErr');
    if (r.bad.length || !r.slots.length) { er.hidden = false; er.textContent = r.bad.length ? `Didn't recognise ${r.bad.map(x => '"' + x + '"').join(', ')}.` : 'Type at least one chord.'; return; }
    er.hidden = true;
    const ls = L.slots().map(x => Object.assign({}, x)), at = ls[sel] ? sel + 1 : ls.length;
    ls.splice(at, 0, ...r.slots); sel = at; L.commit(ls);
  });
  root.addEventListener('change', e => {
    if (e.target.id === 'slotBass') { const v = +e.target.value; editSel(ls => { const s = ls[sel]; if (v === s.rel) { delete s.bass; delete s.blt; } else { s.bass = v; delete s.blt; } }); restart(); }
    if (e.target.id === 'slotScale') { const v = e.target.value; editSel(ls => { if (v) ls[sel].scale = v; else delete ls[sel].scale; }); restart(); }
  });
  root.addEventListener('click', e => {
    if (e.target.closest('#play')) { L.play(); return; }
    if (e.target.closest('#stop')) { L.stop(); return; }
    if (e.target.closest('#undo')) { if (L.undo()) restart(); return; }
    const add = e.target.closest('[data-rel][data-iv]');
    if (add) { const sl = { rel: +add.dataset.rel, iv: add.dataset.iv.split(',').map(Number), beats: S.beats }; if (add.dataset.lt != null) sl.lt = +add.dataset.lt; place(sl); return; }
    if (e.target.closest('#anyAdd')) { const q = B.Q[$('#auAnyQ').value], rel = +$('#auAnyRoot').value, sl = { rel, iv: q.iv.slice(), beats: S.beats }, lt = L.ltOf(L.spellRel(rel, H), H); if (lt != null) sl.lt = lt; place(sl); return; }
    const pr = e.target.closest('[data-preset]');
    if (pr) {
      if (pr.dataset.preset === 'clear') { sel = 0; L.commit([]); return; }
      const p = L.presets(H)[+pr.dataset.preset]; if (!p) return;
      sel = 0; L.commit(p.slots); if (p.listen && p.listen !== S.listen) { L.set({ listen: p.listen }); renderControls(); renderProg(); renderOver(); }
      restart(); return;
    }
    const act = e.target.closest('#slotBar [data-act]');
    if (act) {
      const a = act.dataset.act, n = L.slots().length;
      if (a === 'left' && sel > 0) { editSel(ls => { ls.splice(sel - 1, 0, ls.splice(sel, 1)[0]); }); sel -= 1; renderProg(); }
      else if (a === 'right' && sel < n - 1) { editSel(ls => { ls.splice(sel + 1, 0, ls.splice(sel, 1)[0]); }); sel += 1; renderProg(); }
      else if (a === 'minus') editSel(ls => { ls[sel].beats = Math.max(1, ls[sel].beats - 1); });
      else if (a === 'plus') editSel(ls => { ls[sel].beats = Math.min(16, ls[sel].beats + 1); });
      else if (a === 'dup') { editSel(ls => { ls.splice(sel + 1, 0, Object.assign({}, ls[sel])); }); sel += 1; renderProg(); }
      else if (a === 'del') { editSel(ls => { ls.splice(sel, 1); }); sel = Math.max(0, Math.min(sel, L.slots().length - 1)); renderProg(); }
      restart(); return;
    }
    const ps = e.target.closest('#auPos [data-pos]'); if (ps) { L.set({ pos: +ps.dataset.pos }); renderOver(); return; }
    const lb = e.target.closest('#auLab [data-lab]'); if (lb) { L.set({ lab: lb.dataset.lab }); renderOver(); return; }
    const slot = e.target.closest('#prog .slot');
    if (slot) { sel = +slot.dataset.i; renderSlotBar(); markCur(); audition(L.slots()[sel]); return; }
    const d = e.target.closest('.dt[data-m]');
    if (d && !L.playing()) { const I = B.io(); if (I) B.pluck(+d.dataset.m, I.ctx.currentTime + 0.03, 1, 0.35, I); }
  });
  root.addEventListener('keydown', e => {
    const slot = e.target.closest && e.target.closest('#prog .slot');
    if (slot && (e.key === 'Enter' || e.key === ' ') && e.target === slot) { e.preventDefault(); sel = +slot.dataset.i; renderSlotBar(); markCur(); audition(L.slots()[sel]); }
  });
  /* context from another tab:
       { progression: [{ pc, iv, bass?, n?, scale? }], replace?, listen?, style?, bpm?, play? }   a loop (replaces, or is added)
       { text: 'Fm E', scales?: [...], replace?, ... }                                             typed chords
       { add | chord: { pc, iv, bass? } }                                                         one chord, added at the end
       { preset: 'vamp' | 'axis' | ..., replace? }                                                a starting loop */
  function open(p) {
    if (!p) return;
    H = L.key().H;
    const patch = {};
    if (p.listen && L.LISTEN.some(o => o[0] === p.listen)) patch.listen = p.listen;
    if (p.style && L.STYLES.some(o => o[0] === p.style)) patch.style = p.style;
    if (Number.isInteger(p.bpm) && p.bpm >= 40 && p.bpm <= 240) patch.bpm = p.bpm;
    if (Object.keys(patch).length) L.set(patch);
    let load = null;
    if (Array.isArray(p.progression) && p.progression.length) load = p.progression.map(c => {
      const o = { rel: mod(c.pc - H.root.pc), iv: c.iv.slice(), beats: c.beats || S.beats };
      if (c.n) { const lt = L.ltOf(c.n, H); if (lt != null) o.lt = lt; }
      if (c.bass != null && mod(c.bass) !== mod(c.pc)) o.bass = mod(c.bass - H.root.pc);
      if (c.scale) o.scale = c.scale;
      return o;
    });
    else if (p.text) { const r = L.parse(p.text, H, S.beats); if (!r.bad.length) load = r.slots; if (load && Array.isArray(p.scales)) load.forEach((o, k) => { if (p.scales[k] && G.MODE[p.scales[k]]) o.scale = p.scales[k]; }); }
    else if (p.preset) { const pr = L.presets(H).find(x => x.id === p.preset) || (p.preset === 'vamp' || p.preset === 'home' ? L.presets(H)[0] : null); if (pr && (p.replace || !L.slots().length)) { load = pr.slots; p.replace = true; if (pr.listen) L.set({ listen: pr.listen }); } }
    if (load) { if (p.replace) { sel = 0; L.commit(load); } else { const ls = L.slots().concat(load); sel = L.slots().length; L.commit(ls); } }
    const c = p.add || p.chord;
    if (c && Array.isArray(c.iv)) {
      const sl = { rel: mod(c.pc - H.root.pc), iv: c.iv.slice(), beats: S.beats };
      if (c.n) { const lt = L.ltOf(c.n, H); if (lt != null) sl.lt = lt; }
      if (c.bass != null && mod(c.bass) !== mod(c.pc)) sl.bass = mod(c.bass - H.root.pc);
      const ls = L.slots().concat([sl]); sel = ls.length - 1; L.commit(ls);
    }
    renderControls(); renderProg(); renderOver();
    if (p.play) L.play(); else if (c) audition(L.slots()[sel]);
    const el = root.querySelectorAll('#prog .slot')[sel]; if (el) el.scrollIntoView({ block: 'nearest' });
  }
  const cb = $('#colourBox'); if (cb && !window.matchMedia('(max-width: 599px)').matches) cb.open = true;
  return { render, open, stop: () => L.stop(), auto: () => ({ follow: true, short: 'your chords', text: 'Here the backing is your progression; Play over applies to the other tabs.' }) };
});
