/* Guitar Grimoire · backing: what every ▶ button plays over (nothing, a drone, a chord or your loop), the app's one
   transport (later, stop, playing) and a small shared synth.
   A page plays its notes in its own AudioContext and asks for the backing in the same one, so the two stay in time:
     GRB.under(t0, seconds, auto, { ctx, out })     auto = the page's chord, or [{ t, d, c }] to follow chord changes
   GRB.mount(el, getAuto) draws the control (Play over: Nothing · Drone · Chord, then root and type, both "Auto" by default).
   Newer pages also take their context from GRB.io() and their sounds from GRB.pluck, GRB.strum, GRB.chug and GRB.pad. */
window.GRB = (function () {
  'use strict';
  var KEY = 'grimoire-backing-v1';
  var NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
  /* id, suffix, label, intervals */
  var QS = [
    ['5', '5', 'power chord (5)', [0, 7]], ['maj', '', 'major', [0, 4, 7]], ['min', 'm', 'minor', [0, 3, 7]],
    ['sus2', 'sus2', 'sus2', [0, 2, 7]], ['sus4', 'sus4', 'sus4', [0, 5, 7]], ['dim', '°', 'diminished', [0, 3, 6]], ['aug', '+', 'augmented', [0, 4, 8]],
    ['maj7', 'maj7', 'maj7', [0, 4, 7, 11]], ['7', '7', '7', [0, 4, 7, 10]], ['m7', 'm7', 'm7', [0, 3, 7, 10]], ['m7b5', 'm7♭5', 'm7♭5', [0, 3, 6, 10]],
    ['dim7', '°7', '°7', [0, 3, 6, 9]], ['mmaj7', 'm(maj7)', 'm(maj7)', [0, 3, 7, 11]], ['maj7s5', 'maj7♯5', 'maj7♯5', [0, 4, 8, 11]],
    ['7b9', '7♭9', '7♭9', [0, 4, 7, 10, 13]], ['7s9', '7♯9', '7♯9', [0, 4, 7, 10, 15]], ['add9', 'add9', 'add9', [0, 4, 7, 14]], ['madd9', 'm(add9)', 'm(add9)', [0, 3, 7, 14]],
    /* colour chords: 9ths, 11ths, 6/9, ♯11, 7sus4 and a stack of 4ths */
    ['maj9', 'maj9', 'maj9', [0, 4, 7, 11, 14]], ['m9', 'm9', 'm9', [0, 3, 7, 10, 14]], ['9', '9', '9', [0, 4, 7, 10, 14]], ['m11', 'm11', 'm11', [0, 3, 7, 10, 14, 17]],
    ['69', '6/9', '6/9', [0, 4, 7, 9, 14]], ['maj7s11', 'maj7♯11', 'maj7♯11', [0, 4, 7, 11, 18]], ['7sus4', '7sus4', '7sus4', [0, 5, 7, 10]], ['q4', ' 4ths', 'stack of 4ths', [0, 5, 10, 15]]
  ];
  var Q = {}; QS.forEach(function (q) { Q[q[0]] = { id: q[0], suf: q[1], label: q[2], iv: q[3] }; });
  var MODES = ['none', 'drone', 'chord', 'loop'];
  var st = { mode: 'chord', root: -1, q: 'auto' };
  try {
    var v = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (MODES.indexOf(v.mode) >= 0) st.mode = v.mode;
    if (v.q === 'auto' || Q[v.q]) st.q = v.q;
  } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ mode: st.mode, q: st.q })); } catch (e) {} }
  function mod(x) { return ((x % 12) + 12) % 12; }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- chords ---------- */
  function chord(root, iv, name) {
    root = mod(root);
    var key = iv.join(','), q = null;
    QS.forEach(function (x) { if (x[3].join(',') === key) q = x; });
    var suf = q ? q[1] : '';
    return { root: root, iv: iv.slice(), suf: suf, name: name || NAMES[root] + suf };
  }
  /* the scale's home chord, spelled by the engine: its triad, or its 7th chord with sev */
  function fromMode(G, mode, root, sev) {
    var c = G.chordsOf(mode, root)[0];
    var iv = [0, mod(c.pcs[1] - c.pcs[0]), mod(c.pcs[2] - c.pcs[0])], name = c.tri;
    if (sev && G.Q7IV && G.Q7IV[c.q7] != null) { iv.push(G.Q7IV[c.q7]); name = c.sev; }
    var o = chord(c.rootPc, iv, name); o.suf = name.slice(c.name.length); return o;
  }
  function rootName(a) { return a.name.slice(0, a.name.length - (a.suf || '').length) || NAMES[a.root]; }
  /* the page's chord with the player's overrides applied */
  function resolve(a) {
    if (!a) return null;
    var root = st.root >= 0 ? st.root : a.root, q = st.q !== 'auto' ? Q[st.q] : null;
    var rn = st.root >= 0 ? NAMES[root] : rootName(a);
    return q ? { root: root, iv: q.iv, name: rn + q.suf } : { root: root, iv: a.iv, name: rn + (a.suf || '') };
  }

  /* ---------- sound ---------- */
  var own = null, live = [], cache = {};
  function io() {
    if (own) { if (own.ctx.state === 'suspended') own.ctx.resume(); return own; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    var ctx; try { ctx = new AC(); } catch (e) { return null; }
    var out = ctx.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 4; out.connect(ctx.destination);
    own = { ctx: ctx, out: out }; return own;
  }
  function now(I) { I = I || io(); return I ? I.ctx.currentTime + 0.06 : 0; }
  function keep(n) { live.push(n); n.onended = function () { var k = live.indexOf(n); if (k >= 0) live.splice(k, 1); }; }
  /* One transport for the whole app. Every sound goes through this audio context, every scheduled callback through
     later(), and stop() ends both, so a loop started in one tab can never keep running under another tab's exercise.
     playing(label) names what is playing for the tab bar; on(fn) hears about it (label, or null after a stop). */
  var timers = [], subs = [], label = null, hooks = [], stopping = false;
  /* tabs with their own sound code register their stop here, so starting any ▶ silences every tab */
  function onStop(fn) { hooks.push(fn); }
  function later(fn, ms) {
    var id = setTimeout(function () { var k = timers.indexOf(id); if (k >= 0) timers.splice(k, 1); fn(); }, Math.max(0, ms || 0));
    timers.push(id); return id;
  }
  function tell() { subs.forEach(function (f) { try { f(label); } catch (e) {} }); }
  function playing(l) { label = l || null; tell(); }
  function on(fn) { subs.push(fn); }
  function stop() {
    if (stopping) return; stopping = true;
    try {
      live.slice().forEach(function (n) { try { n.stop(); } catch (e) {} }); live = [];
      timers.forEach(clearTimeout); timers = [];
      hooks.forEach(function (f) { try { f(); } catch (e) {} });
      if (label !== null) { label = null; tell(); }
    } finally { stopping = false; }
  }
  function hz(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function env(p, t, end, peak, att, rel) {
    var hold = Math.max(t + att, end);
    p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(peak, t + att); p.setValueAtTime(peak, hold); p.linearRampToValueAtTime(0.0001, hold + rel);
  }
  function osc(ctx, type, m, dt, t0, t1, dest) {
    var o = ctx.createOscillator(); o.type = type; o.frequency.value = hz(m); o.detune.value = dt;
    o.connect(dest); o.start(t0); o.stop(t1); keep(o); return o;
  }
  /* registers: bass E2–E♭3 (the low E string), chord tones from E3 up */
  function bassOf(root) { return 40 + mod(root - 4); }
  /* bass: the pitch class under the chord, when it isn't the root (G/B); the default is the root */
  function pad(root, iv, t, d, vel, I, bass) {
    I = I || io(); if (!I) return;
    var ctx = I.ctx, r = bassOf(root) + 12, end = t + d, v = vel == null ? 1 : vel;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1600; lp.Q.value = 0.3;
    var g = ctx.createGain(); env(g.gain, t, end, 0.022 * v, 0.07, 0.3); lp.connect(g); g.connect(I.out);
    iv.forEach(function (x) { [-7, 7].forEach(function (dt) { osc(ctx, 'sawtooth', r + x, dt, t, end + 0.35, lp); }); });
    var bg = ctx.createGain(); env(bg.gain, t, end, 0.15 * v, 0.03, 0.2); bg.connect(I.out);
    osc(ctx, 'triangle', bassOf(bass == null ? root : bass), 0, t, end + 0.25, bg);
  }
  function drone(root, t, d, I) {
    I = I || io(); if (!I) return;
    var ctx = I.ctx, b = bassOf(root), end = t + d;
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 720; lp.Q.value = 0.5;
    var g = ctx.createGain(); env(g.gain, t, end, 0.05, 0.25, 0.4); lp.connect(g); g.connect(I.out);
    [[b, 'sawtooth', 0], [b + 7, 'sawtooth', 5], [b - 12, 'triangle', 0], [b + 12, 'sine', 0]].forEach(function (o) { osc(ctx, o[1], o[0], o[2], t, end + 0.45, lp); });
  }
  /* a plucked string (Karplus-Strong), the same model the other pages use */
  function ks(ctx, m) {
    var k = ctx.sampleRate + ':' + m; if (cache[k]) return cache[k];
    var sr = ctx.sampleRate, f = hz(m), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 2);
    var b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), g = Math.pow(0.001, 1 / (f * 2.3)), prev = 0, i, pk = 0;
    for (i = 0; i < N; i++) { prev = 0.52 * prev + 0.48 * (Math.random() * 2 - 1); d[i] = prev; }
    for (i = N; i < len; i++) d[i] = g * 0.5 * (d[i - N] + (i - N - 1 >= 0 ? d[i - N - 1] : 0));
    for (i = 0; i < Math.min(len, N * 3); i++) pk = Math.max(pk, Math.abs(d[i]));
    if (pk > 0) for (i = 0; i < len; i++) d[i] /= pk;
    cache[k] = b; return b;
  }
  function pluck(m, t, dur, vel, I, dest) {
    I = I || io(); if (!I) return;
    var ctx = I.ctx, s = ctx.createBufferSource(), g = ctx.createGain(), D = dur || 1.2;
    s.buffer = ks(ctx, m);
    g.gain.setValueAtTime(vel == null ? 0.3 : vel, t); g.gain.setTargetAtTime(0, t + D, 0.04);
    s.connect(g); g.connect(dest || I.out); s.start(t); s.stop(t + D + 0.4); keep(s);
  }
  function strum(ms, t, dur, vel, gap, I) { ms.forEach(function (m, i) { pluck(m, t + i * (gap == null ? 0.022 : gap), dur, vel == null ? 0.2 : vel, I); }); }
  /* palm-muted, driven power chord: short plucks through a soft clipper and a low-pass */
  var drv = null;
  function driveBus(I) {
    if (drv && drv.ctx === I.ctx) return drv.inp;
    var ctx = I.ctx, inp = ctx.createGain(), sh = ctx.createWaveShaper(), c = new Float32Array(2048), lp = ctx.createBiquadFilter(), post = ctx.createGain();
    inp.gain.value = 4;
    for (var i = 0; i < 2048; i++) { var x = i / 1024 - 1; c[i] = Math.tanh(4 * x) / Math.tanh(4); }
    sh.curve = c; sh.oversample = '2x'; lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 0.7; post.gain.value = 0.22;
    inp.connect(sh); sh.connect(lp); lp.connect(post); post.connect(I.out);
    drv = { ctx: ctx, inp: inp }; return inp;
  }
  function chug(ms, t, dur, vel, I) {
    I = I || io(); if (!I) return;
    var bus = driveBus(I);
    ms.forEach(function (m) { pluck(m, t, dur || 0.14, vel == null ? 0.28 : vel, I, bus); });
  }
  /* tremolo: fast repeated notes over a held bass, the post-rock / blackgaze texture. The picked notes are the chord's
     3rd (or sus note) and up to two colour tones (9ths, 11ths, 13ths, then 7ths), folded into one octave above the
     root, so a Bm9 sounds its A and C♯ rather than collapsing to Bm. A triad picks its 3rd and 5th. */
  function tremoloTones(iv) {
    var rank = function (x) { var y = x % 12; if (x >= 12 || y === 9 || y === 1 || y === 6) return 0; if (y === 10 || y === 11) return 1; return 2; };
    var q = iv.filter(function (x) { var y = x % 12; return y >= 2 && y <= 5; }).slice(0, 1);
    var col = iv.filter(function (x) { return x !== 0 && q.indexOf(x) < 0 && rank(x) < 2; }).sort(function (a, b) { return rank(a) - rank(b); }).slice(0, 2);
    var out = q.concat(col);
    if (out.length < 2) iv.forEach(function (x) { if (x !== 0 && out.indexOf(x) < 0 && out.length < 2) out.push(x); });
    return out.length ? out : [0];
  }
  function tremolo(root, iv, t, d, rate, I, bass) {
    I = I || io(); if (!I) return;
    var r = bassOf(root) + 24;
    var top = tremoloTones(iv).map(function (x) { var m = r + (x % 12); return m > 84 ? m - 12 : m; });
    var step = 1 / (rate || 12), n = Math.max(1, Math.floor(d / step));
    for (var k = 0; k < n; k++) pluck(top[Math.floor(k / 6) % top.length], t + k * step, step * 1.6, k % 6 === 0 ? 0.17 : 0.11, I);
    var bg = I.ctx.createGain(); env(bg.gain, t, t + d, 0.13, 0.03, 0.2); bg.connect(I.out);
    osc(I.ctx, 'triangle', bassOf(bass == null ? root : bass), 0, t, t + d + 0.25, bg);
  }
  /* the backing under a page's notes */
  function under(t0, d, auto, I) {
    I = I || io(); if (!I || st.mode === 'none') return;
    /* "My loop": the Auditioner's progression, its chords only, under the exercise (js/loop.js) */
    if (st.mode === 'loop') { if (window.GRL) window.GRL.under(t0, d, I); return; }
    if (!auto) return;
    var segs = (Array.isArray(auto) ? auto : [{ t: 0, d: d, c: auto }])
      .map(function (sg) { return { t: sg.t, d: sg.d, c: resolve(sg.c) }; })
      .filter(function (sg) { return sg.c && sg.d > 0; });
    var m = [];
    segs.forEach(function (sg) {
      var p = m[m.length - 1];
      if (p && p.c.root === sg.c.root && (st.mode === 'drone' || p.c.iv.join() === sg.c.iv.join()) && Math.abs(p.t + p.d - sg.t) < 0.03) p.d = sg.t + sg.d - p.t;
      else m.push({ t: sg.t, d: sg.d, c: sg.c });
    });
    m.forEach(function (sg) { if (st.mode === 'drone') drone(sg.c.root, t0 + sg.t, sg.d, I); else pad(sg.c.root, sg.c.iv, t0 + sg.t, sg.d, 1, I); });
  }

  /* ---------- the control ---------- */
  var mounts = [], styled = false;
  function css() {
    if (styled) return; styled = true;
    var s = document.createElement('style');
    s.textContent = '.grb .grb-sel{display:flex;gap:6px}.grb .grb-sel select{flex:1 1 0;min-width:0;width:auto}.grb .grb-now{margin:4px 0 0;font-size:13px;opacity:.85}.grb [hidden]{display:none!important}';
    document.head.appendChild(s);
  }
  /* the line under the control: what the next ▶ will play over */
  function caption(a) {
    var follow = a && a.follow;
    if (st.mode === 'none') return '';
    if (st.mode === 'loop') {
      var sum = window.GRL ? window.GRL.summary() : '';
      return sum ? 'Under every ▶: your loop from the Auditioner, <b>' + esc(sum) + '</b>.' : 'Under every ▶: your loop from the Auditioner (it is empty: add chords there).';
    }
    if (st.mode === 'drone') {
      var r = st.root >= 0 ? NAMES[st.root] : follow ? null : rootName(a);
      return r ? 'Under every ▶: a <b>' + esc(r) + '</b> drone.' : 'Under every ▶: a drone on the root of each ' + esc(a.unit || 'chord') + '.';
    }
    if (!follow) return 'Under every ▶: <b>' + esc(resolve(a).name) + '</b>.';
    if (st.root < 0 && st.q === 'auto') return esc(a.text || 'Follows the chords of each exercise.');
    return 'Under every ▶: <b>' + esc(st.root >= 0 ? NAMES[st.root] : 'each root') + '</b>, ' + esc(st.q !== 'auto' ? Q[st.q].label : 'each chord\'s own type') + '.';
  }
  function draw(mt) {
    var a = mt.auto ? mt.auto() : null; if (!a) a = { follow: true };
    var follow = a.follow, ar = follow ? (a.short || 'each chord') : rootName(a), aq = follow ? (a.short || 'each chord') : (a.suf || 'major');
    var segs = [['none', 'Nothing'], ['drone', 'Drone'], ['chord', 'Chord'], ['loop', 'My loop']];
    var h = '<div class="ctl"><span>' + esc(mt.opt.label || 'Play over') + '</span><div class="segs" role="group" aria-label="Play the notes over">' +
      segs.map(function (o) { return '<button type="button" data-grb-mode="' + o[0] + '" aria-pressed="' + (st.mode === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
    if (st.mode === 'loop') { mt.el.innerHTML = h + '<p class="grb-now">' + caption(a) + '</p>'; return; }
    h += '<div class="ctl"' + (st.mode === 'none' ? ' hidden' : '') + '><span>' + (st.mode === 'drone' ? 'Drone note' : 'Chord') + '</span><div class="grb-sel">' +
      '<select data-grb="root" aria-label="' + (st.mode === 'drone' ? 'Drone note' : 'Chord root') + '"><option value="-1">Auto · ' + esc(ar) + '</option>' +
      NAMES.map(function (n, i) { return '<option value="' + i + '"' + (st.root === i ? ' selected' : '') + '>' + n + '</option>'; }).join('') + '</select>' +
      (st.mode === 'chord' ? '<select data-grb="q" aria-label="Chord type"><option value="auto">Auto · ' + esc(aq) + '</option>' +
        QS.map(function (q) { return '<option value="' + q[0] + '"' + (st.q === q[0] ? ' selected' : '') + '>' + esc(q[2]) + '</option>'; }).join('') + '</select>' : '') +
      '</div>' + (st.mode === 'none' ? '' : '<p class="grb-now">' + caption(a) + '</p>') + '</div>';
    mt.el.innerHTML = h;
  }
  function refresh() { mounts.forEach(draw); }
  function mount(el, getAuto, opt) {
    if (!el) return;
    css();
    var mt = { el: el, auto: getAuto, opt: opt || {} };
    mounts.push(mt); el.classList.add('grb'); draw(mt);
    el.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-grb-mode]'); if (!b) return;
      st.mode = b.dataset.grbMode; save(); refresh();
    });
    el.addEventListener('change', function (e) {
      var s = e.target.closest('select[data-grb]'); if (!s) return;
      if (s.dataset.grb === 'root') st.root = +s.value; else { st.q = s.value; save(); }
      refresh();
    });
  }
  return { NAMES: NAMES, QS: QS, Q: Q, chord: chord, fromMode: fromMode, resolve: resolve, state: function () { return st; },
    io: io, now: now, stop: stop, later: later, playing: playing, on: on, onStop: onStop, nowPlaying: function () { return label; },
    pad: pad, drone: drone, pluck: pluck, strum: strum, chug: chug, tremolo: tremolo, tremoloTones: tremoloTones, under: under, mount: mount, refresh: refresh };
})();
