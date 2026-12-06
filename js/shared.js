/* Guitar Grimoire · settings shared by every page of the site: key, scale, guitar and tuning.
   Each page keeps its own settings too; on load it takes these over them, and every save writes them back,
   so the last key, scale or tuning chosen anywhere is what the next page opens with.
   Pages map the shared names onto their own: GRS.load(S, { root: 'root', mode: 'mode', ... }). */
window.GRS = (function () {
  'use strict';
  var KEY = 'grimoire-shared-v1';
  function read() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; }
  }
  return {
    load: function (S, map) {
      var v = read();
      Object.keys(map).forEach(function (k) { if (v[k] !== undefined && v[k] !== null) S[map[k]] = v[k]; });
    },
    save: function (S, map) {
      var v = read();
      Object.keys(map).forEach(function (k) { v[k] = S[map[k]]; });
      try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {}
    }
  };
})();
