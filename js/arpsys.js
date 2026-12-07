/* Guitar Grimoire · arpeggio systems: CAGED position arpeggios, inversions up the neck, string-skipping and spread
   (open-voiced) arpeggios, for any chord, any tuning. Pure functions over the engine; extends GR as GR.AS.
   Strings are indexed from the lowest (0). A shape is { notes: [{ s, f, p, r }], lo, hi } where p is the MIDI pitch
   and r the chord tone (0 = root, 1 = 3rd, 2 = 5th, 3 = 7th). */
(function (G) {
  'use strict';
  var mod = G.mod, FMAX = 24;

  function pcsOf(pc, iv) { return iv.map(function (x) { return mod(pc + x, 12); }); }
  function roleOf(pcs) { return function (p) { return pcs.indexOf(mod(p, 12)); }; }
  function nextTone(pcs, p) { for (var x = p + 1; x <= p + 12; x++) if (pcs.indexOf(mod(x, 12)) >= 0) return x; return null; }
  function wrap(notes, pcs) {
    var r = roleOf(pcs), fr = notes.map(function (n) { return n.f; });
    return { notes: notes.map(function (n) { return { s: n.s, f: n.f, p: n.p, r: r(n.p) }; }), lo: Math.min.apply(null, fr), hi: Math.max.apply(null, fr) };
  }

  /* Finger an ascending line: each note on the same string as the last (higher up it) or on a higher string, skipping
     at most opt.skip strings; at most opt.per notes on a string; the whole line inside opt.span frets.
     opt.first fixes the first note's string (an index into opt.strings). The smallest span wins; ties go to the
     placement whose middle is nearest opt.near. Returns [{ s, f, p }] or null. */
  function finger(ps, tun, opt) {
    opt = opt || {};
    var per = opt.per || 2, skip = opt.skip || 0, span = opt.span == null ? 5 : opt.span;
    var S = opt.strings || tun.map(function (_, i) { return i; }), first = opt.first == null ? null : opt.first;
    var best = null, cur = [];
    function rec(i, a, cnt, lo, hi) {
      if (i === ps.length) {
        var mid = (lo + hi) / 2, sc = (hi - lo) * 100 + (opt.near != null ? Math.abs(mid - opt.near) : 0);
        if (!best || sc < best.sc) best = { sc: sc, notes: cur.slice() };
        return;
      }
      var b0 = i === 0 ? (first == null ? 0 : first) : a;
      for (var b = b0; b < S.length; b++) {
        if (i === 0 && first != null && b !== first) break;
        if (i > 0 && b > a + 1 + skip) break;
        var s = S[b], f = ps[i] - tun[s];
        if (f < 0 || f > FMAX) continue;
        var c = i > 0 && b === a ? cnt + 1 : 1;
        if (c > per) continue;
        var l = Math.min(lo, f), h = Math.max(hi, f);
        if (h - l > span || (best && (h - l) * 100 > best.sc)) continue;
        cur.push({ s: s, f: f, p: ps[i] });
        rec(i + 1, b, c, l, h);
        cur.pop();
      }
    }
    rec(0, 0, 0, 99, -1);
    return best ? best.notes : null;
  }

  /* The five CAGED position arpeggios: every chord tone on every string inside the four-fret window of each CAGED
     frame of the chord's root (the frame plus the fret below it for the A and E shapes), in neck order. */
  function positions(pc, iv, tun) {
    var pcs = pcsOf(pc, iv), out = [];
    G.cagedRegions(pc, tun).forEach(function (r) {
      var lo = r.hi - r.lo === 2 ? r.lo - 1 : r.lo, hi = r.hi;
      if (lo < 0) { lo += 12; hi += 12; }
      if (hi > FMAX) return;
      var notes = [], seen = {};
      for (var s = 0; s < tun.length; s++) for (var f = lo; f <= hi; f++) {
        var p = tun[s] + f;
        if (pcs.indexOf(mod(p, 12)) >= 0 && !seen[p]) { seen[p] = 1; notes.push({ s: s, f: f, p: p }); }
      }
      notes.sort(function (a, b) { return a.p - b.p; });
      var x = wrap(notes, pcs); x.k = r.k; x.win = [lo, hi];
      out.push(x);
    });
    return out.sort(function (a, b) { return a.win[0] - b.win[0]; });
  }

  /* the line of chord tones from a start pitch: len notes, each the next chord tone up */
  function climb(pcs, start, len) {
    var ps = [start];
    while (ps.length < len) ps.push(nextTone(pcs, ps[ps.length - 1]));
    return ps;
  }
  /* try a fingering with growing reach: two notes a string in five frets, then three, then six frets */
  function reach(ps, tun, opt) {
    var tries = [[2, 5], [3, 5], [2, 6], [3, 6]];
    for (var i = 0; i < tries.length; i++) {
      var x = finger(ps, tun, Object.assign({}, opt, { per: tries[i][0], span: tries[i][1] }));
      if (x) return x;
    }
    return null;
  }

  /* Inversions up the neck: a two-octave arpeggio from each chord tone on the lowest string (root position, 1st
     inversion from the 3rd, 2nd from the 5th, 3rd from the 7th), each fingered in one position; in neck order. */
  function inversions(pc, iv, tun) {
    var pcs = pcsOf(pc, iv), n = iv.length, fR = mod(pc - tun[0], 12), out = [];
    for (var k = 0; k < n; k++) {
      var f0 = fR + iv[k];
      if (f0 + 5 > FMAX) f0 -= 12;
      var start = tun[0] + f0, len = 2 * n + 1, x = null;
      for (var L = len; L >= n + 1 && !x; L--) { x = reach(climb(pcs, start, L), tun, { first: 0, near: f0 + 1.5 }); }
      if (!x) continue;
      var y = wrap(x, pcs); y.k = k; out.push(y);
    }
    return out.sort(function (a, b) { return a.lo - b.lo || a.k - b.k; });
  }

  /* String skipping: two notes on each of three strings with one string skipped between them (strings 6–4–2 or 5–3–1
     on a 6-string; 7–5–3, 6–4–2 or 5–3–1 on a 7-string; lo is the lowest of the three, counted from the lowest string).
     On each string the two notes are neighbouring chord tones; between strings the line moves to the lowest chord
     tone the hand can reach in position, which can jump past a chord tone. One shape per starting chord tone. */
  function skipSets(tun) { var out = []; for (var lo = 0; lo + 4 < tun.length; lo++) out.push([lo, lo + 2, lo + 4]); return out; }
  function skips(pc, iv, tun, lo) {
    var pcs = pcsOf(pc, iv), n = iv.length, S = skipSets(tun)[lo || 0];
    if (!S) return [];
    var fR = mod(pc - tun[S[0]], 12), out = [];
    /* the shape from one start fret, inside a span; the fewest frets wins, then the fewest chord tones jumped */
    function from(f0, span) {
      var best = null, cur = [];
      var rec = function (j, prev, lo, hi, jumps) {
        if (j === S.length) {
          /* a shape that leaves a chord tone out entirely loses to any complete one */
          var have = {}; cur.forEach(function (x) { have[mod(x.p, 12)] = 1; });
          var miss = pcs.filter(function (q) { return !have[q]; }).length;
          var sc = miss * 10000 + (hi - lo) * 100 + jumps * 10 + Math.abs((lo + hi) / 2 - (f0 + 2));
          if (!best || sc < best.sc) best = { sc: sc, notes: cur.slice(), jumps: jumps, miss: miss };
          return;
        }
        var st = S[j], a = j === 0 ? tun[S[0]] + f0 : nextTone(pcs, prev);
        for (var c = 0; c < (j === 0 ? 1 : 4) && a != null; c++, a = nextTone(pcs, a)) {
          var b = nextTone(pcs, a), fa = a - tun[st], fb = b - tun[st];
          if (fa < 0 || fb > FMAX) continue;
          var l = Math.min(lo, fa, fb), h = Math.max(hi, fa, fb);
          if (h - l > span) continue;
          cur.push({ s: st, f: fa, p: a }, { s: st, f: fb, p: b });
          rec(j + 1, b, l, h, jumps + c);
          cur.pop(); cur.pop();
        }
      };
      rec(0, null, 99, -1, 0);
      return best;
    }
    /* the most compact complete shape (five frets, then six, then seven); if none holds every chord tone, the most
       compact one, marked with the chord tones it leaves out (on drop tunings two strings a set apart can be octaves) */
    var NAMES = { 0: 'root', 2: '9th', 3: '♭3', 4: '3rd', 5: '4th', 6: '♭5', 7: '5th', 8: '♯5', 9: '6th', 10: '♭7', 11: '7th' };
    for (var k = 0; k < n; k++) {
      var base = fR + iv[k], starts = [base, base - 12, base + 12].filter(function (f) { return f >= 0 && f + 4 <= FMAX; }), best = null, first = null;
      for (var span = 5; span <= 7 && !(best && best.miss === 0); span++) for (var i = 0; i < starts.length && !(best && best.miss === 0); i++) {
        var b = from(starts[i], span); if (!b) continue;
        if (!first) first = b;
        if (b.miss === 0) best = b;
      }
      best = best || first;
      if (!best) continue;
      var y = wrap(best.notes, pcs); y.k = k; y.jumps = best.jumps;
      var got = {}; best.notes.forEach(function (x) { got[mod(x.p, 12)] = 1; });
      y.missing = iv.filter(function (x) { return !got[mod(pc + x, 12)]; }).map(function (x) { return NAMES[mod(x, 12)] || String(x); });
      out.push(y);
    }
    return out.sort(function (a, b) { return a.lo - b.lo || a.k - b.k; });
  }

  /* Spread (open) triads: the triad with its middle note moved up an octave, R–5–3, 3–R–5 or 5–3–R, repeating up the
     strings; about one note a string, skipping a string where the leap needs it. Uses the chord's triad. */
  function spread(pc, iv, tun) {
    var tri = iv.slice(0, 3), pcs = pcsOf(pc, tri), fR = mod(pc - tun[0], 12), out = [];
    var PAT = [[0, 2, 1], [1, 0, 2], [2, 1, 0]];
    PAT.forEach(function (pat, k) {
      var f0 = fR + tri[pat[0]];
      if (f0 + 5 > FMAX) f0 -= 12;
      var ps = [tun[0] + f0];
      for (var i = 1; i < 6; i++) { var want = mod(pc + tri[pat[i % 3]], 12), p = ps[i - 1] + 1; while (mod(p, 12) !== want) p++; ps.push(p); }
      var x = null;
      for (var L = 6; L >= 4 && !x; L--) x = finger(ps.slice(0, L), tun, { per: 1, skip: 1, span: 5, first: 0, near: f0 + 1.5 });
      if (!x) return;
      var y = wrap(x, pcs); y.k = k; y.pat = pat; out.push(y);
    });
    return out;
  }

  /* Pick strokes for notes in the order played: economy picking (down when crossing to a higher string, up when
     crossing to a lower one, alternating on the same string). */
  function strokes(seq) {
    var out = [], last = null;
    seq.forEach(function (n, i) {
      var prev = i ? seq[i - 1] : null, nx = seq[i + 1], m;
      if (!prev) m = nx && nx.s < n.s ? 'V' : '⊓';
      else if (n.s !== prev.s) m = n.s > prev.s ? '⊓' : 'V';
      else m = last === '⊓' ? 'V' : '⊓';
      last = m; out.push({ n: n, mark: m });
    });
    return out;
  }
  /* a shape played up and back */
  function picks(notes) { return strokes(notes.concat(notes.slice(0, -1).reverse())); }

  /* a shape's centre fret, for picking the nearest shape of the next chord */
  function centre(x) { return (x.lo + x.hi) / 2; }

  G.AS = { finger: finger, positions: positions, inversions: inversions, skips: skips, skipSets: skipSets, spread: spread, strokes: strokes, picks: picks, centre: centre, pcsOf: pcsOf };
})(typeof GR !== 'undefined' ? GR : require('./engine.js'));
if (typeof module !== 'undefined') module.exports = (typeof GR !== 'undefined' ? GR : require('./engine.js'));
