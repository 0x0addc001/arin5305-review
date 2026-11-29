/* 文档 section: 字典 / 笔记 / 课件 (bilingual) */
(function () {
  const names = ['sheet', 'notes', 'slides'];
  const labels = { sheet: '字典', notes: '笔记', slides: '课件' };
  const panels = {};
  names.forEach((n) => { panels[n] = document.getElementById('panel-' + n); });

  const zh = () => !window.I18N || window.I18N.lang === 'zh';
  const pick = (zhText, enText) => (zh() ? (zhText || enText) : (enText || zhText));

  function renderNotes() {
    const box = document.getElementById('noteList');
    if (!box) return;
    const M = window.MATERIALS || { notes: [] };
    box.innerHTML = M.notes.map((n) => {
      const href = zh() ? n.href : (n.hrefEn || n.href);
      return '<a class="card" href="' + href + '" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">' +
        '<h3 style="margin:0 0 6px">' + pick(n.title, n.titleEn) + '</h3>' +
        '<p class="small muted" style="margin:0 0 8px">' + pick(n.desc, n.descEn) + '</p>' +
        '<span class="tiny muted">' + pick(n.meta, n.metaEn) + (zh() ? ' · ' : ' · ') + n.file + '</span></a>';
    }).join('');
  }

  function renderSlides() {
    const body = document.getElementById('slidesBody');
    if (!body) return;
    const M = window.MATERIALS || { slides: [] };
    body.innerHTML = M.slides.map((s) => {
      const badge = s.scope
        ? '<span class="tag" style="background:var(--good-bg);color:var(--good)">' + (zh() ? '考试范围' : 'In scope') + '</span>'
        : '<span class="tag">' + (zh() ? '附加阅读' : 'Extra reading') + '</span>';
      return '<tr><td class="mono tiny">' + s.code + '</td>' +
        '<td><a href="' + s.href + '" target="_blank" rel="noopener">' + pick(s.title, s.titleEn) + '</a>' +
        '<div class="tiny muted">' + s.size + ' MB</div></td>' +
        '<td>' + (s.week === '补充' && !zh() ? 'Suppl.' : s.week) + '</td><td>' + badge + '</td></tr>';
    }).join('');
  }

  function toggleSheet() {
    const zhEl = document.getElementById('sheetContent');
    const enEl = document.getElementById('sheetContentEn');
    if (!zhEl || !enEl) return;
    zhEl.hidden = !zh();
    enEl.hidden = zh();
  }

  function show(name) {
    if (!panels[name]) name = 'sheet';
    names.forEach((n) => { panels[n].hidden = n !== name; });
    document.querySelectorAll('.subtab').forEach((t) => t.classList.toggle('on', t.dataset.tab === name));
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

  function renderAll() {
    toggleSheet();
    renderNotes();
    renderSlides();
  }

  window.addEventListener('langchange', renderAll);

  renderAll();
  show(fromHash());
})();
