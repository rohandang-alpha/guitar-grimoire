/* Guitar Grimoire · scale sequences: a pattern moved one scale step at a time through a box (groups of 3, 4 or 6
   notes, or intervals from 3rds to 6ths), up, down, or both. Pure functions over the engine; extends GR as GR.SQ.
   A box is its notes in pitch order, [{ s, f, midi, d }] with s counted from the lowest string. */
(function (G) {
  'use strict';
  var PATS = [
    { id: 'g3', kind: 'group', n: 3, name: 'Groups of 3', sub: 3 },
    { id: 'g4', kind: 'group', n: 4, name: 'Groups of 4', sub: 4 },
    { id: 'g6', kind: 'group', n: 6, name: 'Groups of 6', sub: 6 },
    { id: 'i3', kind: 'int', k: 2, name: '3rds', sub: 4 },
    { id: 'i4', kind: 'int', k: 3, name: '4ths', sub: 4 },
    { id: 'i5', kind: 'int', k: 4, name: '5ths', sub: 4 },
    { id: 'i6', kind: 'int', k: 5, name: '6ths', sub: 4 }
  ];
  var PAT = {}; PATS.forEach(function (p) { PAT[p.id] = p; });

  function clean(notes) {
    var seen = {}, out = [];
    notes.slice().sort(function (a, b) { return a.midi - b.midi; }).forEach(function (n) {
      if (seen[n.midi]) return; seen[n.midi] = 1;
      out.push({ s: n.s, f: n.f, midi: n.midi, d: n.d });
    });
    return out;
  }
  /* The boxes to run a sequence through: 'pent' = the scale's own five-note subset, five boxes, two notes a string;
     'caged' = the whole scale in the five CAGED positions (each pentatonic box plus the scale's other notes);
     'nps' = three notes a string, one box from each scale note. */
  function boxes(mode, root, tun, system) {
    var out = [], p;
    if (system === 'nps') {
      var n = G.sems(mode).length;
      for (p = 1; p <= n; p++) out.push({ pos: p, notes: clean(G.npsBox(mode, root, tun, p, 3)) });
    } else if (system === 'pent') {
      /* the scale's own five notes: its pentatonic with any moved note taken from the scale (A harmonic minor gives
         A C D E G♯), so every note in the box belongs to the scale */
      var sk = G.pentSkeleton(mode), moved = (sk.change || []).map(function (c) { return G.pretty ? G.pretty(c.to) : c.to; });
      var five = { id: mode.id + '-five', name: sk.P.name + (moved.length ? ' with ' + moved.join(', ') : ''), fam: 'pent',
        deg: mode.deg.filter(function (d, i) { return sk.role[i] !== 'add'; }), tell: [], rub: [], sig: [] };
      for (p = 1; p <= 5; p++) out.push({ pos: p, notes: clean(G.npsBox(five, root, tun, p, 2)), pent: five, parent: sk.P });
    } else {
      for (p = 1; p <= 5; p++) { var b = G.pentScaleBox(mode, root, tun, p); out.push({ pos: p, notes: clean(b), caged: b.caged }); }
    }
    return out.filter(function (b) { return b.notes.length >= 6; });
  }

  /* The sequence as groups of box notes, in playing order.
     Groups: up = each group climbs, starting one note higher each time; down = each group falls, starting one note
     lower each time from the top; both = up, then down from the top.
     Intervals (k scale steps apart): up = low note then high, climbing; down = high then low, falling; both = the
     pair alternates direction, up then down (the "sawtooth"). */
  function sequence(notes, pid, dir) {
    var p = PAT[pid], N = notes.length, out = [], i, j, g;
    if (!p) return out;
    if (p.kind === 'group') {
      var up = [], dn = [];
      for (i = 0; i + p.n <= N; i++) { g = []; for (j = 0; j < p.n; j++) g.push(notes[i + j]); up.push(g); }
      for (i = N - 1; i - p.n + 1 >= 0; i--) { g = []; for (j = 0; j < p.n; j++) g.push(notes[i - j]); dn.push(g); }
      if (dir === 'up') return up;
      if (dir === 'down') return dn;
      return up.concat(dn.slice(1));
    }
    var k = p.k;
    if (dir === 'down') { for (i = N - 1; i - k >= 0; i--) out.push([notes[i], notes[i - k]]); return out; }
    for (i = 0; i + k < N; i++) out.push(dir === 'both' && i % 2 ? [notes[i + k], notes[i]] : [notes[i], notes[i + k]]);
    return out;
  }
  /* strict alternate picking through the whole line, starting with a downstroke */
  function strokes(groups) {
    var k = 0;
    return groups.map(function (g) { return g.map(function (n) { return { n: n, mark: k++ % 2 ? 'V' : '⊓' }; }); });
  }
  /* the intervals a pattern actually makes in this box, in semitones, for the caption */
  function spans(groups) {
    var set = {};
    groups.forEach(function (g) { for (var i = 1; i < g.length; i++) set[Math.abs(g[i].midi - g[i - 1].midi)] = 1; });
    return Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
  }

  G.SQ = { PATS: PATS, PAT: PAT, boxes: boxes, sequence: sequence, strokes: strokes, spans: spans };
})(typeof GR !== 'undefined' ? GR : require('./engine.js'));
if (typeof module !== 'undefined') module.exports = (typeof GR !== 'undefined' ? GR : require('./engine.js'));
