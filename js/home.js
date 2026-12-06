/* Guitar Grimoire · home page: pick the key, scale, guitar and tuning every volume opens with. */
{
  const G = window.GR, $ = s => document.querySelector(s), esc = G.esc;
  const SIX = ['d6', 'e6', 'dd6', 'dc6', 'db6'], SEVEN = ['b7', 'a7'];
  const DEF = { root: 11, mode: 'aeolian', inst: 'seven', six: 'd6', seven: 'b7' };
  const SHARE = { root: 'root', mode: 'mode', inst: 'inst', six: 'six', seven: 'seven' };
  const S = Object.assign({}, DEF);
  if (window.GRS) window.GRS.load(S, SHARE);
  if (!(Number.isInteger(S.root) && S.root >= 0 && S.root < 12)) S.root = DEF.root;
  if (!G.MODE[S.mode]) S.mode = DEF.mode;
  if (['six', 'seven'].indexOf(S.inst) < 0) S.inst = DEF.inst;
  if (SIX.indexOf(S.six) < 0) S.six = DEF.six;
  if (SEVEN.indexOf(S.seven) < 0) S.seven = DEF.seven;
  const save = () => { if (window.GRS) window.GRS.save(S, SHARE); };

  function render() {
    const k = $('#key');
    k.innerHTML = G.ROOTS.map((x, i) => `<option value="${i}"${i === S.root ? ' selected' : ''}>${esc(x.n)}</option>`).join('');
    k.onchange = () => { S.root = +k.value; save(); render(); };
    const m = $('#mode');
    m.innerHTML = Object.keys(G.FAM).map(f => `<optgroup label="${esc(G.FAM[f])}">${G.MODES.filter(x => x.fam === f).map(x => `<option value="${x.id}"${x.id === S.mode ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>`).join('');
    m.onchange = () => { S.mode = m.value; save(); render(); };
    const ib = $('#inst');
    ib.innerHTML = [['seven', '7-string'], ['six', '6-string']].map(o => `<button type="button" data-v="${o[0]}" aria-pressed="${S.inst === o[0]}">${o[1]}</button>`).join('');
    ib.onclick = e => { const b = e.target.closest('button[data-v]'); if (!b) return; S.inst = b.dataset.v; save(); render(); };
    const tn = $('#tuning'), list = S.inst === 'six' ? SIX : SEVEN, cur = S.inst === 'six' ? S.six : S.seven;
    tn.innerHTML = list.map(x => `<option value="${x}"${x === cur ? ' selected' : ''}>${esc(G.TUN[x].name)} · ${esc(G.TUN[x].names.join(' '))}</option>`).join('');
    tn.onchange = () => { S[S.inst] = tn.value; save(); render(); };
    const t = G.TUN[cur];
    $('#now').innerHTML = `Every volume opens in <b>${esc(G.ROOTS[S.root].n)} ${esc(G.MODE[S.mode].name)}</b> on <b>${esc(t.inst)} ${esc(t.name)}</b>. Change it here or on any page; the last choice carries over.`;
  }
  render();
}
