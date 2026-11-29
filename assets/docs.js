/* 文档 section: 速查表 / 笔记 / 模拟卷 / 课件 / 自测题 */
(function () {
  const BRAND = 'ARIN5305: Artificial Intelligence in Software Engineering';
  const names = ['sheet', 'notes', 'slides'];
  const labels = { sheet: '字典', notes: '笔记', slides: '课件' };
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
  /* 课件 PDF 未随仓库发布时，给出说明而不是死链 */
  let checkedSlides = false;
  function checkSlides() {
    if (checkedSlides) return;
    checkedSlides = true;
    const link = document.querySelector('#panel-slides a[href^="materials/slides/"]');
    if (!link) return;
    window.U.checkAvailable(link.href, () => {
      const table = document.querySelector('#panel-slides table');
      if (table) table.hidden = true;
      const p = document.querySelector('#panel-slides p');
      if (p) p.innerHTML = '课件 PDF 只在本地副本里（版权原因未提交到仓库），线上打开时不可用。本地运行时把 PDF 放在 <code>materials/slides/</code> 即可。复习内容请看<a href="#notes">笔记</a>与<a href="#sheet">字典</a>。';
    });
  }

  window.addEventListener('hashchange', () => { if (fromHash() === 'slides') checkSlides(); });
  show(fromHash());
  if (fromHash() === 'slides') checkSlides();
})();
