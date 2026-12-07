/* Guitar Grimoire · Modes (a section of the app): the brightness ladder, the mode atlas, symmetric and exotic scales,
   chord lab and triad pairs. Key, scale, guitar and tunings come from the app's settings bar (GG): the ladder and the
   atlas both change the app's scale, so there is one active scale everywhere. Labels, sound and whether to draw both
   guitars are this section's own. Song and artist studies live in the Studies tab. */
GG.section('modes', function (root, app) {
  const G = window.GR;
  const $ = (s, r) => (r || root).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || root).querySelectorAll(s));
  const DEF = { root: 11, inst: 'seven', six: 'd6', seven: 'b7', show: 'one', lab: 'deg', tone: 'clean', walk: null, walkPrev: 0, prevMode: null, fam: 'maj', mode: 'dorian', view: 'pos', pos: 1, pair: 'm-b3-4' };
  const S = Object.assign({}, DEF);
  try { const sv = JSON.parse(localStorage.getItem('mhg-v1') || 'null'); if (sv) ['show', 'lab', 'tone', 'view'].forEach(k => { if (sv[k] !== undefined) S[k] = sv[k]; }); } catch (e) {}
  if (['one', 'both'].indexOf(S.show) < 0) S.show = S.show === 'both' ? 'both' : 'one';
  const SHARE = { root: 'root', mode: 'mode', inst: 'inst', six: 'six', seven: 'seven' };
  app.load(S, SHARE);
  S.fam = G.MODE[S.mode].fam;
  function save() { try { localStorage.setItem('mhg-v1', JSON.stringify({ show: S.show, lab: S.lab, tone: S.tone, view: S.view })); } catch (e) {} }
  const ROOT = () => G.ROOTS[S.root];
  /* the guitar in the settings bar, or both guitars (6-string first) when this section's "Both guitars" is on */
  const insts = () => S.show === 'both' ? [{ k: S.six, t: G.TUN[S.six] }, { k: S.seven, t: G.TUN[S.seven] }] : [S.inst === 'six' ? { k: S.six, t: G.TUN[S.six] } : { k: S.seven, t: G.TUN[S.seven] }];
  const instLabel = I => I.t.inst + ' · ' + I.t.name;
  const degLab = d => d === '1' ? 'R' : G.pretty(d);
  const lab = (root, d) => S.lab === 'deg' ? degLab(d) : G.spell(root, d);
  const MAJ = [0, 2, 4, 5, 7, 9, 11];
  const TOK = { 'R': '1', '♭2': 'b2', '2': '2', '♭3': 'b3', '3': '3', '4': '4', '♯4': '#4', '♭5': 'b5', '5': '5', '♯5': '#5', '♭6': 'b6', '6': '6', '♭♭7': 'bb7', '♭7': 'b7', '7': '7', '9': '2', '♭9': 'b2', '♯9': '#2', '11': '4', '♯11': '#4', '13': '6', '♭13': 'b6', '8': '1' };
  const spellLab = (r, l) => TOK[l] ? G.spell(r, TOK[l]) : l;
  const DTOK = Object.assign({}, TOK, { '♯9': 'b3', '♯11': 'b5' });
  const spellCtx = (r, l, ctx) => ctx === 'dom' ? (DTOK[l] ? G.spell(r, DTOK[l]) : l) : spellLab(r, l);
  const COLOUR = ['9', '♭9', '♯9', '11', '♯11', '13', '♭13', '2', '4', '6', '♯5', '♭5'];
  function role(mode, d) {
    if (d === '1') return 'root';
    if (mode.alt && mode.alt.indexOf(d) >= 0) return 'alt';
    const i = mode.deg.indexOf(d);
    let c = mode.tell.indexOf(d) >= 0 ? 'tell' : (mode.ct ? mode.ct.indexOf(d) >= 0 : (i === 2 || i === 4 || i === 6)) ? 'ct' : 'sc';
    if (mode.rub.indexOf(d) >= 0) c += ' rub';
    return c;
  }
  function win(notes, extra) {
    const fs = notes.map(n => n.f).concat(extra || []);
    const a = Math.min.apply(null, fs), b = Math.max.apply(null, fs), from = a <= 1 ? 0 : a - 1;
    return [from, Math.min(24, Math.max(b + 1, from + 4))];
  }
  function mount(el, build) {
    if (!el) return;
    el._b = build;
    const fixed = el.hasAttribute('data-fixed');
    el._v = fixed ? false : el.clientWidth < 520;
    el.innerHTML = build(el._v);
    if (!el._ro && !fixed && window.ResizeObserver) {
      el._ro = new ResizeObserver(() => { const nv = el.clientWidth < 520; if (nv !== el._v && el._b) { el._v = nv; el.innerHTML = el._b(nv); } });
      el._ro.observe(el);
    }
  }
  const esc = G.esc;

  /* ---------------- audio ---------------- */
  const AU = (() => {
    let ctx = null, out = null, bus = null, cleanG = null, driveG = null, droneN = null, srcs = [], timers = [];
    const cache = {};
    function init() {
      if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
      /* one audio context for the whole app (js/backing.js) */
      const I = window.GRB && window.GRB.io(); if (!I) return null;
      ctx = I.ctx; out = I.out;
      bus = ctx.createGain(); cleanG = ctx.createGain(); driveG = ctx.createGain();
      const pre = ctx.createGain(); pre.gain.value = 3;
      const sh = ctx.createWaveShaper(), c = new Float32Array(2048);
      for (let i = 0; i < 2048; i++) { const x = i / 1024 - 1; c[i] = Math.tanh(5 * x) / Math.tanh(5); }
      sh.curve = c; sh.oversample = '2x';
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3400; lp.Q.value = 0.8;
      const post = ctx.createGain(); post.gain.value = 0.3;
      bus.connect(cleanG); cleanG.connect(out);
      bus.connect(pre); pre.connect(sh); sh.connect(lp); lp.connect(post); post.connect(driveG); driveG.connect(out);
      tone(S.tone);
      return ctx;
    }
    function tone(t) { if (!ctx) return; cleanG.gain.value = t === 'drive' ? 0 : 1; driveG.gain.value = t === 'drive' ? 1 : 0; }
    const hz = m => 440 * Math.pow(2, (m - 69) / 12);
    function ks(m) {
      if (cache[m]) return cache[m];
      const sr = ctx.sampleRate, f = hz(m), N = Math.max(2, Math.round(sr / f)), len = Math.floor(sr * 2.2);
      const b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), g = Math.pow(0.001, 1 / (f * 2.4));
      let prev = 0;
      for (let i = 0; i < N; i++) { prev = 0.55 * prev + 0.45 * (Math.random() * 2 - 1); d[i] = prev; }
      for (let i = N; i < len; i++) d[i] = g * 0.5 * (d[i - N] + (i - N - 1 >= 0 ? d[i - N - 1] : 0));
      let pk = 0; for (let i = 0; i < Math.min(len, N * 3); i++) pk = Math.max(pk, Math.abs(d[i]));
      if (pk > 0) for (let i = 0; i < len; i++) d[i] /= pk;
      cache[m] = b; return b;
    }
    function pluck(m, t, dur, vel) {
      if (!init()) return;
      const s = ctx.createBufferSource(); s.buffer = ks(m);
      const g = ctx.createGain(), D = dur || 1.4;
      g.gain.setValueAtTime(vel == null ? 0.3 : vel, t); g.gain.setTargetAtTime(0, t + D, 0.08);
      s.connect(g); g.connect(bus); s.start(t); s.stop(t + D + 0.6);
      srcs.push(s); s.onended = () => { const k = srcs.indexOf(s); if (k >= 0) srcs.splice(k, 1); };
    }
    const now = () => { init(); return ctx ? ctx.currentTime + 0.06 : 0; };
    function drone(m) {
      if (!init()) return; stopDrone();
      const g = ctx.createGain(); g.gain.value = 0;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 720; lp.Q.value = 0.5;
      const os = [[m, 'sawtooth', 0], [m + 7, 'sawtooth', 5], [m - 12, 'triangle', 0], [m + 12, 'sine', 0]].map(o => { const x = ctx.createOscillator(); x.type = o[1]; x.frequency.value = hz(o[0]); x.detune.value = o[2]; x.connect(lp); x.start(); return x; });
      lp.connect(g); g.connect(out); g.gain.setTargetAtTime(0.045, ctx.currentTime, 0.25);
      droneN = { g: g, os: os };
    }
    function stopDrone() { if (!droneN || !ctx) return; const d = droneN; droneN = null; d.g.gain.setTargetAtTime(0, ctx.currentTime, 0.12); setTimeout(() => d.os.forEach(o => { try { o.stop(); } catch (e) {} }), 900); }
    function stop() { timers.forEach(clearTimeout); timers = []; srcs.slice().forEach(s => { try { s.stop(); } catch (e) {} }); srcs = []; stopDrone(); if (window.GRB) window.GRB.stop(); }
    const at = (ms, fn) => timers.push(setTimeout(fn, Math.max(0, ms)));
    function strum(ms, t, vel, gap) { ms.forEach((m, i) => pluck(m, t + i * (gap || 0.024), 1.9, vel || 0.2)); }
    const io = () => (ctx ? { ctx, out } : null);
    if (window.GRB && window.GRB.onStop) window.GRB.onStop(stop);
    return { init, tone, pluck, now, drone, stopDrone, stop, at, strum, io };
  })();
  const mel = root => 50 + G.mod(root.pc - 2, 12);
  /* what the ▶ buttons play over (js/backing.js): nothing, a drone, or the home chord of the scale being played */
  const home = (mode, root) => window.GRB ? window.GRB.fromMode(G, mode, root, false) : null;
  function backing(t0, dur, auto) { if (window.GRB) window.GRB.under(t0, dur, auto, AU.io()); }
  function scaleSeq(mode, base) {
    const up = G.sems(mode).map(x => base + x).concat([base + 12]);
    const down = (mode.down ? mode.down.map(d => G.SEMI[d]) : G.sems(mode)).map(x => base + x).reverse();
    return up.concat(down);
  }
  function playScale(mode, root) {
    AU.stop(); if (!AU.init()) return;
    const base = mel(root);
    const t = AU.now() + 0.35, step = 0.26, seq = scaleSeq(mode, base);
    seq.forEach((m, i) => AU.pluck(m, t + i * step, 0.5, 0.33));
    backing(t - 0.3, seq.length * step + 1.4, home(mode, root));
  }
  /* the shape drawn in the atlas (first guitar), up and back */
  function playShape() {
    const m = G.MODE[S.mode], root = ROOT(), I = insts()[0], t = I.t.strings;
    let nb = S.view === 'n3' ? G.npsBox(m, root, t, S.pos, 3) : S.view === 'n4' ? (G.cellBox(m, root, t) || G.npsBox(m, root, t, 1, 3)) : G.posBox(m, root, t, S.pos);
    if (S.view !== 'n4') nb = nb.concat(altNotes(m, root, t, nb));
    const ms = Array.from(new Set(nb.map(n => n.midi))).sort((a, b) => a - b);
    if (!ms.length) return;
    AU.stop(); if (!AU.init()) return;
    const seq = ms.concat(ms.slice(0, -1).reverse()), t0 = AU.now() + 0.35, step = 0.22;
    seq.forEach((x, i) => AU.pluck(x, t0 + i * step, 0.45, 0.33));
    backing(t0 - 0.3, seq.length * step + 1.2, home(m, root));
  }
  /* the mode over its own chords (tonic and signature chord), twice; your loop stays as it is */
  function overVamp() {
    const L = window.GRL; if (!L) return;
    const pr = L.presets(L.key().H), v = pr.find(p => p.id === 'vamp') || pr[0]; if (!v) return;
    L.play({ slots: v.slots, listen: 'one', line: 'scale', passes: 2, label: 'Vamp' });
  }
  /* the mode over your loop from the Auditioner */
  function overLoop() { const L = window.GRL; if (!L) return; if (!L.play({ listen: 'one', line: 'scale', label: 'Your loop' })) app.go('auditioner'); }
  function strumChord(pcs, bassPc, t, dur, vel) {
    const bass = 40 + G.mod(bassPc - 4, 12), top = 52 + G.mod(pcs[0] - 4, 12);
    const ms = [bass].concat(pcs.map(p => top + G.mod(p - pcs[0], 12)));
    AU.strum(ms, t, vel || 0.2, 0.028);
    if (dur >= 1.6) AU.strum(ms.slice(1), t + dur / 2, (vel || 0.2) * 0.7, 0.02);
  }
  function playProg(str, bpm, beats, reps) {
    AU.stop(); if (!AU.init()) return;
    const cs = str.trim().split(/\s+/).map(c => { try { return G.parseChord(c); } catch (e) { return null; } }).filter(Boolean), dur = (beats || 4) * 60 / (bpm || 100), t = AU.now() + 0.15, R = reps || 2;
    for (let r = 0; r < R; r++) cs.forEach((c, i) => strumChord(c.iv.map(x => G.mod(c.pc + x, 12)), c.bass, t + (r * cs.length + i) * dur, dur));
  }

  /* ---------------- settings ---------------- */
  function seg(id, key, opts) {
    const el = $(id); if (!el) return;
    el.innerHTML = opts.map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${S[key] === o[0]}">${o[1]}</button>`).join('');
    el.onclick = e => { const b = e.target.closest('button'); if (!b) return; S[key] = b.dataset.v; save(); if (key === 'tone') AU.tone(S.tone); seg(id, key, opts); renderAll(); };
  }
  function renderSettings() {
    seg('#setShow', 'show', [['one', 'This guitar'], ['both', 'Both guitars']]);
    seg('#setLab', 'lab', [['deg', 'Degrees'], ['note', 'Notes']]);
    seg('#setTone', 'tone', [['clean', 'Clean'], ['drive', 'Driven']]);
  }

  /* ---------------- hero: the ladder ---------------- */
  const heroInst = () => S.inst === 'six' ? { k: S.six, t: G.TUN[S.six] } : { k: S.seven, t: G.TUN[S.seven] };
  /* each scale outside the ladder, and the ladder mode it is one fret from */
  const NUDGE = [['harmonic-minor', 'aeolian'], ['phrygian-dominant', 'phrygian'], ['dorian-s4', 'dorian'], ['lydian-s2', 'lydian'], ['locrian-n6', 'locrian'], ['ionian-s5', 'ionian'], ['ultralocrian', 'altered'],
    ['melodic-minor', 'dorian'], ['lydian-dominant', 'mixolydian'], ['mixolydian-b6', 'aeolian'], ['altered', 'locrian'], ['dorian-b2', 'dorian'], ['lydian-aug', 'lydian'], ['locrian-n2', 'locrian'],
    ['harmonic-major', 'ionian'], ['dorian-b5', 'dorian'], ['phrygian-b4', 'phrygian'], ['lydian-b3', 'lydian'], ['mixolydian-b2', 'mixolydian'], ['lydian-aug-s2', 'lydian-s2'], ['locrian-bb7', 'locrian']];
  const BASE = {}; NUDGE.forEach(x => { BASE[x[0]] = x[1]; });
  const ladderOf = id => { let x = id, k = 0; while (x && G.LADDER.indexOf(x) < 0 && k++ < 4) x = BASE[x]; return x && G.LADDER.indexOf(x) >= 0 ? x : null; };
  const rungOf = id => { const b = ladderOf(id); return b ? G.LADDER.indexOf(b) : 4; };
  function renderHero() {
    const I = heroInst(), tun = I.t.strings, root = ROOT();
    const id = S.walk != null ? G.LADDER[S.walk] : S.mode, m = G.MODE[id];
    const pid = S.walk != null ? G.LADDER[S.walkPrev] : (S.prevMode && G.MODE[S.prevMode] ? S.prevMode : id), p = G.MODE[pid];
    const same = p && p.deg.length === m.deg.length;
    const nb = G.npsBox(m, root, tun, 1, 3), pb = same ? G.npsBox(p, root, tun, 1, 3) : [], ch = same ? G.diff(m, p) : [];
    const notes = nb.map(n => ({ s: n.s, f: n.f, label: lab(root, n.d), cls: role(m, n.d), midi: n.midi, ring: ch.indexOf(n.idx) >= 0 ? 'moved' : null }));
    const ghosts = pb.filter(n => ch.indexOf(n.idx) >= 0).map(n => ({ s: n.s, f: n.f, ghost: true }));
    const w = win(nb, ghosts.map(g => g.f));
    mount($('#heroFig'), v => G.fretboardSVG({ tun, notes: ghosts.concat(notes), from: w[0], to: w[1], vertical: v, sg: v ? 40 : 30, fw: v ? 46 : 60, aria: `${root.n} ${m.name} on ${instLabel(I)}, three notes per string` }));
    $('#heroInst').textContent = instLabel(I) + ' · three notes per string from the root';
    $('#rungName').textContent = root.n + ' ' + m.name;
    const moveTxt = (from, to, idx) => idx.map(i => { const a = G.SEMI[from.deg[i]], b = G.SEMI[to.deg[i]]; return G.pretty(from.deg[i]) + ' → ' + G.pretty(to.deg[i]) + ' (' + (Math.abs(b - a) === 1 ? 'one fret ' : Math.abs(b - a) + ' frets ') + (b > a ? 'up)' : 'down)'); }).join(', ');
    let mv;
    if (ch.length) mv = 'From ' + p.name + ': ' + moveTxt(p, m, ch);
    else if (G.LADDER.indexOf(id) >= 0) mv = 'Step up to brighten, down to darken.';
    else if (BASE[id] && G.MODE[BASE[id]].deg.length === m.deg.length) mv = m.name + ' = ' + G.MODE[BASE[id]].name + ' with ' + moveTxt(G.MODE[BASE[id]], m, G.diff(m, G.MODE[BASE[id]])) + '. The ladder steps from ' + G.MODE[ladderOf(id)].name + '.';
    else mv = 'Outside the major-scale family; the ladder steps from Aeolian.';
    $('#rungMove').textContent = mv;
    const fl = m.deg.filter((d, i) => G.SEMI[d] < MAJ[i]), sh = m.deg.filter((d, i) => G.SEMI[d] > MAJ[i]);
    $('#rungMeta').textContent = (sh.length ? 'Raised against major: ' + sh.map(G.pretty).join(', ') : fl.length ? 'Flattened against major: ' + fl.map(G.pretty).join(', ') : 'The major scale itself') + ' · tell: ' + m.tell.map(G.pretty).join(' + ');
    const rg = S.walk != null ? S.walk : rungOf(id), onLadder = S.walk != null || G.LADDER.indexOf(id) >= 0;
    $('#rung').value = rg;
    $$('#rungTicks button').forEach((b, i) => b.setAttribute('aria-pressed', onLadder && i === rg));
  }
  /* a step on the ladder changes the app's scale (and so every tab) */
  function setRung(k) { k = Math.max(0, Math.min(6, k)); const id = G.LADDER[k]; if (id === S.mode) return; app.set({ mode: id }); }
  /* a demo: the seven ladder modes in turn over their home chords; the app's scale doesn't change */
  function walkLadder() {
    AU.stop(); if (!AU.init()) return;
    if (window.GRB) window.GRB.playing('Ladder walk');
    const root = ROOT(), base = mel(root);
    const lead = 0.3, step = 0.19, per = 15 * step + 0.55, t0 = AU.now() + lead;
    backing(t0 - 0.25, 7 * per + 0.8, G.LADDER.map((id, k) => ({ t: k * per, d: per + (k === 6 ? 1 : 0), c: home(G.MODE[id], root) })));
    G.LADDER.forEach((id, k) => {
      scaleSeq(G.MODE[id], base).forEach((m, i) => AU.pluck(m, t0 + k * per + i * step, 0.38, 0.32));
      AU.at((lead + k * per) * 1000, () => { S.walkPrev = k ? k - 1 : 0; S.walk = k; renderHero(); });
    });
    AU.at((lead + 7 * per + 0.6) * 1000, () => { S.walk = null; renderHero(); if (window.GRB) window.GRB.playing(null); });
  }
  if (window.GRB) window.GRB.onStop(() => { if (S.walk != null) { S.walk = null; renderHero(); } });

  /* ---------------- chapter II ---------------- */
  function renderLadderTable() {
    const root = ROOT();
    let h = '<table class="ladder"><thead><tr><th>Mode</th>' + [1, 2, 3, 4, 5, 6, 7].map(n => `<th>${n}</th>`).join('') + '<th>Moved</th></tr></thead><tbody>';
    G.LADDER.forEach((id, r) => {
      const m = G.MODE[id], prev = r ? G.MODE[G.LADDER[r - 1]] : null, ch = prev ? G.diff(prev, m) : [];
      h += `<tr${id === 'aeolian' ? ' class="base"' : ''}><th scope="row">${m.name}${id === 'aeolian' ? ' <small>natural minor</small>' : ''}</th>` + m.deg.map((d, i) => `<td class="${ch.indexOf(i) >= 0 ? 'mv' : ''}${m.tell.indexOf(d) >= 0 ? ' tl' : ''}"><b>${degLab(d)}</b><i>${G.spell(root, d)}</i></td>`).join('') + `<td class="mvt">${prev ? G.pretty(prev.deg[ch[0]]) + '→' + G.pretty(m.deg[ch[0]]) : 'start'}</td></tr>`;
    });
    $('#ladderTable').innerHTML = h + '</tbody></table>';
    const nb = [['harmonic-minor', 'aeolian'], ['phrygian-dominant', 'phrygian'], ['dorian-s4', 'dorian'], ['lydian-s2', 'lydian'], ['locrian-n6', 'locrian'], ['ionian-s5', 'ionian'], ['ultralocrian', 'altered'],
      ['melodic-minor', 'dorian'], ['lydian-dominant', 'mixolydian'], ['mixolydian-b6', 'aeolian'], ['altered', 'locrian'], ['dorian-b2', 'dorian'], ['lydian-aug', 'lydian'], ['locrian-n2', 'locrian'],
      ['harmonic-major', 'ionian'], ['dorian-b5', 'dorian'], ['phrygian-b4', 'phrygian'], ['lydian-b3', 'lydian'], ['mixolydian-b2', 'mixolydian'], ['lydian-aug-s2', 'lydian-s2'], ['locrian-bb7', 'locrian']];
    $('#nudges').innerHTML = nb.map(([id, base]) => {
      const m = G.MODE[id], b = G.MODE[base], i = G.diff(m, b)[0], up = G.SEMI[m.deg[i]] > G.SEMI[b.deg[i]];
      return `<li><button type="button" class="nlink" data-mode="${id}">${m.name}</button><span class="eq">= ${b.name} with <b>${G.pretty(b.deg[i])} → ${G.pretty(m.deg[i])}</b> (one fret ${up ? 'up' : 'down'})</span><span class="fam">${G.FAM[m.fam].replace(' modes', '')}${G.LADDER.indexOf(base) < 0 ? ' · from ' + b.name : ''}</span></li>`;
    }).join('');
    let hx = '<table class="hexa stack"><thead><tr><th>Neighbours</th><th>They disagree on</th><th>Six-note scale</th><th>In ' + esc(root.n) + '</th></tr></thead><tbody>';
    for (let k = 1; k < 7; k++) {
      const a = G.MODE[G.LADDER[k - 1]], b = G.MODE[G.LADDER[k]], i = G.diff(a, b)[0], keep = a.deg.filter((_, j) => j !== i);
      hx += `<tr><td>${a.name} / ${b.name}</td><td>${G.pretty(a.deg[i])} vs ${G.pretty(b.deg[i])}</td><td class="mono">${keep.map(degLab).join(' ')}</td><td class="mono">${keep.map(d => G.spell(root, d)).join(' ')}</td></tr>`;
    }
    $('#hexTable').innerHTML = hx + '</tbody></table>';
  }

  /* ---------------- chapter III: atlas ---------------- */
  function renderChips() {
    $('#famTabs').innerHTML = Object.keys(G.FAM).map(f => `<button type="button" data-fam="${f}" aria-pressed="${S.fam === f}">${G.FAM[f]}</button>`).join('');
    $('#modeChips').innerHTML = G.MODES.filter(m => m.fam === S.fam).map(m => `<button type="button" data-mode="${m.id}" aria-pressed="${S.mode === m.id}">${m.name}</button>`).join('');
    const m = G.MODE[S.mode], six = m.deg.length === 6;
    if (six && S.view === 'n4') S.view = 'n3';
    const views = [['pos', 'Positions (traditional)'], ['n3', '3 per string'], ['n4', '4 per string'], ['neck', 'Full neck']].filter(v => !(six && v[0] === 'n4'));
    $('#viewTabs').innerHTML = views.map(v => `<button type="button" data-view="${v[0]}" aria-pressed="${S.view === v[0]}">${v[1]}</button>`).join('');
    const n = S.view === 'n3' ? m.deg.length : S.view === 'n4' ? 0 : 5;
    if (S.pos > (n || 1)) S.pos = 1;
    $('#posStep').innerHTML = n ? Array.from({ length: n }, (_, i) => `<button type="button" data-pos="${i + 1}" aria-pressed="${S.pos === i + 1}">${S.view === 'n3' ? 'From ' + degLab(m.deg[i]) : 'Pos ' + (i + 1)}</button>`).join('') : G.tetra(m) ? '<span class="hint">One cell: the lower tetrachord on the low string, the upper on the next string.</span>' : '<span class="hint">Four notes per string, each string starting a fret higher: the grip never changes, so learn one string and slide it.</span>';
  }
  function noteObjs(list, mode, root, extra) { return list.map(n => Object.assign({ s: n.s, f: n.f, label: lab(root, n.d), cls: role(mode, n.d), midi: n.midi }, extra ? extra(n) : {})); }
  /* classical melodic minor: the descending notes (♭6, ♭7) drawn hollow beside the ascending box */
  function altNotes(m, root, t, notes, wide) {
    if (!m.alt) return [];
    const pcs = m.alt.map(d => G.mod(root.pc + G.SEMI[d], 12)), have = {}, by = {}, out = [];
    notes.forEach(n => { have[n.s + ':' + n.f] = 1; const r = by[n.s] || (by[n.s] = [99, -1]); r[0] = Math.min(r[0], n.f); r[1] = Math.max(r[1], n.f); });
    Object.keys(by).forEach(k => {
      const si = +k, a = wide ? 0 : Math.max(0, by[k][0] - 1), z = wide ? 24 : Math.min(24, by[k][1] + 1);
      for (let f = a; f <= z; f++) { const j = pcs.indexOf(G.mod(t[si] + f, 12)); if (j >= 0 && !have[si + ':' + f]) out.push({ s: si, f, d: m.alt[j], midi: t[si] + f }); }
    });
    return out;
  }
  function atlasFigs() {
    const m = G.MODE[S.mode], root = ROOT();
    let html = '';
    insts().forEach((I, k) => {
      const t = I.t.strings;
      if (S.view === 'pos') {
        const nb = G.posBox(m, root, t, S.pos);
        html += `<figure class="fbx"><figcaption><b>${instLabel(I)}</b> · position ${S.pos} · frets ${nb.window[0]}–${nb.window[1]}${m.fam === 'maj' ? ` · CAGED ${nb.shape} shape of ${G.parentName(m, root)}` : ''}</figcaption><div class="fig" id="af${k}"></div></figure>`;
      } else if (S.view === 'n3') {
        html += `<figure class="fbx"><figcaption><b>${instLabel(I)}</b> · three notes per string, starting on ${degLab(m.deg[S.pos - 1])}</figcaption><div class="fig" id="af${k}"></div></figure>`;
      } else if (S.view === 'n4') {
        const tt = G.tetra(m);
        html += tt ? `<figure class="fbx"><figcaption><b>${instLabel(I)}</b> · two-string octave: ${tt.loName} cell (${tt.loTxt}) + ${tt.hiName} cell (${tt.hiTxt})</figcaption><div class="fig cell" id="af${k}"></div><div class="scroll wide"><div class="fig" data-fixed id="ac${k}"></div></div><p class="cap">The same cell chained up the neck, four notes per string.</p></figure>`
          : `<figure class="fbx"><figcaption><b>${instLabel(I)}</b> · four notes per string, chained up the neck</figcaption><div class="scroll wide"><div class="fig" data-fixed id="ac${k}"></div></div></figure>`;
      } else {
        html += `<figure class="fbx"><figcaption><b>${instLabel(I)}</b> · every ${esc(m.name)} note to fret 24; position ${S.pos} lit</figcaption><div class="scroll wide"><div class="fig" data-fixed id="af${k}"></div></div></figure>`;
      }
    });
    $('#atlasFigs').innerHTML = html;
    insts().forEach((I, k) => {
      const t = I.t.strings, el = $('#af' + k), aria = `${root.n} ${m.name}, ${instLabel(I)}`;
      if (S.view === 'pos') {
        const nb0 = G.posBox(m, root, t, S.pos), nb = nb0.concat(altNotes(m, root, t, nb0)), w = win(nb);
        mount(el, v => G.fretboardSVG({ tun: t, notes: noteObjs(nb, m, root), from: w[0], to: w[1], vertical: v, aria }));
      } else if (S.view === 'n3') {
        const nb0 = G.npsBox(m, root, t, S.pos, 3), nb = nb0.concat(altNotes(m, root, t, nb0)), w = win(nb);
        mount(el, v => G.fretboardSVG({ tun: t, notes: noteObjs(nb, m, root), from: w[0], to: w[1], vertical: v, aria }));
      } else if (S.view === 'n4') {
        const c0 = G.cellBox(m, root, t);
        if (c0) {
          const c = c0.concat(altNotes(m, root, t, c0.filter(x => x.s < 2)).filter(x => x.s < 2)), w = win(c);
          mount(el, v => G.fretboardSVG({ tun: t, strings: [0, 1], notes: noteObjs(c, m, root, n => n.oct ? { label: S.lab === 'deg' ? 'R' : G.spell(root, '1') } : {}), from: w[0], to: w[1], vertical: v, sg: v ? 46 : 34, aria: aria + ', two-string octave cell' }));
        }
        const ch0 = G.npsBox(m, root, t, 1, 4), ch = ch0.concat(altNotes(m, root, t, ch0)), cw = win(ch), acel = $('#ac' + k);
        acel.style.minWidth = Math.round((cw[1] - cw[0] + 1) * 40 + 80) + 'px';
        mount(acel, () => G.fretboardSVG({ tun: t, notes: noteObjs(ch, m, root), from: cw[0], to: cw[1], fw: 40, aria: aria + ', four notes per string' }));
      } else {
        const pb = G.posBox(m, root, t, S.pos), key = {}; pb.forEach(n => { key[n.s + ':' + n.f] = 1; });
        const all = G.neckNotes(m, root, t), full = all.concat(altNotes(m, root, t, all, true));
        mount(el, () => G.fretboardSVG({ tun: t, notes: noteObjs(full, m, root, n => key[n.s + ':' + n.f] || m.alt && m.alt.indexOf(n.d) >= 0 ? {} : { dim: true }), from: 0, to: 24, fw: 40, aria }));
      }
    });
  }
  function pedalChord(chord, I, root, mode) {
    const tun = I.t.strings, pf = G.mod(root.pc - tun[0], 12), v = G.triadVoicing(chord.pcs, tun, pf > 0 ? pf + 2 : 6);
    const frets = tun.map(() => null); frets[0] = pf; v.strings.forEach((si, k) => { frets[si] = v.fr[k]; });
    const labels = [], cls = [], midi = [];
    frets.forEach((f, si) => {
      if (f == null) { labels.push(null); cls.push(null); midi.push(null); return; }
      const pc = G.mod(tun[si] + f, 12), rel = G.mod(pc - root.pc, 12), d = mode.deg.filter(x => G.SEMI[x] === rel)[0];
      labels.push(S.lab === 'note' ? (d ? G.spell(root, d) : G.pcName(pc)) : d ? degLab(d) : G.relName(rel));
      cls.push(si === 0 ? 'root' : d && mode.tell.indexOf(d) >= 0 ? 'tell' : 'ct');
      midi.push(tun[si] + f);
    });
    return { frets, labels, cls, midi };
  }
  function chordFig(o, I, title, sub) {
    const ms = o.midi.filter(x => x != null);
    return `<figure class="chordfig" data-midis="${ms.join(',')}"><figcaption><b>${esc(title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</figcaption>${G.chordSVG({ tun: I.t.strings, frets: o.frets, labels: o.labels, cls: o.cls, midi: o.midi, aria: title })}</figure>`;
  }
  function renderAtlas() {
    renderChips();
    const m = G.MODE[S.mode], root = ROOT();
    $('#mName').textContent = root.n + ' ' + m.name;
    $('#mAka').textContent = m.aka;
    const toks = m.alt ? G.tokens(m) : m.deg;
    $('#mFormula').innerHTML = toks.map(d => { const isAlt = m.alt && m.alt.indexOf(d) >= 0; let c = d === '1' ? 'root' : isAlt ? 'alt' : m.tell.indexOf(d) >= 0 ? 'tell' : ''; if (m.rub.indexOf(d) >= 0) c += ' rub'; const arrow = m.alt ? (isAlt ? ' ↓' : m.tell.indexOf(d) >= 0 ? ' ↑' : '') : ''; return `<span class="pill ${c}"><b>${degLab(d)}${arrow}</b><i>${esc(G.spell(root, d))}</i></span>`; }).join('');
    const par = G.parentName(m, root);
    $('#mParent').textContent = m.fam === 'ex' ? `${par.charAt(0).toUpperCase() + par.slice(1)} · ${m.nudge}` : `Same notes as ${par} · ${m.nudge}`;
    $('#mSound').textContent = m.sound;
    $('#mTheory').textContent = m.theory; $('#mGuitar').textContent = m.guitar; $('#mUse').textContent = m.use;
    $('#mLinks').innerHTML = app.link('pentatonics', `${m.name} grown from its pentatonic`) + app.link('triads', 'Its triads up the neck') +
      app.link('arpeggios', 'Its arpeggios', { scale: true }) + app.link('sequences', 'Run sequences through it') + app.link('auditioner', 'Load its vamp in the Auditioner', { preset: 'vamp', replace: true });
    $('#mTell').innerHTML = `<b>Tell:</b> ${m.tell.map(d => `${G.pretty(d)} (${esc(G.spell(root, d))})`).join(' + ')} · <b>Rub:</b> ${m.rub.length ? m.rub.map(d => `${G.pretty(d)} (${esc(G.spell(root, d))})`).join(', ') : 'none over the tonic chord'}`;
    atlasFigs();
    const ch = G.chordsOf(m, root);
    const rowsHTML = list => '<table class="chordrow"><tbody><tr>' + list.map(c => `<td class="${c.sig && c.dir !== 'down' ? 'sig' : ''}"><span class="num">${c.num}</span><b>${esc(c.tri)}</b><i>${esc(c.sev)}</i></td>`).join('') + '</tr></tbody></table>';
    $('#mChords').innerHTML = m.down ? `<p class="cap"><b>Going up</b> (melodic minor)</p>${rowsHTML(ch)}<p class="cap"><b>Coming down</b> (natural minor)</p>${rowsHTML(G.chordsOf(m, root, 'down'))}` : rowsHTML(ch);
    const tonic = ch[0], sigs = ch.filter(c => c.sig);
    let sh = '';
    insts().forEach(I => {
      sh += `<div class="movegrp"><p class="cap"><b>${instLabel(I)}</b> · pedal on the low string, triads on the top three</p><div class="chordgrid">`;
      [tonic].concat(sigs).forEach(c => { sh += chordFig(pedalChord(c, I, root, m), I, `${c.tri} over ${root.n}`, c.num); });
      sh += '</div></div>';
    });
    $('#mMove').innerHTML = sh;
    $('#mMovePlay').dataset.prog = [tonic].concat(sigs).concat([tonic]).map(c => c.tri.replace('°', 'dim').replace('+', 'aug') + '/' + root.n.replace('♯', '#').replace('♭', 'b')).join(' ');
    $('#mEx').innerHTML = m.ex.length ? app.link('studies', `Where you hear ${m.name}: ${m.ex.length} example${m.ex.length > 1 ? 's' : ''} in Studies`, { study: 'songs-by-mode' }) : '';
  }
  function renderQuick() {
    const root = ROOT();
    let h = '<table class="quick stack"><thead><tr><th>Mode</th><th>Formula</th><th>One fret from</th><th>Tell</th><th>Rub</th><th>Signature chord in ' + esc(root.n) + '</th><th>Two-string cells</th></tr></thead><tbody>';
    G.MODES.forEach(m => {
      const ch = G.chordsOf(m, root).filter(c => c.sig), tt = G.tetra(m);
      const form = m.down ? m.deg.map(degLab).join(' ') + ' ↑ · ' + m.down.slice().reverse().map(degLab).join(' ') + ' ↓' : m.deg.map(degLab).join(' ');
      h += `<tr><td><button type="button" class="nlink" data-mode="${m.id}">${m.name}</button></td><td class="mono">${form}</td><td>${esc(m.nudge)}</td><td>${m.tell.map(G.pretty).join(' + ')}</td><td>${m.rub.length ? m.rub.map(G.pretty).join(', ') : '–'}</td><td>${ch.map(c => c.num + ' ' + esc(c.tri)).join(', ')}</td><td>${tt ? tt.loName + ' + ' + tt.hiName : m.deg.length === 6 ? '3 per string' : '4 per string, repeating'}</td></tr>`;
    });
    $('#quickTable').innerHTML = h + '</tbody></table>';
  }


  /* ---------------- chapter III+: outside the four families ---------------- */
  const UD = [
    { id: 'scale', title: 'The scale itself', why: 'Up with the 6 and 7 raised, down through natural minor.', off: [0, 2, 3, 5, 7, 9, 11, 12, 10, 8, 7, 5, 3, 2, 0], ch: r => [r.n + 'm'] },
    { id: 'v-up', title: 'Over V, climbing into the root', why: 'The raised 6 and 7 lead up a half step into the root.', off: [7, 9, 11, 12], ch: r => [G.spell(r, '5') + '7', r.n + 'm'] },
    { id: 'i-down', title: 'Over i, falling to the 5th', why: 'Going down, the line takes ♭7 and ♭6: natural minor.', off: [12, 10, 8, 7], ch: r => [r.n + 'm'] },
    { id: 'v-down', title: 'Over V, falling: keep the raised 7', why: 'The chord beats the direction rule: G♯-type 7 is V\'s 3rd, so it stays even on the way down.', off: [12, 11, 8, 7], ch: r => [G.spell(r, '5') + '7'] },
    { id: 'iv-up', title: 'Over iv, climbing: keep the ♭6', why: 'The ♭6 is iv\'s 3rd, so it stays even on the way up.', off: [5, 7, 8, 10, 12], ch: r => [G.spell(r, '4') + 'm'] }
  ];
  const UDTOK = { 0: '1', 2: '2', 3: 'b3', 5: '4', 7: '5', 8: 'b6', 9: '6', 10: 'b7', 11: '7' };
  /* put a line inside the same five-fret box as the diagram above it (position 1), no open strings */
  function placeLine(offsets, t, root) {
    const b = t.length - 6, m = G.MODE['melodic-classical'], w0 = G.posBox(m, root, t, 1).window[0];
    const roots = []; for (let s = b; s < t.length; s++) for (let f = 1; f <= 24; f++) if (G.mod(t[s] + f - root.pc, 12) === 0) roots.push(t[s] + f);
    const wins = [w0, w0 + 1, w0 - 1, w0 + 2, w0 - 2].filter(w => w >= 1 && w <= 20);
    for (let w = 1; w <= 20; w++) if (wins.indexOf(w) < 0) wins.push(w);
    const spot = (p, w) => { const c = []; for (let s = b; s < t.length; s++) { const f = p - t[s]; if (f >= w && f <= w + 4) c.push({ s, f, midi: p }); } return c; };
    for (const w of wins) for (const base of roots.slice().sort((x, y) => x - y)) {
      const ps = offsets.map(o => base + o);
      if (!ps.every(p => spot(p, w).length)) continue;
      let prev = null;
      return ps.map((p, i) => {
        const cands = spot(p, w), up = i === 0 || p >= ps[i - 1];
        cands.sort((x, y) => prev ? (Math.abs(x.s - prev.s) - Math.abs(y.s - prev.s)) || (up ? x.s - y.s : y.s - x.s) : x.s - y.s);
        prev = cands[0]; return Object.assign({ o: offsets[i] }, cands[0]);
      });
    }
    return null;
  }
  function lineTabSVG(notes, t, names) {
    const n = t.length, CW = 26, L = 22, T = 30, SG = 13, W = L + 12 + notes.length * CW, H = T + (n - 1) * SG + 10, y = s => T + (n - 1 - s) * SG;
    const o = [`<svg class="tabsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Tab">`];
    for (let s = 0; s < n; s++) o.push(`<line class="tl" x1="${L}" y1="${y(s)}" x2="${W - 4}" y2="${y(s)}"/><text class="tn" x="${L - 5}" y="${y(s) + 3.5}">${esc(names[s])}</text>`);
    o.push(`<line class="tb" x1="${L}" y1="${y(n - 1)}" x2="${L}" y2="${y(0)}"/><line class="tb" x1="${W - 4}" y1="${y(n - 1)}" x2="${W - 4}" y2="${y(0)}"/>`);
    notes.forEach((nt, i) => {
      const x = L + 12 + i * CW + CW / 2, d = UDTOK[G.mod(nt.o, 12)], moved = d === '6' || d === '7' || d === 'b6' || d === 'b7';
      o.push(`<text class="td${moved ? (d === '6' || d === '7' ? ' up' : ' dn') : ''}" x="${x}" y="13">${d === '1' ? 'R' : esc(G.pretty(d))}</text>`);
      o.push(`<rect class="tbg" x="${x - 7}" y="${y(nt.s) - 6}" width="14" height="12"/><text class="tf${moved ? (d === '6' || d === '7' ? ' up' : ' dn') : ''}" x="${x}" y="${y(nt.s) + 4}">${nt.f}</text>`);
    });
    o.push('</svg>');
    return o.join('');
  }
  const UDPLAY = {};
  function renderUpDown() {
    const root = ROOT(), m = G.MODE['melodic-classical'];
    let boxes = '';
    insts().forEach((I, k) => { boxes += `<figure class="fbx"><figcaption><b>${instLabel(I)}</b> · ${esc(root.n)} minor, position 1: solid 6 and 7 for going up, hollow ♭6 and ♭7 for coming down</figcaption><div class="fig" id="ud${k}"></div></figure>`; });
    $('#udBoxes').innerHTML = boxes;
    insts().forEach((I, k) => {
      const t = I.t.strings, nb0 = G.posBox(m, root, t, 1), nb = nb0.concat(altNotes(m, root, t, nb0)), w = win(nb);
      mount($('#ud' + k), v => G.fretboardSVG({ tun: t, notes: noteObjs(nb, m, root), from: w[0], to: w[1], vertical: v, aria: `${root.n} melodic minor up and down, ${instLabel(I)}` }));
    });
    $('#udLines').innerHTML = UD.map(L => {
      const chords = L.ch(root), tabs = insts().map(I => { const nts = placeLine(L.off, I.t.strings, root); if (!nts) return ''; UDPLAY[L.id + ':' + I.k] = nts.map(x => x.midi); return `<div class="scroll"><div class="tabcap">${esc(instLabel(I))}</div>${lineTabSVG(nts, I.t.strings, I.t.names)}</div>`; }).join('');
      const k0 = insts()[0].k;
      return `<article class="card udl"><h4>${esc(L.title)} <span class="ctx">${chords.map(esc).join(' → ')}</span></h4><p>${esc(L.why.replace('G♯-type 7', 'the 7 (' + G.spell(root, '7') + ')'))}</p>${tabs}<div class="btns"><button type="button" class="btn" data-line="${L.id}:${k0}" data-chords="${esc(chords.join(' '))}">▶ Play</button></div></article>`;
    }).join('');
  }
  function playLine(key, chords) {
    const ms = UDPLAY[key]; if (!ms) return;
    AU.stop(); if (!AU.init()) return;
    const t0 = AU.now() + 0.1, step = 0.3;
    const cs = chords.split(' ').map(c => { try { return G.parseChord(c.replace(/♯/g, '#').replace(/♭/g, 'b')); } catch (e) { return null; } }).filter(Boolean);
    const per = Math.ceil(ms.length / Math.max(1, cs.length));
    cs.forEach((c, i) => strumChord(c.iv.map(x => G.mod(c.pc + x, 12)), c.bass, t0 + i * per * step, per * step, 0.16));
    ms.forEach((mm, i) => AU.pluck(mm + 12 * 0, t0 + i * step, 0.5, 0.36));
  }

  /* ---------------- chapter IV: chord lab ---------------- */
  function shapeName(sh, root) { return sh.name === 'quartal' ? root.n + ' quartal' : root.n + sh.name; }
  function renderChordLab() {
    const root = ROOT(), groups = [['drone', 'Drone and metal grips'], ['minor', 'Minor colours'], ['major', 'Major colours'], ['dom', 'Dominant colours']];
    let h = '';
    groups.forEach(([g, title]) => {
      h += `<h3 class="grp">${title}</h3><div class="shapegrid">`;
      G.SHAPES.filter(s => s.grp === g).forEach(sh => {
        h += `<article class="shape"><header><b>${esc(shapeName(sh, root))}</b>${sh.note ? `<span>${esc(sh.note)}</span>` : ''}</header><div class="pair">`;
        insts().forEach(I => {
          const seven = I.t.strings.length === 7, v = G.realize(sh, I.t.strings, root.pc, seven), tun = I.t.strings;
          const labels = v.labels.map(l => l == null ? null : S.lab === 'note' ? spellLab(root, l) : l);
          const cls = v.labels.map(l => l == null ? null : l === 'R' ? 'root' : COLOUR.indexOf(l) >= 0 ? 'tell' : 'ct');
          const midi = v.frets.map((f, si) => f == null ? null : tun[si] + f);
          const sub = (seven ? (sh.rs === 0 ? 'root on 7th' : 'root on 6th') : (sh.rs === 0 ? 'root on 6th' : 'root on 5th')) + (v.span >= 4 ? ' · stretch' : '');
          h += chordFig({ frets: v.frets, labels, cls, midi }, I, I.t.inst + ' · ' + I.t.name, sub);
        });
        h += '</div></article>';
      });
      h += '</div>';
    });
    $('#chordLab').innerHTML = h;
    /* the grips assume the low string a 4th under the 5th string; a dropped low string is fretted two higher to keep them */
    const six = G.TUN[S.six], e = six.strings[1] - 5, off = e - six.strings[0], en = G.pcName(e);
    const OPEN = [
      ['m11', 'all open', [0, 0, 0, 0, 0, 0], ['R', '11', '♭7', '♭3', '5', 'R']],
      ['m11', '"So What" voicing, strings 6–2', [0, 0, 0, 0, 0, null], ['R', '11', '♭7', '♭3', '5', null]],
      ['m11', 'with the 9 on top', [0, 0, 0, 0, 0, 2], ['R', '11', '♭7', '♭3', '5', '9']],
      ['m9', '= ' + G.pcName(e + 3) + 'maj7/' + en, [0, null, 5, 4, 3, 2], ['R', null, '♭3', '5', '♭7', '9']],
      ['m(add9)', 'open-string grip', [0, 2, 4, 0, 0, 0], ['R', '5', '9', '♭3', '5', 'R']]
    ];
    let o = `<p class="cap"><b>6-string · ${six.name}</b> · names follow your tuning${off ? ` · the dropped low string is fretted at ${off} to keep each grip` : ''}</p><div class="chordgrid">`;
    const oRoot = G.ROOTS[G.mod(e, 12)];
    OPEN.forEach(([q, sub, fr0, lb]) => {
      const fr = fr0.map((f, si) => f == null ? null : si === 0 ? f + off : f);
      const labels = lb.map(l => l == null ? null : S.lab === 'note' ? spellLab(oRoot, l) : l);
      const cls = lb.map(l => l == null ? null : l === 'R' ? 'root' : COLOUR.indexOf(l) >= 0 ? 'tell' : 'ct');
      o += chordFig({ frets: fr, labels, cls, midi: fr.map((f, si) => f == null ? null : six.strings[si] + f) }, { t: six }, en + q, sub);
    });
    const sev = G.TUN[S.seven], sl = sev.strings.map(x => G.mod(x - 40, 12)), map7 = ['R', '♭2', '2', '♭3', '3', '11', '♯11', '5', '♭6', '6', '♭7', '7'];
    o += '</div>';
    o += `<p class="cap"><b>7-string · ${sev.name}</b> · the top six still spell Em11; the 7th string adds ${sev.strings[0] === 35 ? 'its 5th (B) underneath' : 'its 11th (A) underneath'}</p><div class="chordgrid">`;
    const f7 = [0, 0, 0, 0, 0, 0, 0];
    o += chordFig({ frets: f7, labels: sl.map(x => S.lab === 'note' ? spellLab(G.ROOTS[4], map7[x]) : map7[x]), cls: sl.map(x => x === 0 ? 'root' : [2, 5, 6, 9].indexOf(x) >= 0 ? 'tell' : 'ct'), midi: sev.strings.slice() }, { t: sev }, 'Em11/' + G.pcName(sev.strings[0]), 'all open');
    o += '</div>';
    $('#openChords').innerHTML = o;
  }

  /* ---------------- chapter V: pairs ---------------- */
  function renderPairs() {
    $('#pairChips').innerHTML = G.PAIRS.map(p => `<button type="button" data-pair="${p.id}" aria-pressed="${S.pair === p.id}">${esc(p.name)}</button>`).join('');
    const p = G.PAIRS.find(x => x.id === S.pair) || G.PAIRS[0], root = ROOT(), info = G.pairInfo(p, root);
    info.aName = G.spell(root, p.a); info.bName = G.spell(root, p.b) + (p.bq === 'min' ? 'm' : '');
    const all = Array.from({ length: 12 }, (_, i) => i), inSet = info.rel;
    $('#pairHead').innerHTML = `<b>${esc(info.aName)} + ${esc(info.bName)}</b> over ${esc(root.n)}${p.ctx === 'dom' ? '7' : p.ctx === 'minor' ? ' (minor)' : ''} · you hear <b>${esc(p.hear)}</b> · missing: <b>${esc(p.miss)}</b>`;
    $('#pairNote').textContent = p.note;
    $('#pairPills').innerHTML = all.filter(x => inSet.indexOf(x) >= 0).map(x => `<span class="pill ${info.A.indexOf(G.mod(root.pc + x, 12)) >= 0 ? 'ta' : 'tb'}"><b>${G.relName(x, p.ctx)}</b><i>${esc(spellCtx(root, G.relName(x, p.ctx), p.ctx))}</i></span>`).join('');
    let h = '';
    insts().forEach((I, k) => { h += `<figure class="fbx"><figcaption><b>${instLabel(I)}</b> · top three strings · <span class="ka">${esc(info.aName)}</span> then <span class="kb">${esc(info.bName)}</span></figcaption><div class="fig" id="pf${k}"></div></figure>`; });
    $('#pairFigs').innerHTML = h;
    insts().forEach((I, k) => {
      const t = I.t.strings, n = t.length, va = G.triadVoicing(info.A, t, 7), avg = (va.fr[0] + va.fr[1] + va.fr[2]) / 3, vb = G.triadVoicing(info.B, t, avg + 2);
      const notes = [];
      [[va, 'ta', info.A], [vb, 'tb', info.B]].forEach(([v, c]) => v.strings.forEach((si, j) => { const f = v.fr[j], pc = G.mod(t[si] + f, 12); notes.push({ s: si, f, cls: c, midi: t[si] + f, label: S.lab === 'deg' ? G.relName(pc - root.pc, p.ctx) : spellCtx(root, G.relName(pc - root.pc, p.ctx), p.ctx) }); }));
      const fs = notes.map(x => x.f), from = Math.max(0, Math.min(...fs) - 1), to = Math.min(24, Math.max(...fs) + 1);
      mount($('#pf' + k), v => G.fretboardSVG({ tun: t, strings: [n - 3, n - 2, n - 1], notes, from, to: Math.max(to, from + 4), vertical: v, sg: v ? 46 : 34, aria: `${info.aName} and ${info.bName} triads on the top three strings` }));
    });
    let tb = `<table class="pairs stack"><thead><tr><th>Pair</th><th>In ${esc(root.n)}</th><th>You hear</th><th>Missing</th><th>Six notes</th></tr></thead><tbody>`;
    G.PAIRS.forEach(q => { const i = G.pairInfo(q, root); i.aName = G.spell(root, q.a); i.bName = G.spell(root, q.b) + (q.bq === 'min' ? 'm' : ''); tb += `<tr><td>${esc(q.name)}</td><td>${esc(i.aName)} + ${esc(i.bName)}</td><td>${esc(q.hear)}</td><td>${esc(q.miss)}</td><td class="mono">${i.rel.map(x => G.relName(x, q.ctx)).join(' ')}</td></tr>`; });
    $('#pairTable').innerHTML = tb + '</tbody></table>';
  }
  function playPair() {
    AU.stop(); if (!AU.init()) return;
    const p = G.PAIRS.find(x => x.id === S.pair), root = ROOT(), info = G.pairInfo(p, root), base = mel(root);
    const up = pcs => { const r = base + G.mod(pcs[0] - root.pc, 12); return [r, r + G.mod(pcs[1] - pcs[0], 12), r + G.mod(pcs[2] - pcs[0], 12), r + 12]; };
    const seq = [].concat(up(info.A), up(info.B), up(info.A).reverse(), up(info.B).reverse(), up(info.A), up(info.B));
    const t = AU.now() + 0.35;
    seq.forEach((m, i) => AU.pluck(m, t + i * 0.2, 0.36, 0.32));
    if (window.GRB) backing(t - 0.3, seq.length * 0.2 + 1.3, window.GRB.chord(root.pc, p.ctx === 'minor' ? [0, 3, 7] : p.ctx === 'dom' ? [0, 4, 7, 10] : [0, 4, 7], root.n + (p.ctx === 'minor' ? 'm' : p.ctx === 'dom' ? '7' : '')));
  }

  /* ---------------- events ---------------- */
  function renderAll() { renderHero(); renderLadderTable(); renderAtlas(); renderQuick(); renderUpDown(); renderChordLab(); renderPairs(); }
  /* the atlas's scale is the app's scale: picking one here changes it for every section */
  function pickMode(id, scroll) {
    if (id !== S.mode) app.set({ mode: id }); else renderAtlas();
    if (scroll) $('#atlas').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }
  root.addEventListener('click', e => {
    const t = e.target;
    const b = t.closest('button');
    if (b) {
      if (b.dataset.go) return;
      if (b.dataset.fam) { S.fam = b.dataset.fam; renderChips(); return; }
      if (b.dataset.mode) { pickMode(b.dataset.mode, b.classList.contains('nlink')); return; }
      if (b.dataset.view) { S.view = b.dataset.view; S.pos = 1; save(); renderAtlas(); return; }
      if (b.dataset.pos) { S.pos = +b.dataset.pos; renderAtlas(); return; }
      if (b.dataset.pair) { S.pair = b.dataset.pair; renderPairs(); return; }
      if (b.dataset.rung != null) { setRung(+b.dataset.rung); return; }
      const act = b.dataset.act;
      if (act === 'heroScale' || act === 'modeScale') { playScale(G.MODE[S.mode], ROOT()); return; }
      if (act === 'walk') { walkLadder(); return; }
      if (act === 'brighter') { setRung(rungOf(S.mode) - (G.LADDER.indexOf(S.mode) >= 0 ? 1 : 0)); return; }
      if (act === 'darker') { setRung(rungOf(S.mode) + (G.LADDER.indexOf(S.mode) >= 0 ? 1 : 0)); return; }
      if (act === 'shape') { playShape(); return; }
      if (act === 'vamp') { overVamp(); return; }
      if (act === 'myloop') { overLoop(); return; }
      if (act === 'pairPlay') { playPair(); return; }
      if (b.dataset.prog) { playProg(b.dataset.prog, +(b.dataset.bpm || 100), +(b.dataset.beats || 4), +(b.dataset.reps || 2)); return; }
      if (b.dataset.line) { playLine(b.dataset.line, b.dataset.chords || ''); return; }
      return;
    }
    const n = t.closest('[data-m]');
    if (n) { AU.init(); AU.pluck(+n.dataset.m, AU.now(), 1.3, 0.4); return; }
    const cf = t.closest('[data-midis]');
    if (cf && cf.dataset.midis) { AU.init(); AU.strum(cf.dataset.midis.split(',').map(Number), AU.now(), 0.24, 0.03); }
  });
  $('#rung').addEventListener('input', e => setRung(+e.target.value));
  document.addEventListener('keydown', e => {
    if (app.current() !== 'modes') return;
    if (e.target && e.target.closest && e.target.closest('input,select,textarea,button')) return;
    const hero = $('#top');
    if (!hero) return;
    const r = hero.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    if (e.key === 'ArrowLeft') { setRung(rungOf(S.mode) - 1); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setRung(rungOf(S.mode) + 1); e.preventDefault(); }
  });

  function labelStacks() { $$('table.stack').forEach(tb => { const hs = tb.rows[0] ? Array.prototype.map.call(tb.rows[0].cells, c => c.textContent) : []; $$('tbody td', tb).forEach(td => { if (!td.dataset.l) td.dataset.l = hs[td.cellIndex] || ''; }); }); }
  new MutationObserver(labelStacks).observe(root, { childList: true, subtree: true });
  let lastMode = S.mode, lastFamMode = S.mode;
  function render() {
    app.load(S, SHARE);
    if (S.mode !== lastMode) { S.prevMode = lastMode; lastMode = S.mode; }
    if (S.mode !== lastFamMode) { S.fam = G.MODE[S.mode].fam; lastFamMode = S.mode; }
    renderSettings(); renderAll(); labelStacks();
  }
  return { render, stop: () => AU.stop(), auto: () => ({ follow: true, short: 'home chord', unit: 'scale', text: 'In Modes, every ▶ plays over the home chord of the scale it plays.' }) };
});
