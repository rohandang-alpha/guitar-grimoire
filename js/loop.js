/* Guitar Grimoire · the loop: the chord progression the Auditioner edits, shared with every tab ("Play over: My loop").

   A chord is stored relative to the key, { rel, iv, beats, bass?, scale? }: rel and bass are semitones above the key
   root, iv the chord's intervals, scale an optional mode id that overrides the automatic choice. A new key transposes
   the loop; a new scale re-reads it.

   Three ways to choose the notes heard over each chord (S.listen):
     one     one mode: the key's scale over every chord. A chord with a note outside it is flagged as a clash.
     follow  follow the chords: the scale on the chord's root that holds every chord tone and changes the fewest notes
             of the key (a diatonic chord keeps the key's notes; a borrowed chord changes only what it must).
     axis    pitch axis: the key root is held in the bass, and over each chord the mode on that root that holds the
             chord and sits nearest the key.

   The loop plays through the app's one transport (GRB.later / GRB.stop), so starting any other ▶ stops it. */
window.GRL = (function () {
  'use strict';
  var G = window.GR, T = G.T, B = window.GRB;
  var mod = function (x) { return ((x % 12) + 12) % 12; };
  var KEY = 'grimoire-prog-v1';
  var STYLES = [['strum', 'Strum: open chords'], ['pad', 'Pad: sustained'], ['tremolo', 'Tremolo: post-rock, blackgaze'], ['arp', 'Arpeggio: picked'], ['power', 'Power chords: palm-muted']];
  var LINES = [['scale', 'Scale line'], ['pent', 'Pentatonic line'], ['arp', 'Arpeggios'], ['triad', 'Voice-led triads'], ['none', 'Nothing: just the chords']];
  var LISTEN = [['one', 'One mode'], ['follow', 'Follow the chords'], ['axis', 'Pitch axis']];
  var DEF = { bpm: 100, beats: 4, style: 'strum', line: 'scale', listen: 'one', loop: true, pos: 1, lab: 'chord', slots: null };
  var S = Object.assign({}, DEF);
  try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  /* earlier versions had one "over" setting; "each chord's own scale" was only its default, so it maps to one mode */
  if (S.over && !S.line) { S.line = { none: 'none', pent: 'pent', arp: 'arp', triad: 'triad' }[S.over] || 'scale'; }
  delete S.over;
  if (!(Number.isInteger(S.bpm) && S.bpm >= 40 && S.bpm <= 240)) S.bpm = DEF.bpm;
  if ([1, 2, 3, 4, 6, 8].indexOf(S.beats) < 0) S.beats = DEF.beats;
  if (!STYLES.some(function (o) { return o[0] === S.style; })) S.style = DEF.style;
  if (!LINES.some(function (o) { return o[0] === S.line; })) S.line = DEF.line;
  if (!LISTEN.some(function (o) { return o[0] === S.listen; })) S.listen = DEF.listen;
  S.loop = S.loop !== false;
  if (!(Number.isInteger(S.pos) && S.pos >= 1 && S.pos <= 5)) S.pos = DEF.pos;
  if (['chord', 'key', 'note'].indexOf(S.lab) < 0) S.lab = DEF.lab;
  var okSlot = function (x) {
    return x && Number.isInteger(x.rel) && x.rel >= 0 && x.rel < 12 && Array.isArray(x.iv) && x.iv.length >= 2 && x.iv.every(Number.isInteger) &&
      Number.isInteger(x.beats) && x.beats >= 1 && x.beats <= 16 && (x.bass == null || (Number.isInteger(x.bass) && x.bass >= 0 && x.bass < 12)) &&
      (x.scale == null || !!G.MODE[x.scale]);
  };
  var okLt = function (v) { return Number.isInteger(v) && v >= 0 && v < 7; };
  function clean(list) {
    return (Array.isArray(list) ? list : []).filter(okSlot).map(function (x) {
      var o = { rel: x.rel, iv: x.iv.slice(), beats: x.beats };
      if (okLt(x.lt)) o.lt = x.lt;
      if (x.bass != null && x.bass !== x.rel) { o.bass = x.bass; if (okLt(x.blt)) o.blt = x.blt; }
      if (x.scale) o.scale = x.scale;
      return o;
    });
  }
  S.slots = Array.isArray(S.slots) ? clean(S.slots) : null;
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------------- the key ---------------- */
  function key() {
    var s = window.GG ? window.GG.get() : { root: 11, mode: 'aeolian', inst: 'seven', six: 'd6', seven: 'b7' };
    var H = T.home(s.root, s.mode);
    return { H: H, tun: G.TUN[s.inst === 'six' ? s.six : s.seven], mpcs: pcsOn(H.mode, H.root.pc) };
  }
  function pcsOn(m, pc) { return G.sems(m).map(function (x) { return mod(pc + x); }); }

  /* ---------------- names ---------------- */
  var EXTRA = { '0,4,6': '(♭5)', '0,2,6': 'sus2(♭5)', '0,4,8,10': '7♯5', '0,4,6,10': '7♭5', '0,3,7,9': 'm6', '0,4,7,9': '6', '0,3,6,11': '°(maj7)', '0,4,6,11': 'maj7♭5',
    '0,4,7,10,14,21': '13', '0,4,7,11,14,21': 'maj13', '0,3,8,10': 'm7♯5', '0,4,7,10,17': '11', '0,4,7,11,14,18': 'maj9♯11', '0,2,7,10': '7sus2', '0,4,7,10,13,15': '7♭9♯9', '0,3,7,14,17': 'm(add9,11)' };
  function suffix(iv) { var k = iv.join(','), q = B.QS.find(function (x) { return x[3].join(',') === k; }); return q ? q[1] : EXTRA[k] != null ? EXTRA[k] : ''; }
  var LET = 'CDEFGAB', LSEM = [0, 2, 4, 5, 7, 9, 11];
  function spellAt(pc, letter) { var acc = { 0: '', 1: '♯', 2: '♯♯', 11: '♭', 10: '♭♭' }[mod(pc - LSEM[letter])]; return acc == null ? null : LET[letter] + acc; }
  /* a note above the key root: spelled from the letter hint lt (letters above the root's letter) when there is one,
     else from the key's own spelling, else the usual sharp or flat name */
  function spellRel(rel, H, lt) {
    var pc = mod(H.root.pc + rel);
    if (lt != null) { var n0 = spellAt(pc, (H.root.l + lt) % 7); if (n0) return n0; }
    var i = H.pcs.indexOf(pc); return i >= 0 ? G.spell(H.root, H.tokens[i]) : T.triName(pc, 'maj', H.preferFlat).root;
  }
  function ltOf(n, H) { var l = LET.indexOf(String(n)[0].toUpperCase()); return l < 0 ? null : (l - H.root.l + 7) % 7; }
  function rootObj(rel, H, lt) { var n = spellRel(rel, H, lt); return { n: n, l: LET.indexOf(n[0]), pc: mod(H.root.pc + rel) }; }
  function name(sl, H) { return spellRel(sl.rel, H, sl.lt) + suffix(sl.iv) + (sl.bass != null && sl.bass !== sl.rel ? '/' + spellRel(sl.bass, H, sl.blt) : ''); }
  var TRIQ = { '0,4,7': 'maj', '0,3,7': 'min', '0,3,6': 'dim', '0,4,8': 'aug', '0,2,7': 'sus', '0,5,7': 'sus4', '0,4,6': 'maj♭5', '0,2,6': 'sus2♭5', '0,5,10': 'q4' };
  function triQ(iv) { return TRIQ[iv.slice(0, 3).join(',')] || (iv.length === 2 ? 'pow' : 'maj'); }
  var NSUF = { '0,7': '5', '0,3,6': '°', '0,4,8': '+', '0,2,7': 'sus2', '0,5,7': 'sus4', '0,4,7,11': 'maj7', '0,4,7,10': '7', '0,3,7,10': '7', '0,3,6,10': 'ø7', '0,3,6,9': '°7',
    '0,3,7,11': '(maj7)', '0,4,8,11': '+maj7', '0,4,7,10,13': '7♭9', '0,4,7,10,15': '7♯9', '0,4,7,14': 'add9', '0,3,7,14': '(add9)', '0,4,6': '(♭5)', '0,2,6': 'sus2(♭5)', '0,4,8,10': '+7', '0,4,6,10': '7♭5', '0,3,7,9': '6', '0,4,7,9': '6',
    '0,4,7,11,14': 'maj9', '0,3,7,10,14': '9', '0,4,7,10,14': '9', '0,3,7,10,14,17': '11', '0,4,7,9,14': '6/9', '0,4,7,11,18': 'maj7♯11', '0,5,7,10': '7sus4', '0,5,10,15': ' 4ths' };
  function numeral(sl) {
    var q = triQ(sl.iv), m = /^(♭?)(.*)$/.exec(T.RN[sl.rel]);
    return m[1] + (q === 'min' || q === 'dim' ? m[2].toLowerCase() : m[2]) + (NSUF[sl.iv.join(',')] || '') + (sl.bass != null && sl.bass !== sl.rel ? '/' + T.RN[sl.bass] : '');
  }

  /* ---------------- reading typed chords ---------------- */
  var ALIAS = [['maj7#11', 'maj7♯11'], ['maj7b5', 'maj7♭5'], ['7#9', '7♯9'], ['7b9', '7♭9'], ['7#5', '7♯5'], ['7b5', '7♭5'], ['m7b5', 'm7♭5'], ['min7b5', 'm7♭5'], ['ø7', 'm7♭5'], ['ø', 'm7♭5'],
    ['dim7', '°7'], ['o7', '°7'], ['dim', '°'], ['aug', '+'], ['madd9', 'm(add9)'], ['m(add9)', 'm(add9)'], ['minadd9', 'm(add9)'], ['mmaj7', 'm(maj7)'], ['m(maj7)', 'm(maj7)'], ['minmaj7', 'm(maj7)'],
    ['maj7#5', 'maj7♯5'], ['M7', 'maj7'], ['Δ7', 'maj7'], ['Δ', 'maj7'], ['ma7', 'maj7'], ['M9', 'maj9'], ['ma9', 'maj9'], ['min11', 'm11'], ['min9', 'm9'], ['min7', 'm7'], ['min', 'm'], ['-7', 'm7'], ['-', 'm'],
    ['69', '6/9'], ['6/9', '6/9'], ['sus', 'sus4'], ['4ths', ' 4ths'], ['q4', ' 4ths'], ['quartal', ' 4ths'], ['(b5)', '(♭5)'], ['b5', '(♭5)'], ['add2', 'add9'], ['madd2', 'm(add9)'], ['no3', '5']];
  var QMAP = (function () {
    var m = {}; B.QS.forEach(function (q) { m[q[1]] = q[3]; }); Object.keys(EXTRA).forEach(function (k) { m[EXTRA[k]] = k.split(',').map(Number); }); m['m6'] = [0, 3, 7, 9]; m['6'] = [0, 4, 7, 9];
    return m;
  })();
  function quality(sfx) {
    var s = sfx.replace(/♯/g, '#').replace(/♭/g, 'b').trim();
    if (QMAP[s] || s === '') return QMAP[s];
    for (var i = 0; i < ALIAS.length; i++) if (ALIAS[i][0] === s) return QMAP[ALIAS[i][1]];
    var t = s.replace(/#/g, '♯').replace(/b(?=\d)/g, '♭');
    return QMAP[t] || null;
  }
  function notePc(s) { var m = /^([A-Ga-g])([#♯b♭]*)$/.exec(s); if (!m) return null; var pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase()]; for (var i = 0; i < m[2].length; i++) pc += /[#♯]/.test(m[2][i]) ? 1 : -1; return mod(pc); }
  /* "Bm9 E9 | Gmaj7 F#7:2 G/B" → slots; ":n" sets beats; "/X" a bass note; bars and commas are ignored */
  function parse(text, H, beats) {
    var toks = String(text || '').replace(/[|,;]/g, ' ').split(/\s+/).filter(Boolean), out = [], bad = [];
    toks.forEach(function (tok) {
      var bt = beats, m = /^(.*?):(\d+)$/.exec(tok); if (m) { tok = m[1]; bt = Math.max(1, Math.min(16, +m[2])); }
      var r = /^([A-Ga-g][#♯b♭]?)(.*)$/.exec(tok); if (!r) { bad.push(tok); return; }
      var root = notePc(r[1]), rest = r[2], bass = null, sl = rest.lastIndexOf('/');
      if (sl >= 0) { var bn = notePc(rest.slice(sl + 1)); if (bn != null) { bass = bn; rest = rest.slice(0, sl); } }
      var iv = quality(rest);
      if (root == null || !iv) { bad.push(tok); return; }
      var o = { rel: mod(root - H.root.pc), iv: iv.slice(), beats: bt, lt: ltOf(r[1], H) };
      if (bass != null && bass !== root) { o.bass = mod(bass - H.root.pc); o.blt = ltOf(rest === r[2] ? '' : r[2].slice(r[2].lastIndexOf('/') + 1), H); if (o.blt == null) delete o.blt; }
      out.push(o);
    });
    return { slots: out, bad: bad };
  }
  function text(list, H, beats) { return list.map(function (sl) { return name(sl, H).replace(/ 4ths$/, 'q4') + (sl.beats !== beats ? ':' + sl.beats : ''); }).join(' '); }

  /* ---------------- the scale over each chord ---------------- */
  var FAMR = { maj: 0, hm: 1, mm: 2, hx: 3, ex: 6 };
  function chordPcs(sl, H) { var pc = mod(H.root.pc + sl.rel), c = sl.iv.map(function (x) { return mod(pc + x); }); if (sl.bass != null && c.indexOf(mod(H.root.pc + sl.bass)) < 0) c.push(mod(H.root.pc + sl.bass)); return c; }
  /* what a scale does to the key: notes moved (with the fret distance), added and dropped */
  /* how a scale differs from the key: each missing key note paired with a new note where one is close, choosing the
     most pairs, then the smallest moves, then the same letter (F Aeolian to E Lydian reads F → E, G → F♯, C → B:
     three notes down a fret); unpaired notes are listed as added or gone */
  function changes(pcs, names, H) {
    var keyN = H.tokens.map(function (d) { return G.spell(H.root, d); });
    var gone = [], extra = [], out = [];
    H.pcs.forEach(function (p, i) { if (pcs.indexOf(p) < 0) gone.push({ p: p, n: keyN[i] }); });
    pcs.forEach(function (p, i) { if (H.pcs.indexOf(p) < 0) extra.push({ p: p, n: names[i] }); });
    var dist = function (a, b) { return Math.min(mod(a.p - b.p), mod(b.p - a.p)); };
    var win = null, used = [], pick = [];
    (function rec(i, pairs, tot, same) {
      if (i === gone.length) {
        var sc = pairs * 1000 - tot * 10 + same;
        if (!win || sc > win.sc) win = { sc: sc, pick: pick.slice() };
        return;
      }
      pick[i] = -1; rec(i + 1, pairs, tot, same);
      extra.forEach(function (e, k) {
        if (used[k]) return;
        var d = dist(gone[i], e); if (d > 2) return;
        used[k] = 1; pick[i] = k;
        rec(i + 1, pairs + 1, tot + d, same + (e.n[0] === gone[i].n[0] ? 1 : 0));
        used[k] = 0;
      });
      pick[i] = -1;
    })(0, 0, 0, 0);
    var taken = {};
    gone.forEach(function (g, i) {
      var k = win.pick[i]; if (k < 0) return;
      var e = extra[k], d = dist(g, e); taken[k] = 1;
      out.push({ from: g.n, to: e.n, frets: d, up: mod(e.p - g.p) === d });
    });
    extra.forEach(function (e, k) { if (!taken[k]) out.push({ add: e.n }); });
    gone.forEach(function (g, i) { if (win.pick[i] < 0) out.push({ drop: g.n }); });
    return out;
  }
  var IVTOK = { 1: 'b2', 2: '2', 3: 'b3', 4: '3', 5: '4', 6: 'b5', 7: '5', 8: '#5', 9: '6', 10: 'b7', 11: '7', 13: 'b2', 14: '2', 15: '#2', 17: '4', 18: '#4', 20: 'b6', 21: '6' };
  /* the chord's notes outside the key, spelled from the chord's root (A♯ in F♯7, not B♭) */
  function clashNames(sl, H) {
    var r = rootObj(sl.rel, H, sl.lt), out = [];
    sl.iv.forEach(function (x) { var p = mod(r.pc + x); if (H.pcs.indexOf(p) >= 0) return; var t = x === 0 ? '1' : IVTOK[x]; var n = t && G.SEMI[t] != null ? G.spell(r, t) : T.triName(p, 'maj', H.preferFlat).root; if (out.indexOf(n) < 0) out.push(n); });
    if (sl.bass != null) { var bp = mod(H.root.pc + sl.bass); if (H.pcs.indexOf(bp) < 0) { var bn = spellRel(sl.bass, H, sl.blt); if (out.indexOf(bn) < 0) out.push(bn); } }
    return out;
  }
  function changeText(c) { return c.add ? '+ ' + c.add : c.drop ? 'no ' + c.drop : c.from + ' → ' + c.to + (c.frets === 1 ? '' : ' (' + c.frets + ' frets)'); }
  function info(m, rel, H, manual, lt) {
    var r = rootObj(rel, H, lt), names = m.deg.map(function (d) { return G.spell(r, d); }), pcs = pcsOn(m, r.pc);
    return { m: m, r: r, names: names, pcs: pcs, changes: changes(pcs, names, H), parent: G.parentName(m, r), manual: !!manual };
  }
  /* the scale on root `rel` that holds `need` and best fits; home: prefer scales whose own chord on that root is `q` */
  function best(rel, need, H, q, axis) {
    var pc = mod(H.root.pc + rel), win = null;
    G.MODES.forEach(function (m) {
      if (m.down) return;
      var pcs = pcsOn(m, pc);
      if (!need.every(function (p) { return pcs.indexOf(p) >= 0; })) return;
      var out = pcs.filter(function (p) { return H.pcs.indexOf(p) < 0; }).length + H.pcs.filter(function (p) { return pcs.indexOf(p) < 0; }).length;
      var mis = q && ['pow', 'sus', 'sus4', 'q4'].indexOf(q) < 0 && G.chordsOf(m, G.ROOTS[pc])[0].q3 !== q ? 1 : 0;
      var sc = (axis && m.fam !== 'maj' ? 1000 : 0) + out * 10 + mis * 5 + FAMR[m.fam] + (pcs.length !== 7 ? 4 : 0) + (m.id === H.mode.id ? -1 : 0);
      if (!win || sc < win.sc) win = { m: m, sc: sc };
    });
    return win ? win.m : null;
  }
  /* the scales a chord could take in a listening mode, best first (for the per-chord menu) */
  function options(sl, listen, H) {
    var rel = listen === 'axis' ? 0 : sl.rel, need = chordPcs(sl, H), pc = mod(H.root.pc + rel), out = [];
    G.MODES.forEach(function (m) {
      if (m.down) return;
      var pcs = pcsOn(m, pc); if (!need.every(function (p) { return pcs.indexOf(p) >= 0; })) return;
      out.push({ m: m, n: pcs.filter(function (p) { return H.pcs.indexOf(p) < 0; }).length });
    });
    return out.sort(function (a, b) { return a.n - b.n || FAMR[a.m.fam] - FAMR[b.m.fam]; }).map(function (o) { return o.m; });
  }
  /* the scale heard over a chord: { m, r, names, pcs, changes, parent, manual } plus, in one-mode listening,
     clash: the chord's notes outside the key; tell: the key's tell notes the chord carries */
  function scaleFor(sl, listen, H) {
    listen = listen || S.listen;
    var need = chordPcs(sl, H);
    if (listen === 'one') {
      var o = info(H.mode, 0, H);
      o.clash = clashNames(sl, H);
      o.tell = H.mode.tell.map(function (d) { return mod(H.root.pc + G.SEMI[d]); }).filter(function (p) { return need.indexOf(p) >= 0; })
        .map(function (p) { var i = H.pcs.indexOf(p); return G.spell(H.root, H.tokens[i]); });
      return o;
    }
    var rel = listen === 'axis' ? 0 : sl.rel, lt = listen === 'axis' ? 0 : sl.lt;
    if (sl.scale && G.MODE[sl.scale]) return info(G.MODE[sl.scale], rel, H, true, lt);
    var m = best(rel, need, H, listen === 'axis' ? null : triQ(sl.iv), listen === 'axis');
    return m ? info(m, rel, H, false, lt) : null;
  }

  /* ---------------- presets ---------------- */
  function fromEngine(c, sev, H) {
    var iv = [0, mod(c.pcs[1] - c.pcs[0]), mod(c.pcs[2] - c.pcs[0])];
    if (sev) { var x = G.Q7IV[c.q7]; if (x == null) return null; iv.push(x); }
    var o = { rel: mod(c.rootPc - H.root.pc), iv: iv, beats: S.beats }, lt = ltOf(c.tri || c.name || '', H); if (lt != null) o.lt = lt;
    return o;
  }
  function presets(H) {
    var m = H.mode;
    var up = G.chordsOf(m, H.root).filter(function (c) { return G.S3[c.q3] !== undefined; }), dg = function (k) { return up.find(function (c) { return G.dn(c.d) === k; }); };
    var minor = m.deg.indexOf('b3') >= 0 && m.deg.indexOf('3') < 0, sig = up.find(function (c) { return c.sig && G.dn(c.d) !== 1; });
    var out = [];
    var add = function (id, label, cs, listen) { if (!cs.length || !cs.every(Boolean)) return; var sl = cs.map(function (c) { return c.rel != null ? c : fromEngine(c, false, H); }); out.push({ id: id, label: label, slots: sl, listen: listen }); };
    if (sig) add('vamp', 'its vamp', [dg(1), sig, dg(1), sig]);
    add('loop', minor ? 'i – ♭VI – ♭VII – i' : 'I – V – vi – IV', minor ? [dg(1), dg(6), dg(7), dg(1)] : [dg(1), dg(5), dg(6), dg(4)]);
    add('cadence', 'i – iv – v – i', [dg(1), dg(4), dg(5), dg(1)]);
    add('all', 'every chord', up.slice());
    /* pitch axis: five modes on the root, brightest to darkest, each with its signature triad over the root */
    var ax = [['lydian', 2], ['mixolydian', 10], ['dorian', 5], ['aeolian', 8], ['phrygian', 1]].map(function (x) { return { rel: x[1], iv: [0, 4, 7], beats: S.beats, bass: 0, scale: x[0] }; });
    out.push({ id: 'axis', label: 'pitch axis: Lydian to Phrygian over ' + H.root.n, slots: ax, listen: 'axis' });
    var seen = {};
    out.forEach(function (p) { p.label = p.label.replace('i – iv – v – i', minor ? 'i – iv – v – i' : 'I – IV – V – I'); });
    return out.filter(function (p) { var k = p.slots.map(function (x) { return x.rel + ':' + x.iv + ':' + x.bass; }).join('|'); if (seen[k]) return false; seen[k] = 1; return true; });
  }

  /* ---------------- sound ---------------- */
  var LO = 55, HI = 79;
  function pool(kind, sl, sc, H) {
    var pc = mod(H.root.pc + sl.rel), chord = sl.iv.map(function (x) { return mod(pc + x); });
    if (kind === 'arp' || kind === 'triad') return chord;
    if (!sc) return H.pcs;
    if (kind === 'pent') { var sk = G.pentSkeleton(sc.m); return sc.pcs.filter(function (p, i) { return sk.role[i] !== 'add'; }); }
    /* classical melodic minor: the line comes down through its natural-minor notes */
    if (sc.m.down) { var a = sc.pcs.slice(); a.down = sc.m.down.map(function (t) { return mod(sc.r.pc + G.SEMI[t]); }); return a; }
    return sc.pcs;
  }
  /* a stepwise line through the pool: it starts each chord on the chord tone nearest the last note and keeps its
     direction, turning at the ends of the range; a pool with .down (classical melodic minor) descends through those */
  function line(pcs, chord, n, st) {
    var up = [], dn = [], dp = pcs.down || pcs, m;
    for (m = LO; m <= HI; m++) { if (pcs.indexOf(mod(m)) >= 0) up.push(m); if (dp.indexOf(mod(m)) >= 0) dn.push(m); }
    if (!up.length) return [];
    var next = function (x, dir) {
      var j;
      if (dir > 0) { for (j = 0; j < up.length; j++) if (up[j] > x) return up[j]; }
      else { for (j = dn.length - 1; j >= 0; j--) if (dn[j] < x) return dn[j]; }
      return null;
    };
    var set = st.dir > 0 ? up : dn, cur = set[0], bd = 1e9;
    set.forEach(function (x) { if (chord.indexOf(mod(x)) < 0) return; var d = Math.abs(x - st.prev); if (d < bd) { bd = d; cur = x; } });
    var out = [];
    for (var k = 0; k < n; k++) {
      out.push(cur);
      var nx = next(cur, st.dir);
      if (nx == null) { st.dir = -st.dir; nx = next(cur, st.dir); }
      if (nx != null) cur = nx;
    }
    st.prev = out[out.length - 1];
    return out;
  }
  /* close-position triads, each the inversion nearest the last one, broken 1-2-3-2 */
  function triads(chord, n, st) {
    var tones = chord.slice(0, 3), cands = [];
    for (var b = LO; b <= HI; b++) {
      if (tones.indexOf(mod(b)) < 0) continue;
      var v = [b], x = b;
      while (v.length < tones.length) { x++; if (tones.indexOf(mod(x)) >= 0 && !v.some(function (y) { return mod(y) === mod(x); })) v.push(x); }
      if (v[v.length - 1] <= HI) cands.push(v);
    }
    if (!cands.length) return [];
    var dist = function (a, b) { return a.reduce(function (s, x, i) { return s + Math.abs(x - (b[i] != null ? b[i] : b[b.length - 1])); }, 0); };
    var v0 = st.v ? cands.reduce(function (a, c) { return dist(c, st.v) < dist(a, st.v) ? c : a; }, cands[0]) : cands[Math.floor(cands.length / 2)];
    st.v = v0;
    var pat = v0.length === 3 ? [v0[0], v0[1], v0[2], v0[1]] : [v0[0], v0[1]], out = [];
    for (var k = 0; k < n; k++) out.push(pat[k % pat.length]);
    st.prev = out[out.length - 1];
    return out;
  }
  var fifth = function (iv) { return iv.find(function (x) { return x >= 6 && x <= 8; }); };
  /* the strummed voicing: bass on the low E-string range, then the chord from the next octave; a slash bass replaces the low root */
  function voicing(pc, iv, bass) {
    var r = 40 + mod(pc - 4), f = fifth(iv), v;
    if (bass == null || bass === pc) { v = [r]; if (f != null) v.push(r + f); v.push(r + 12); }
    else v = [40 + mod(bass - 4), r + 12];
    iv.slice(1).forEach(function (x) { v.push(r + 12 + x); });
    return Array.from(new Set(v)).sort(function (a, b) { return a - b; });
  }
  function lowest(pc, tun) { var t = tun.strings[0]; return t + mod(pc - t); }
  function slotSound(sl, t, st, I, o) {
    var H = o.H, pc = mod(H.root.pc + sl.rel), b = 60 / o.bpm, d = sl.beats * b, e = b / 2, k;
    var bass = o.listen === 'axis' ? H.root.pc : sl.bass == null ? null : mod(H.root.pc + sl.bass);
    if (o.style === 'pad') B.pad(pc, sl.iv, t, d, 1, I, bass);
    else if (o.style === 'strum') { var v = voicing(pc, sl.iv, bass); for (k = 0; k < sl.beats; k++) B.strum(k % 2 ? v.slice(0, 4) : v, t + k * b, b * 0.95, k === 0 ? 0.2 : 0.13, 0.016, I); }
    else if (o.style === 'tremolo') B.tremolo(pc, sl.iv, t, d, 4 / b, I, bass);
    else if (o.style === 'power') {
      var r = lowest(pc, o.tun), f = fifth(sl.iv), pw = f != null ? [r, r + f, r + 12] : [r, r + 12];
      for (k = 0; k < sl.beats * 2; k++) B.chug(pw, t + k * e, e * 0.8, k % 2 ? 0.2 : 0.3, I);
      if (bass != null && bass !== pc) B.pluck(40 + mod(bass - 4), t, d * 0.95, 0.3, I);
    } else { var w = voicing(pc, sl.iv, bass), sq = w.concat(w.slice(1, -1).reverse()); for (k = 0; k < sl.beats * 2; k++) B.pluck(sq[k % sq.length], t + k * e, e * 2.2, 0.2, I); }
    if (o.chordOnly || o.line === 'none') return;
    var chord = sl.iv.map(function (x) { return mod(pc + x); }), n = sl.beats * 2;
    var ms = o.line === 'triad' ? triads(chord, n, st) : line(pool(o.line, sl, scaleFor(sl, o.listen, H), H), chord, n, st);
    ms.forEach(function (m, j) { B.pluck(m, t + j * e, e * 1.6, 0.27, I); });
  }

  /* ---------------- transport ---------------- */
  var subs = [], cur = -1, active = false;
  function emit(ev, x) { subs.forEach(function (f) { try { f(ev, x); } catch (e) {} }); }
  B.on(function (label) { if (label === null && active) { active = false; cur = -1; emit('stop'); } });
  function opts(o) {
    var k = key();
    return { H: k.H, tun: k.tun, style: o.style || S.style, line: o.line != null ? o.line : S.line, listen: o.listen || S.listen, bpm: o.bpm || S.bpm, chordOnly: !!o.chordOnly };
  }
  /* play the loop (or o.slots instead of the saved one) with the line on top; o.once plays one pass, o.passes a number */
  function play(o) {
    o = o || {};
    B.stop();
    var I = B.io(), list = o.slots || S.slots || [];
    if (!I || !list.length) return false;
    var p = opts(o), st = { prev: 67, dir: 1, v: null }, passes = o.passes || (o.once || !S.loop ? 1 : Infinity);
    active = true; B.playing(o.label || 'Your loop');
    (function pass(t0, k) {
      var t = t0;
      list.forEach(function (s, i) { slotSound(s, t, st, I, p); B.later(function () { cur = i; emit('slot', i); }, (t - I.ctx.currentTime) * 1000); t += s.beats * 60 / p.bpm; });
      if (k + 1 < passes) B.later(function () { pass(t, k + 1); }, (t - 0.35 - I.ctx.currentTime) * 1000);
      else B.later(function () { if (active) B.stop(); }, (t + 0.6 - I.ctx.currentTime) * 1000);
    })(I.ctx.currentTime + 0.12, 0);
    emit('play');
    return true;
  }
  /* the loop's chords only, from t0 for d seconds, under another tab's exercise ("Play over: My loop") */
  function under(t0, d, I) {
    var list = S.slots || []; if (!list.length) return;
    var p = opts({ chordOnly: true }), st = { prev: 67, dir: 1, v: null }, t = t0, end = t0 + d, guard = 0;
    while (t < end - 0.05 && guard++ < 400) {
      for (var i = 0; i < list.length && t < end - 0.05; i++) { slotSound(list[i], t, st, I, p); t += list[i].beats * 60 / p.bpm; }
      if (!S.loop) break;
    }
  }
  function summary(max) {
    var list = S.slots || []; if (!list.length) return '';
    var H = key().H, n = max || 6, names = list.slice(0, n).map(function (s) { return name(s, H); });
    return names.join(' – ') + (list.length > n ? ' …' : '');
  }

  /* ---------------- editing, with undo ---------------- */
  var hist = [];
  function slots() {
    if (!S.slots) { var p = presets(key().H); S.slots = (p[0] ? p[0].slots : []).map(function (x) { return Object.assign({}, x); }); save(); }
    return S.slots;
  }
  function commit(list) {
    hist.push(JSON.stringify(S.slots || [])); if (hist.length > 60) hist.shift();
    S.slots = clean(list); save(); emit('slots');
  }
  function undo() { if (!hist.length) return false; S.slots = clean(JSON.parse(hist.pop())); save(); emit('slots'); return true; }
  function set(patch) { Object.keys(patch).forEach(function (k) { S[k] = patch[k]; }); save(); emit('settings'); }

  return {
    STYLES: STYLES, LINES: LINES, LISTEN: LISTEN, state: function () { return S; }, key: key,
    slots: slots, commit: commit, undo: undo, canUndo: function () { return hist.length > 0; }, set: set,
    parse: parse, text: text, name: name, numeral: numeral, triQ: triQ, fromEngine: fromEngine, presets: presets,
    scaleFor: scaleFor, options: options, changeText: changeText, chordPcs: chordPcs, spellRel: spellRel, rootObj: rootObj, ltOf: ltOf, clean: clean,
    pool: pool, line: line,
    play: play, stop: function () { B.stop(); }, under: under, summary: summary, playing: function () { return active; }, current: function () { return cur; },
    on: function (f) { subs.push(f); }, voicing: voicing
  };
})();
