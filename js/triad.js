/* Grimoire Volume II · triad engine: shapes on string sets, analysis against a home key/mode. Extends GR. */
(function (G) {
  'use strict';
  var mod = G.mod;
  var TQ = {
    maj: { iv: [0, 4, 7], lab: ['R', '3', '5'], sym: '', name: 'major', steps: [0, 2, 4] },
    min: { iv: [0, 3, 7], lab: ['R', '♭3', '5'], sym: 'm', name: 'minor', steps: [0, 2, 4] },
    dim: { iv: [0, 3, 6], lab: ['R', '♭3', '♭5'], sym: '°', name: 'diminished', steps: [0, 2, 4] },
    aug: { iv: [0, 4, 8], lab: ['R', '3', '♯5'], sym: '+', name: 'augmented', steps: [0, 2, 4] },
    sus: { iv: [0, 2, 7], lab: ['R', '2', '5'], sym: 'sus2', name: 'sus2', steps: [0, 1, 4] },
    'maj♭5': { iv: [0, 4, 6], lab: ['R', '3', '♭5'], sym: '(♭5)', name: 'major ♭5', steps: [0, 2, 4] },
    'sus2♭5': { iv: [0, 2, 6], lab: ['R', '2', '♭5'], sym: 'sus2(♭5)', name: 'sus2 ♭5', steps: [0, 1, 4] }
  };
  var QORD = ['maj', 'min', 'dim', 'aug', 'sus'];
  var RN = ['I', '♭II', 'II', '♭III', 'III', 'IV', '♭V', 'V', '♭VI', 'VI', '♭VII', 'VII'];
  var REL = ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
  var DT = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', 'b6', '6', 'b7', '7'];
  var SH = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  var FL = ['C', 'D♭', 'D', 'E♭', 'E', 'F', 'G♭', 'G', 'A♭', 'A', 'B♭', 'B'];
  var LPC = [0, 2, 4, 5, 7, 9, 11], LET = 'CDEFGAB';
  function acc(a) { return a > 0 ? Array(a + 1).join('♯') : a < 0 ? Array(-a + 1).join('♭') : ''; }
  function la(n) { var l = LET.indexOf(n[0]), a = 0; for (var i = 1; i < n.length; i++) a += n[i] === '♯' ? 1 : n[i] === '♭' ? -1 : 0; return { l: l, a: a }; }
  function spellFrom(rootName, iv, steps) {
    var r = la(rootName), rpc = mod(LPC[r.l] + r.a, 12);
    return iv.map(function (x, k) { var l = (r.l + steps[k]) % 7, pc = mod(rpc + x, 12), a = pc - LPC[l]; if (a > 6) a -= 12; if (a < -6) a += 12; return LET[l] + acc(a); });
  }
  function triPcs(pc, q) { return TQ[q].iv.map(function (x) { return mod(pc + x, 12); }); }
  function triName(pc, q, preferFlat) {
    var c = [SH[pc], FL[pc]].filter(function (x, i, a) { return a.indexOf(x) === i; }), best = null;
    c.forEach(function (rn) {
      var notes = spellFrom(rn, TQ[q].iv, TQ[q].steps), s = notes.join(' ');
      var score = (/♯♯|♭♭/.test(s) ? 10 : 0) + s.replace(/[A-G ]/g, '').length + ((preferFlat ? /♯/ : /♭/).test(rn) ? 2 : 0);
      if (!best || score < best.score) best = { root: rn, notes: notes, score: score };
    });
    return { name: best.root + TQ[q].sym, root: best.root, notes: best.notes };
  }
  function numeral(d, q) {
    var m = /^(♭?)(.*)$/.exec(RN[d]);
    return m[1] + ((q === 'min' || q === 'dim') ? m[2].toLowerCase() : m[2]) + (q === 'dim' ? '°' : q === 'aug' ? '+' : q === 'sus' ? 'sus2' : q === 'maj♭5' ? '(♭5)' : q === 'sus2♭5' ? 'sus2(♭5)' : '');
  }
  function home(rootIdx, modeId) {
    var root = G.ROOTS[rootIdx], mode = G.MODE[modeId], tokens = G.tokens(mode);
    var pcs = tokens.map(function (d) { return mod(root.pc + G.SEMI[d], 12); });
    var names = tokens.map(function (d) { return G.spell(root, d); }).join('');
    var nf = names.split('♭').length - 1, ns = names.split('♯').length - 1;
    var c0 = G.chordsOf(mode, root)[0], tq = mode.tq && TQ[mode.tq] ? mode.tq : TQ[c0.q3] ? c0.q3 : 'maj';
    var set = {}; pcs.forEach(function (p) { set[p] = 1; });
    return { root: root, mode: mode, tokens: tokens, pcs: pcs, set: set, preferFlat: nf > ns, tonic: { pc: root.pc, q: tq, pcs: triPcs(root.pc, tq), name: mode.tq ? G.spell(root, '1') + TQ[tq].sym : c0.tri } };
  }
  var PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  function sgn(x) { var y = mod(x, 12); return y > 6 ? y - 12 : y; }
  function voiceLead(T, X) {
    var best = null;
    PERMS.forEach(function (p) {
      var mv = T.map(function (t, i) { return sgn(X[p[i]] - t); });
      var sum = mv.reduce(function (s, v) { return s + Math.abs(v); }, 0), moving = mv.filter(function (v) { return v !== 0; }).length;
      if (!best || sum < best.sum || (sum === best.sum && moving < best.moving)) best = { sum: sum, moves: mv, perm: p, moving: moving };
    });
    return best;
  }
  function relation(tq, tp, xq, xp) {
    var d = mod(xp - tp, 12), MM = { maj: 1, min: 1 };
    if (MM[tq] && MM[xq]) {
      if (tq !== xq) return { M0: 'P', m0: 'P', M9: 'R', m3: 'R', M4: 'L', m8: 'L', M1: 'S', m11: 'S', M5: 'N', m7: 'N', M8: 'H', m4: 'H' }[(tq === 'maj' ? 'M' : 'm') + d] || 'X';
      if (d === 0) return 'I';
      if (d === 3 || d === 4 || d === 8 || d === 9) return 'CM';
      if (d === 1 || d === 11) return 'H1';
      if (d === 2 || d === 10) return 'W2';
      if (d === 6) return 'TT';
      return 'Q';
    }
    if (tq === xq && d === 0) return 'I';
    if (xq === 'aug') return 'AUG'; if (xq === 'dim') return 'DIM'; if (xq === 'sus') return 'SUS';
    return 'X';
  }
  var RELTXT = {
    I: ['Tonic', 'Home.'],
    P: ['Parallel flip', 'Same root; only the 3rd moves, one fret.'],
    R: ['Relative', 'Two shared notes; one note moves a whole step.'],
    L: ['Leading-tone swap', 'Two shared notes; one note moves a half step.'],
    S: ['Slide', 'Keeps the 3rd; root and 5th slide one fret. Passer\'s Fm → E.'],
    N: ['Minor-iv pull', 'One shared note; two voices move a half step.'],
    H: ['Hexatonic pole', 'No shared notes; every voice moves a half step. The "villain" chord.'],
    CM: ['Chromatic mediant', 'Same quality, roots a 3rd apart, one shared note: cinematic.'],
    H1: ['Half-step planing', 'The same grip slid one fret.'],
    W2: ['Whole-step planing', 'The same grip slid two frets.'],
    TT: ['Tritone planing', 'The same grip six frets away: maximum distance.'],
    Q: ['Fourth or fifth', 'Plagal or dominant motion.'],
    X: ['Chromatic', 'No named neighbour relation to the tonic.'],
    AUG: ['Augmented', 'Symmetrical: the same three notes every four frets.'],
    DIM: ['Diminished', 'A passing or leading chord; it wants to move.'],
    SUS: ['Sus', 'No 3rd, so neither major nor minor.']
  };
  function funcName(tq, d, q) {
    var minor = tq === 'min' || tq === 'dim';
    if (q === 'maj' && d === 1) return 'Neapolitan, the Phrygian ♭II';
    if (minor && q === 'maj' && d === 0) return 'Picardy major';
    if (!minor && q === 'min' && d === 5) return 'Minor iv, borrowed from the parallel minor';
    if (minor && q === 'maj' && d === 7) return 'Harmonic-minor V';
    if (minor && q === 'maj' && d === 5) return 'Dorian IV';
    if (!minor && q === 'maj' && d === 2) return 'Lydian II';
    if (q === 'maj' && d === 10) return 'Subtonic ♭VII';
    if (!minor && q === 'maj' && (d === 3 || d === 8)) return 'Borrowed from the parallel minor';
    if (minor && q === 'maj' && d === 4) return 'Hexatonic pole of the minor tonic';
    return '';
  }
  function analyze(H, pc, q) {
    var X = triPcs(pc, q), d = mod(pc - H.root.pc, 12);
    var out = X.filter(function (p) { return !H.set[p]; }), src = [];
    G.MODES.forEach(function (m) {
      var tk = G.tokens(m), mp = tk.map(function (dd) { return mod(H.root.pc + G.SEMI[dd], 12); });
      if (X.every(function (p) { return mp.indexOf(p) >= 0; })) {
        var dist = H.pcs.filter(function (p) { return mp.indexOf(p) < 0; }).length, di = mp.indexOf(pc);
        src.push({ id: m.id, name: m.name, fam: m.fam, dist: dist, tok: di >= 0 ? tk[di] : null });
      }
    });
    var FO = { maj: 0, hm: 1, mm: 2, hx: 3, ex: 4 };
    src.sort(function (a, b) { return a.dist - b.dist || FO[a.fam] - FO[b.fam]; });
    var bright = 0;
    out.forEach(function (p) { var tk = DT[mod(p - H.root.pc, 12)], n = G.dn(tk), hd = H.mode.deg.filter(function (x) { return G.dn(x) === n; })[0]; if (hd) { var df = G.SEMI[tk] - G.SEMI[hd]; if (df > 0) bright++; else if (df < 0) bright--; } });
    var nm = triName(pc, q, H.preferFlat), vl = voiceLead(H.tonic.pcs, X);
    return { pc: pc, q: q, d: d, pcs: X, name: nm.name, notes: nm.notes, num: numeral(d, q), out: out, nOut: out.length,
      src: src, nearest: src.filter(function (s) { return s.dist > 0; })[0] || null, vl: vl,
      common: X.filter(function (p) { return H.tonic.pcs.indexOf(p) >= 0; }).length, bright: bright,
      rel: relation(H.tonic.q, H.tonic.pc, q, pc), func: funcName(H.tonic.q, d, q) };
  }
  function table(H) { var rows = []; for (var d = 0; d < 12; d++) rows.push(QORD.map(function (q) { return analyze(H, mod(H.root.pc + d, 12), q); })); return rows; }
  var CACHE = {};
  function shapes(pc, q, tun, set) {
    var key = pc + q + tun.join('.') + '|' + set.join('.');
    if (CACHE[key]) return CACHE[key];
    var X = triPcs(pc, q), lab = TQ[q].lab, out = [];
    for (var a = 0; a <= 24; a++) for (var b = Math.max(0, a - 4); b <= Math.min(24, a + 4); b++) for (var c = Math.max(0, a - 4); c <= Math.min(24, a + 4); c++) {
      var mx = Math.max(a, b, c), mn = Math.min(a, b, c); if (mx - mn > 4) continue;
      var i0 = X.indexOf(mod(tun[set[0]] + a, 12)), i1 = X.indexOf(mod(tun[set[1]] + b, 12)), i2 = X.indexOf(mod(tun[set[2]] + c, 12));
      if (i0 < 0 || i1 < 0 || i2 < 0 || i0 === i1 || i1 === i2 || i0 === i2) continue;
      var lo = tun[set[0]] + a, hi = tun[set[2]] + c;
      out.push({ set: set, fr: [a, b, c], ri: [i0, i1, i2], roles: [lab[i0], lab[i1], lab[i2]], inv: i0, min: mn, max: mx, midi: [lo, tun[set[1]] + b, hi], spread: hi - lo >= 12 });
    }
    out.sort(function (x, y) { return x.min - y.min || x.max - y.max; });
    CACHE[key] = out;
    return out;
  }
  function sets(tun) {
    var n = tun.length, out = [];
    for (var i = n - 3; i >= 0; i--) out.push({ idx: [i, i + 1, i + 2], id: 'S' + (n - i - 2), label: (n - i) + '–' + (n - i - 1) + '–' + (n - i - 2) });
    return out;
  }
  function bestMoves(tq, tpc, xq, xpc, tun) {
    return sets(tun).map(function (S) {
      var A = shapes(tpc, tq, tun, S.idx), B = shapes(xpc, xq, tun, S.idx), best = null;
      A.forEach(function (a) {
        B.forEach(function (b) {
          var mv = [b.fr[0] - a.fr[0], b.fr[1] - a.fr[1], b.fr[2] - a.fr[2]], sum = Math.abs(mv[0]) + Math.abs(mv[1]) + Math.abs(mv[2]);
          var pos = Math.abs((a.min + a.max) / 2 - 8);
          if (!best || sum < best.sum || (sum === best.sum && pos < best.pos)) best = { set: S, a: a, b: b, mv: mv, sum: sum, pos: pos };
        });
      });
      return best;
    }).filter(Boolean).sort(function (x, y) { return x.sum - y.sum || x.pos - y.pos; });
  }
  function ladder(H, tun, setIdx, inv) {
    var ch = G.chordsOf(H.mode, H.root), prev = 0, out = [];
    ch.forEach(function (c, k) {
      var q = TQ[c.q3] ? c.q3 : null; if (!q) return;
      var sh = shapes(c.rootPc, q, tun, setIdx).filter(function (s) { return s.inv === inv; });
      if (!sh.length) return;
      var pick = k === 0 ? (sh.filter(function (s) { return s.min >= 1; })[0] || sh[0]) : (sh.filter(function (s) { return s.min >= prev; })[0] || sh[sh.length - 1]);
      prev = pick.min;
      out.push({ c: c, q: q, s: pick });
    });
    return out;
  }
  function recipes(H) {
    var tq = H.tonic.q, minor = tq === 'min' || tq === 'dim', list = minor ? [
      ['Phrygian half-step', 1, 'maj', 'The darkest one-note borrowing: ♭II major over a minor tonic.'],
      ['Dorian lift', 5, 'maj', 'IV turns major: the raised 6 in a single grip.'],
      ['The slide', 11, 'maj', 'Major triad a half step below, sharing the 3rd: Fm → E keeps A♭/G♯.'],
      ['Picardy flip', 0, 'maj', 'Same root, major: one note moves up a fret.'],
      ['Harmonic-minor V', 7, 'maj', 'The leading tone arrives; resolve or hang on it.'],
      ['Villain chord', 4, 'maj', 'Hexatonic pole: every voice moves a half step and nothing is shared.'],
      ['Minor mediant', 8, 'min', 'Minor chord a major 3rd down, one shared note: cinematic.'],
      ['Tritone planing', 6, 'min', 'Same grip six frets away: the most distant move.']
    ] : [
      ['Lydian lift', 2, 'maj', 'II major over the tonic: the ♯4 in one grip.'],
      ['Minor iv', 5, 'min', 'The nostalgia move: IV with its 3rd lowered a fret.'],
      ['Mixolydian ♭VII', 10, 'maj', 'Major chord a whole step down: no leading tone.'],
      ['Parallel flip', 0, 'min', 'Same root, minor: the 3rd drops a fret.'],
      ['Chromatic mediant', 4, 'maj', 'III major: roots a 3rd apart, one shared note.'],
      ['Borrowed ♭VI', 8, 'maj', '♭VI from the parallel minor, also a chromatic mediant.'],
      ['The slide', 1, 'min', 'Minor triad a half step up, sharing the 3rd.'],
      ['Villain chord', 8, 'min', 'Hexatonic pole: every voice moves a half step.']
    ];
    return list.map(function (r) { return { name: r[0], pc: mod(H.root.pc + r[1], 12), q: r[2], why: r[3] }; });
  }
  G.T = { TQ: TQ, QORD: QORD, RN: RN, REL: REL, DT: DT, RELTXT: RELTXT, triPcs: triPcs, triName: triName, numeral: numeral, home: home, voiceLead: voiceLead,
    relation: relation, analyze: analyze, table: table, shapes: shapes, sets: sets, bestMoves: bestMoves, ladder: ladder, recipes: recipes };
})(typeof GR !== 'undefined' ? GR : require('./engine.js'));
if (typeof module !== 'undefined') module.exports = (typeof GR !== 'undefined' ? GR : require('./engine.js'));
