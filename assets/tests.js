/* 测试 section: 刷题 / 机考 / 记忆卡 as tabs of one page */
(function () {
  const BRAND = 'ARIN5305: Artificial Intelligence in Software Engineering';
  const tabs = Array.from(document.querySelectorAll('.subtab'));
  const names = ['practice', 'exam', 'cards'];
  const labels = { practice: '刷题', exam: '机考', cards: '记忆卡' };
  const panels = {};
  names.forEach((n) => { panels[n] = document.getElementById('panel-' + n); });
  const mounted = {};

  function show(name) {
    if (!panels[name]) name = 'practice';
    names.forEach((n) => { panels[n].hidden = n !== name; });
    tabs.forEach((t) => t.classList.toggle('on', t.dataset.tab === name));
    if (!mounted[name]) {
      mounted[name] = true;
      if (name === 'practice') window.mountPractice(panels.practice);
      if (name === 'exam') window.mountExam(panels.exam);
      if (name === 'cards') window.mountCards(panels.cards);
    }
    document.title = labels[name] + ' · ' + BRAND;
    window.scrollTo({ top: 0 });
  }

  function fromHash() {
    const h = (location.hash || '').replace('#', '');
    return names.includes(h) ? h : 'practice';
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
      (q.seen ? ' · 正确率 ' + q.pct + '%' : '') + ' · 记忆卡 ' + c.known + '/' + c.total;
  }
  summary();
  setInterval(summary, 3000);

  show(fromHash());
})();
