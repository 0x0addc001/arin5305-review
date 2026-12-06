/* 测试 section: 单测 / 集测 / 快测 as tabs of one page */
(function () {
  const tabs = Array.from(document.querySelectorAll('.subtab'));
  const names = ['cards', 'practice', 'exam', 'mock', 'self'];
  const labels = { cards: '快测', practice: '单测', exam: '集测', mock: '模考', self: '自测' };
  const mounters = { cards: 'mountCards', practice: 'mountPractice', exam: 'mountExam' };
  const panels = {};
  names.forEach((n) => { panels[n] = document.getElementById('panel-' + n); });
  const mounted = {};

  function show(name) {
    if (!panels[name]) name = 'practice';
    names.forEach((n) => { panels[n].hidden = n !== name; });
    tabs.forEach((t) => t.classList.toggle('on', t.dataset.tab === name));
    if (mounters[name] && !mounted[name]) {
      mounted[name] = true;
      window[mounters[name]](panels[name]);
    }
    window.scrollTo({ top: 0 });
  }

  function fromHash() {
    const h = (location.hash || '').replace('#', '');
    return names.includes(h) ? h : 'cards';
  }

  tabs.forEach((t) => t.addEventListener('click', (e) => {
    e.preventDefault();
    location.hash = t.dataset.tab;
  }));
  window.addEventListener('hashchange', () => show(fromHash()));

  /* live summary in the header */
  function summary() {
    const el = document.getElementById('testStats');
    if (!el) return;
    const q = window.Store.overallQuiz();
    const c = window.Store.cardsKnown();
    el.textContent = '题库 ' + (window.QUESTIONS || []).length + ' 题 · 已答 ' + q.seen +
      (q.seen ? ' · 正确率 ' + q.pct + '%' : '') + ' · 快测 ' + c.known + '/' + c.total;
  }
  summary();
  setInterval(summary, 3000);

  /* 模考 / 自测 列表来自构建产物 data/materials.js */
  const zh = () => !window.I18N || window.I18N.lang === 'zh';
  const pick = (a, b) => (zh() ? (a || b) : (b || a));

  function renderMaterials() {
    const M = window.MATERIALS || { mock: [], self: [] };
    const mock = document.getElementById('mockList');
    if (mock) {
      mock.innerHTML = M.mock.map((m) =>
        '<a class="card" href="' + (zh() ? m.href : (m.hrefEn || m.href)) + '" target="_blank" rel="noopener" style="text-decoration:none;color:inherit">' +
        '<h3 style="margin:0 0 6px">' + pick(m.title, m.titleEn) + '</h3>' +
        '<p class="small muted" style="margin:0 0 8px">' + pick(m.desc, m.descEn) + '</p>' +
        '<span class="tiny muted">' + pick(m.meta, m.metaEn) + '</span></a>').join('') ||
        '<p class="small muted">' + (zh() ? '还没有生成模拟卷页面。' : 'No mock paper generated yet.') + '</p>';
    }
    const rows = document.getElementById('selfRows');
    if (rows) {
      rows.innerHTML = M.self.map((x) =>
        '<tr><td>' + pick(x.topic, x.topicEn) + '</td>' +
        '<td><a href="' + x.href + '" target="_blank" rel="noopener">' + pick(x.title, x.titleEn) + '</a>' +
        '<div class="tiny muted mono">' + x.code + (x.page ? ' · ' + x.page : '') + '</div></td>' +
        '<td>' + pick(x.use, x.useEn) + '</td></tr>').join('');
    }
  }

  /* 原版自测题 PDF 未随仓库发布时，给出说明 */
  let checkedSelf = false;
  function checkSelf() {
    if (checkedSelf) return;
    checkedSelf = true;
    const link = document.querySelector('#selfRows a[href^="materials/self-assessment/"]');
    if (!link) return;
    window.U.checkAvailable(link.href, () => {
      const table = document.querySelector('#panel-self table');
      if (table) table.hidden = true;
      const btn = document.getElementById('printAll');
      if (btn) btn.hidden = true;
      const p = document.querySelector('#panel-self p');
      if (p) p.innerHTML = '原版自测题 PDF 只在本地副本里（版权原因未提交到仓库）。等价练习见<a href="#practice">单测</a>里的相关模块，答案在<a href="docs.html#notes">笔记</a>中。';
    });
  }

  window.addEventListener('hashchange', () => { if (fromHash() === 'self') checkSelf(); });
  renderMaterials();
  window.addEventListener('langchange', renderMaterials);
  show(fromHash());
  if (fromHash() === 'self') checkSelf();
})();
