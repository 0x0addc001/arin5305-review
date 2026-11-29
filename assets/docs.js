/* 文档 section: 速查表 / 笔记 / 模拟卷 / 课件 / 自测题 */
(function () {
  const BRAND = 'ARIN5305: Artificial Intelligence in Software Engineering';
  const names = ['sheet', 'notes', 'mock', 'slides', 'self'];
  const labels = { sheet: '速查表', notes: '笔记', mock: '模拟卷', slides: '课件', self: '自测题' };
  const panels = {};
  names.forEach((n) => { panels[n] = document.getElementById('panel-' + n); });

  function show(name) {
    if (!panels[name]) name = 'sheet';
    names.forEach((n) => { panels[n].hidden = n !== name; });
    document.querySelectorAll('.subtab').forEach((t) => t.classList.toggle('on', t.dataset.tab === name));
    document.title = labels[name] + ' · ' + BRAND;
    window.scrollTo({ top: 0 });
    setTimeout(() => window.scrollTo({ top: 0 }), 30);
  }
  function fromHash() {
    const h = (location.hash || '').replace('#', '');
    return names.includes(h) ? h : 'sheet';
  }
  document.querySelectorAll('.subtab').forEach((t) => t.addEventListener('click', (e) => {
    e.preventDefault();
    location.hash = t.dataset.tab;
  }));
  window.addEventListener('hashchange', () => show(fromHash()));
  show(fromHash());
})();
