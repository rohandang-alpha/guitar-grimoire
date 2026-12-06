/* Guitar Grimoire · About (a section of the app): the prompt log, the roadmap and the handoff, with a copy button. */
GG.section('about', function (root) {
  const $ = s => root.querySelector(s);
  function selectPre() { const r = document.createRange(); r.selectNodeContents($('#handoff')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-act="copy"]'); if (!b) return;
    const txt = $('#handoff').textContent, done = () => { b.textContent = 'Copied'; setTimeout(() => { b.textContent = 'Copy handoff'; }, 1600); };
    try { navigator.clipboard.writeText(txt).then(done, selectPre); } catch (err) { selectPre(); }
  });
  return { render: function () {} };
});
