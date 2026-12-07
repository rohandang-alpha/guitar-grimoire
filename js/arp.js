/* Grimoire Volume II, part 2 · sweep-arpeggio engine. Builds playable sweep shapes on any group of adjacent strings, any tuning. Extends GR as GR.A. */
(function (G) {
  'use strict';
  var mod = G.mod;
  var AQ = {
    maj:  { iv: [0, 4, 7],      lab: ['R', '3', '5'],             steps: [0, 2, 4],    sym: '',     name: 'Major' },
    min:  { iv: [0, 3, 7],      lab: ['R', '♭3', '5'],            steps: [0, 2, 4],    sym: 'm',    name: 'Minor' },
    dim:  { iv: [0, 3, 6],      lab: ['R', '♭3', '♭5'],           steps: [0, 2, 4],    sym: '°',    name: 'Diminished' },
    aug:  { iv: [0, 4, 8],      lab: ['R', '3', '♯5'],            steps: [0, 2, 4],    sym: '+',    name: 'Augmented' },
    maj7: { iv: [0, 4, 7, 11],  lab: ['R', '3', '5', '7'],        steps: [0, 2, 4, 6], sym: 'maj7', name: 'Major 7' },
    dom7: { iv: [0, 4, 7, 10],  lab: ['R', '3', '5', '♭7'],       steps: [0, 2, 4, 6], sym: '7',    name: 'Dominant 7' },
    min7: { iv: [0, 3, 7, 10],  lab: ['R', '♭3', '5', '♭7'],      steps: [0, 2, 4, 6], sym: 'm7',   name: 'Minor 7' },
    m7b5: { iv: [0, 3, 6, 10],  lab: ['R', '♭3', '♭5', '♭7'],     steps: [0, 2, 4, 6], sym: 'm7♭5', name: 'Half-diminished' },
    dim7: { iv: [0, 3, 6, 9],   lab: ['R', '♭3', '♭5', '♭♭7'],    steps: [0, 2, 4, 6], sym: '°7',   name: 'Diminished 7' }
  };
  var QORD = ['maj', 'min', 'dim', 'aug', 'maj7', 'dom7', 'min7', 'm7b5', 'dim7'];
  var FMAX = 24;

  /* note spelling: pick the root name (sharp or flat) that gives the cleanest chord */
  var SH = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  var FL = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var LPC = [0, 2, 4, 5, 7, 9, 11], LET = 'CDEFGAB';
  function acc(a) { return a > 0 ? Array(a + 1).join('♯') : a < 0 ? Array(-a + 1).join('♭') : ''; }
  function spellFrom(rn, q) {
    var l0 = LET.indexOf(rn[0]), a0 = 0;
    for (var i = 1; i < rn.length; i++) a0 += rn[i] === '♯' ? 1 : rn[i] === '♭' ? -1 : 0;
    var rpc = mod(LPC[l0] + a0, 12);
    return AQ[q].iv.map(function (x, k) { var l = (l0 + AQ[q].steps[k]) % 7, pc = mod(rpc + x, 12), a = pc - LPC[l]; if (a > 6) a -= 12; if (a < -6) a += 12; return LET[l] + acc(a); });
  }
  function chordName(pc, q, preferName) {
    var cands = [SH[pc], FL[pc]].filter(function (x, i, a) { return a.indexOf(x) === i; }), best = null;
    if (preferName && cands.indexOf(preferName) >= 0) cands = [preferName].concat(cands.filter(function (x) { return x !== preferName; }));
    cands.forEach(function (rn, k) {
      var notes = spellFrom(rn, q), s = notes.join(' ');
      var score = (/♯♯|♭♭/.test(s) ? 10 : 0) + s.replace(/[A-G ]/g, '').length + k * 0.5;
      if (!best || score < best.score) best = { root: rn, notes: notes, score: score };
    });
    return { name: best.root + AQ[q].sym, root: best.root, notes: best.notes };
  }

  /* every sweepable shape on one string group:
     notes climb through consecutive chord tones; each string holds one note, or two (hammer-on / pull-off);
     the hand stays in a five-fret box, and the top string may reach one fret further (stretch or tap) */
  function enumerate(rootPc, q, S) {
    var pcs = AQ[q].iv.map(function (x) { return mod(rootPc + x, 12); }), n = S.length, out = [];
    function isTone(p) { return pcs.indexOf(mod(p, 12)) >= 0; }
    function next(p) { for (var x = p + 1; x <= p + 12; x++) if (isTone(x)) return x; return null; }
    function rec(s, notes, cnt, lo, hi) {
      if (s === n - 1) {
        out.push(notes.slice());
        if (cnt === 1) {
          var p = next(notes[notes.length - 1].p), f = p - S[s], last = notes[notes.length - 1].f;
          if (f <= FMAX && f - last <= 5 && f - lo <= 5 && (f <= hi || f - lo <= 5)) { notes.push({ s: s, f: f, p: p, ext: f > hi }); out.push(notes.slice()); notes.pop(); }
        }
        return;
      }
      var nx = next(notes[notes.length - 1].p);
      if (cnt === 1) {   // a second note on this string
        var f2 = nx - S[s], l2 = Math.min(lo, f2), h2 = Math.max(hi, f2);
        if (f2 <= FMAX && h2 - l2 <= 4) { notes.push({ s: s, f: f2, p: nx }); rec(s, notes, 2, l2, h2); notes.pop(); }
      }
      var f = nx - S[s + 1], l = Math.min(lo, f), h = Math.max(hi, f);
      if (f >= 0 && f <= FMAX && h - l <= 4) { notes.push({ s: s + 1, f: f, p: nx }); rec(s + 1, notes, 1, l, h); notes.pop(); }
    }
    for (var f0 = 0; f0 <= FMAX; f0++) if (isTone(S[0] + f0)) rec(0, [{ s: 0, f: f0, p: S[0] + f0 }], 1, f0, f0);
    return out.map(function (notes) { return describe(notes, pcs, rootPc, q, n); });
  }
  function describe(notes, pcs, rootPc, q, n) {
    var per = []; for (var i = 0; i < n; i++) per.push(0);
    notes.forEach(function (x) { per[x.s]++; });
    var body = notes.filter(function (x) { return !x.ext; }), fr = body.map(function (x) { return x.f; });
    var lo = Math.min.apply(null, fr), hi = Math.max.apply(null, fr), rolls = 0;
    for (var k = 1; k < notes.length; k++) if (notes[k].s !== notes[k - 1].s && notes[k].f === notes[k - 1].f) rolls++;
    var inner2 = 0; for (var s = 1; s < n - 1; s++) if (per[s] === 2) inner2++;
    var role = function (p) { return AQ[q].iv.indexOf(mod(p - rootPc, 12)); };
    return {
      notes: notes.map(function (x) { return { s: x.s, f: x.f, p: x.p, ext: !!x.ext, r: role(x.p) }; }),
      lo: lo, hi: hi, max: Math.max(hi, notes[notes.length - 1].f), span: hi - lo, per: per,
      bottom2: per[0] === 2, top2: per[n - 1] === 2, inner2: inner2, rolls: rolls,
      ext: notes[notes.length - 1].ext ? notes[notes.length - 1].f - lo : 0,
      start: role(notes[0].p)
    };
  }
  /* how a teacher would rank them: a four-fret box, a two-note turnaround on the top string (and on the
     bottom one for four strings or more), few rolls, no two-note strings in the middle unless the chord needs it */
  function score(x, n, seventh) {
    var sc = 2 * Math.max(0, x.span - 3);
    sc += (seventh ? 1.2 : 2.6) * x.inner2;
    if (x.top2) sc -= 1.2;
    if (x.bottom2) sc += n >= 4 ? -0.6 : 0.5;
    if (x.ext) sc += x.ext >= 5 ? 0.8 : x.ext === 4 ? 0.3 : 0;
    sc += 0.35 * x.rolls;
    if (n === 2 && !x.top2) sc += 1;
    return sc;
  }
  function key(x) { return x.notes.map(function (y) { return y.s + ':' + mod(y.f, 12); }).join(' '); }
  function shared(a, b) {
    var A = {}; a.notes.forEach(function (y) { A[y.s + ':' + mod(y.f, 12)] = 1; });
    return b.notes.filter(function (y) { return A[y.s + ':' + mod(y.f, 12)]; }).length;
  }
  /* the shapes worth learning: best first, dropping near-duplicates, then laid out up the neck */
  var CACHE = {};
  function pick(rootPc, q, S, opt) {
    opt = opt || {};
    var ck = rootPc + q + S.join('.') + JSON.stringify(opt);
    if (CACHE[ck]) return CACHE[ck];
    var n = S.length, seventh = AQ[q].iv.length === 4, all = enumerate(rootPc, q, S), seen = {}, uniq = [];
    all.forEach(function (x) { x.score = score(x, n, seventh); var k = key(x); if (!seen[k] || x.score < seen[k].score) seen[k] = x; });
    Object.keys(seen).forEach(function (k) { uniq.push(seen[k]); });
    uniq.sort(function (a, b) { return a.score - b.score || a.lo - b.lo; });
    var chosen = [], limit = opt.max || 6, slack = opt.slack == null ? 4 : opt.slack;
    for (var i = 0; i < uniq.length && chosen.length < limit; i++) {
      var x = uniq[i];
      if (chosen.length && x.score > chosen[0].score + slack) break;
      var clash = chosen.some(function (c) { return shared(c, x) * 2 >= Math.min(c.notes.length, x.notes.length); });
      if (!clash) chosen.push(x);
    }
    // place each shape in the lowest octave that avoids open strings, then order up the neck
    var placed = chosen.map(function (x) {
      var sh = x.lo >= 1 ? -12 * Math.floor((x.lo - 1) / 12) : 12;
      if (x.max + sh > FMAX) sh -= 12;
      return shift(x, sh);
    }).filter(function (x) { return x.lo >= 0 && x.max <= FMAX; });
    placed.sort(function (a, b) { return a.lo - b.lo || a.hi - b.hi; });
    CACHE[ck] = placed;
    return placed;
  }
  function shift(x, d) {
    var y = {}; for (var k in x) y[k] = x[k];
    y.notes = x.notes.map(function (n) { return { s: n.s, f: n.f + d, p: n.p + d, ext: n.ext, r: n.r }; });
    y.lo = x.lo + d; y.hi = x.hi + d; y.max = x.max + d;
    return y;
  }
  /* every copy of a shape that fits on the neck */
  function copies(x) {
    var out = [];
    for (var d = -24; d <= 24; d += 12) if (x.lo + d >= 0 && x.max + d <= FMAX) out.push(shift(x, d));
    return out;
  }
  /* fingering: one finger per fret from the lowest fret, the pinky takes a five-fret reach */
  /* fretting-hand fingers 1-4 by fret inside the shape; an open string is 0 and takes no finger */
  function fingers(x) {
    var body = x.notes.filter(function (n) { return !n.ext && n.f > 0; }).map(function (n) { return n.f; });
    if (!body.length) return x.notes.map(function (n) { return n.f === 0 ? 0 : 'T'; });
    var frets = body.filter(function (f, i, a) { return a.indexOf(f) === i; }).sort(function (a, b) { return a - b; });
    var lo = frets[0], span = frets[frets.length - 1] - lo, map = {};
    frets.forEach(function (f) { var r = f - lo; map[f] = span <= 3 ? r + 1 : Math.min(4, Math.floor(1 + r * 3 / span + 0.5)); });
    return x.notes.map(function (n) { return n.f === 0 ? 0 : n.ext ? (n.f - lo >= 6 ? 'T' : 4) : map[n.f]; });
  }
  /* the up-and-back cycle with pick strokes and legato marks */
  function cycle(x) {
    var up = x.notes.map(function (n, i) { return { n: n, i: i, mark: i > 0 && x.notes[i - 1].s === n.s ? 'h' : '⊓' }; });
    var down = [];
    for (var i = x.notes.length - 2; i >= 0; i--) {
      var n = x.notes[i], prev = x.notes[i + 1];
      down.push({ n: n, i: i, mark: prev.s === n.s ? 'p' : 'V' });
    }
    return up.concat(down);
  }
  G.A = { AQ: AQ, QORD: QORD, FMAX: FMAX, chordName: chordName, enumerate: enumerate, pick: pick, copies: copies, shift: shift, fingers: fingers, cycle: cycle };
})(typeof GR !== 'undefined' ? GR : require('./engine.js'));
if (typeof module !== 'undefined') module.exports = (typeof GR !== 'undefined' ? GR : require('./engine.js'));
