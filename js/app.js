/* Guitar Grimoire · the app: one page, one settings bar, sections you tab between.
   A section registers with GG.section(id, factory); the factory gets its root element and this API, and returns
   { render(), open(params), stop(), auto() }: render draws it for the current settings, open takes context passed from
   another section (a chord, a scale), stop silences it, auto is the chord its ▶ buttons play over.
   The settings (key, scale, guitar, tuning) live here and every section reads them; changing one redraws the open section
   and marks the others to redraw when opened. Any element with data-go="<section>" (and optional data-p='{json}') is a link. */
window.GG = (function () {
  'use strict';
  var G = window.GR, KEY = 'grimoire-shared-v1';
  var SIX = ['d6', 'e6', 'dd6', 'dc6', 'db6'], SEVEN = ['b7', 'a7'];
  var st = { root: 11, mode: 'aeolian', inst: 'seven', six: 'd6', seven: 'b7' };
  function valid() {
    if (!(Number.isInteger(st.root) && st.root >= 0 && st.root < 12)) st.root = 11;
    if (!G.MODE[st.mode]) st.mode = 'aeolian';
    if (['six', 'seven'].indexOf(st.inst) < 0) st.inst = 'seven';
    if (SIX.indexOf(st.six) < 0) st.six = 'd6';
    if (SEVEN.indexOf(st.seven) < 0) st.seven = 'b7';
  }
  try { var sv = JSON.parse(localStorage.getItem(KEY) || '{}'); if (sv && typeof sv === 'object') Object.keys(st).forEach(function (k) { if (sv[k] !== undefined) st[k] = sv[k]; }); } catch (e) {}
  valid();
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  var esc = G.esc, $ = function (s) { return document.querySelector(s); };
  var defs = {}, secs = {}, stale = {}, cur = null, pending = null, order = [];

  function section(id, factory) { defs[id] = factory; }
  function get() { return Object.assign({}, st); }
  function load(S, map) { Object.keys(map).forEach(function (k) { if (st[k] !== undefined) S[map[k]] = st[k]; }); }
  var tuning = function () { return st.inst === 'six' ? st.six : st.seven; };
  function set(patch) {
    var ch = Object.keys(patch).some(function (k) { return st[k] !== patch[k]; });
    if (!ch) return;
    Object.assign(st, patch); valid(); persist(); bar();
    Object.keys(secs).forEach(function (id) { stale[id] = true; });
    if (cur && secs[cur]) { stale[cur] = false; draw(cur); }
    if (window.GRB) window.GRB.refresh();
  }
  function draw(id) { var s = secs[id]; if (s && s.render) { try { s.render(); } catch (e) { console.error(e); } } }

  /* ---------- the settings bar ---------- */
  function bar() {
    var t = G.TUN[tuning()], m = G.MODE[st.mode];
    var k = $('#gKey'); if (!k) return;
    k.innerHTML = G.ROOTS.map(function (x, i) { return '<option value="' + i + '"' + (i === st.root ? ' selected' : '') + '>' + esc(x.n) + '</option>'; }).join('');
    $('#gMode').innerHTML = Object.keys(G.FAM).map(function (f) {
      return '<optgroup label="' + esc(G.FAM[f]) + '">' + G.MODES.filter(function (x) { return x.fam === f; }).map(function (x) { return '<option value="' + x.id + '"' + (x.id === st.mode ? ' selected' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</optgroup>';
    }).join('');
    $('#gInst').innerHTML = [['seven', '7-string'], ['six', '6-string']].map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (st.inst === o[0]) + '">' + o[1] + '</button>'; }).join('');
    var lst = st.inst === 'six' ? SIX : SEVEN;
    $('#gTun').innerHTML = lst.map(function (x) { return '<option value="' + x + '"' + (x === tuning() ? ' selected' : '') + '>' + esc(G.TUN[x].name) + ' · ' + esc(G.TUN[x].names.join(' ')) + '</option>'; }).join('');
    var sm = $('#gSum'), sum = G.ROOTS[st.root].n + ' ' + m.name + ' · ' + t.inst + ' ' + t.name; if (sm) sm.textContent = sum;
    var jb = $('#gJump'); if (jb) jb.innerHTML = '⚙ <b>' + esc(G.ROOTS[st.root].n + ' ' + m.name) + '</b><span class="long"> · ' + esc(t.inst + ' ' + t.name) + '</span>';
  }
  function wire() {
    $('#gKey').onchange = function () { set({ root: +this.value }); };
    $('#gMode').onchange = function () { set({ mode: this.value }); };
    $('#gInst').onclick = function (e) { var b = e.target.closest('button[data-v]'); if (b) set({ inst: b.dataset.v }); };
    $('#gTun').onchange = function () { var p = {}; p[st.inst] = this.value; set(p); };
    var det = $('#gSet'); if (det && window.matchMedia('(min-width: 760px)').matches) det.open = true;
    /* once the settings bar has scrolled away, the tab bar shows the settings and a click brings the bar back */
    var jb = $('#gJump');
    if (jb && det) {
      jb.onclick = function () { det.open = true; window.scrollTo(0, 0); var k = $('#gKey'); if (k) k.focus({ preventScroll: true }); };
      var onScroll = function () { jb.classList.toggle('on', det.getBoundingClientRect().bottom < 48); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    if (window.GRB) window.GRB.mount($('#gBack'), function () { var s = cur && secs[cur]; return s && s.auto ? s.auto() : window.GRB.fromMode(G, G.MODE[st.mode], G.ROOTS[st.root], false); });
    /* ■ Stop names what is playing, so a loop left running while you browse other tabs is never hidden */
    var sb = $('#gStop');
    if (window.GRB && sb) window.GRB.on(function (label) { sb.textContent = label ? '■ Stop · ' + label : '■ Stop'; sb.classList.toggle('live', !!label); });
    if (window.GRL) window.GRL.on(function (ev) { if (ev === 'slots' || ev === 'settings') window.GRB.refresh(); });
  }

  /* ---------- sections and links ---------- */
  /* a hash names a section (#modes), an element inside one (#atlas, a chapter of Modes), or a study (#study-passer).
     Chapters that moved to Studies keep working: #genres, #passer, #govan and #solo open the matching study. */
  var MOVED = { genres: 'viva-la-vida', passer: 'passer', govan: 'govan', solo: 'prog-solo', audit: null, msources: null, summary: null };
  function resolve(h) {
    h = (h || '').replace(/^#/, '');
    if (defs[h]) return { sec: h };
    if (/^study-/.test(h) && defs.studies) return { sec: 'studies', p: { study: h.slice(6) } };
    if (h in MOVED && defs.studies) return MOVED[h] ? { sec: 'studies', p: { study: MOVED[h] } } : { sec: 'modes' };
    var el = h ? document.getElementById(h) : null, s = el && el.closest('.sec');
    if (s && defs[s.dataset.sec]) return { sec: s.dataset.sec, el: el };
    return { sec: 'start' };
  }
  function show(id, params) {
    if (!defs[id]) id = 'start';
    order.forEach(function (x) { var el = document.getElementById('s-' + x); if (el) el.hidden = x !== id; });
    document.querySelectorAll('.app-tabs a[data-tab]').forEach(function (a) { if (a.dataset.tab === id) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var first = !secs[id];
    if (first) {
      try { secs[id] = defs[id](document.getElementById('s-' + id), api) || {}; } catch (e) { console.error(e); secs[id] = {}; }
      stale[id] = true;
    }
    cur = id;
    if (stale[id]) { stale[id] = false; draw(id); }
    if (params && secs[id].open) { try { secs[id].open(params); } catch (e) { console.error(e); } }
    if (window.GRB) window.GRB.refresh();
    var a = document.querySelector('.app-tabs a[aria-current]'); if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  /* params.at names an element of the section to scroll to, e.g. { at: 'atlas' } */
  function land(params, el) {
    var at = el || (params && params.at ? document.getElementById(params.at) : null);
    if (at) at.scrollIntoView(); else window.scrollTo(0, 0);
  }
  function go(id, params) {
    if (location.hash === '#' + id) { show(id, params); land(params); }
    else { pending = params || null; location.hash = id; }
  }
  function stop() {
    if (window.GRB) window.GRB.stop();
    Object.keys(secs).forEach(function (id) { var s = secs[id]; if (s && s.stop) { try { s.stop(); } catch (e) {} } });
  }
  function start(ids) {
    order = ids;
    bar(); wire();
    window.addEventListener('hashchange', function () {
      var r = resolve(location.hash), p = pending || r.p || null; pending = null;
      if (r.sec !== cur || p) show(r.sec, p);
      land(p, r.el);
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-go]');
      if (b) {
        e.preventDefault();
        var p = null; try { p = b.dataset.p ? JSON.parse(b.dataset.p) : null; } catch (x) {}
        if (p && p.settings) set(p.settings);
        go(b.dataset.go, p);
        return;
      }
      if (e.target.closest('#gStop')) stop();
    });
    var r = resolve(location.hash);
    show(r.sec, r.p || null);
    if (r.el) setTimeout(function () { r.el.scrollIntoView(); }, 0);
  }
  /* a link to another section, as HTML: GG.link('triads', 'See its triads', { chord: { pc: 4, iv: [0, 3, 7] } }) */
  function link(id, label, params, cls) {
    return '<button type="button" class="' + (cls || 'go') + '" data-go="' + id + '"' + (params ? ' data-p="' + esc(JSON.stringify(params)) + '"' : '') + '>' + esc(label) + '</button>';
  }
  var api = { section: section, get: get, load: load, set: set, go: go, stop: stop, start: start, link: link, tuning: tuning, current: function () { return cur; } };
  return api;
})();
