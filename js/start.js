/* Guitar Grimoire · Start (a section of the app): the tabs, and where each kind of sound is worked out. */
GG.section('start', function (root, app) {
  const G = window.GR, esc = G.esc;
  function render() {
    const s = app.get(), t = G.TUN[app.tuning()];
    root.querySelector('#now').innerHTML = `Everything is drawn in <b>${esc(G.ROOTS[s.root].n)} ${esc(G.MODE[s.mode].name)}</b> on <b>${esc(t.inst)} ${esc(t.name)}</b>. Change it in the settings bar above; every tab follows.`;
  }
  return { render };
});
