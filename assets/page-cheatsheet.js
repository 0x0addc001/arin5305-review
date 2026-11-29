/* Cheat sheet search */
(function () {
  const { $ } = window.U;
  function activeSheet() {
    const zhEl = document.getElementById('sheetContent');
    const enEl = document.getElementById('sheetContentEn');
    return (zhEl && !zhEl.hidden) ? zhEl : (enEl || zhEl);
  }

  function clearMarks(root) {
    root.querySelectorAll('mark').forEach((m) => {
      m.replaceWith(document.createTextNode(m.textContent));
    });
    root.normalize();
  }

  function mark(root, term) {
    if (!term) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      if (!n.nodeValue || !n.nodeValue.toLowerCase().includes(term)) return;
      if (n.parentElement && /^(SCRIPT|STYLE|MARK)$/.test(n.parentElement.tagName)) return;
      const frag = document.createDocumentFragment();
      let s = n.nodeValue, idx, last = 0;
      const low = s.toLowerCase();
      while ((idx = low.indexOf(term, last)) !== -1) {
        if (idx > last) frag.appendChild(document.createTextNode(s.slice(last, idx)));
        const m = document.createElement('mark');
        m.textContent = s.slice(idx, idx + term.length);
        frag.appendChild(m);
        last = idx + term.length;
      }
      if (last < s.length) frag.appendChild(document.createTextNode(s.slice(last)));
      n.replaceWith(frag);
    });
  }

  let timer = null;
  $('#search').addEventListener('input', (e) => {
    clearTimeout(timer);
    const term = e.target.value.trim().toLowerCase();
    timer = setTimeout(() => {
      const sections = Array.from(activeSheet().querySelectorAll('section.sheet-sec'));
      sections.forEach((sec) => {
        clearMarks(sec);
        if (!term) { sec.hidden = false; sec.querySelectorAll('[data-hid]').forEach((el) => { el.hidden = false; el.removeAttribute('data-hid'); }); return; }
        const blocks = Array.from(sec.querySelectorAll('p, li, table, pre, h3, h4, blockquote, ul, ol'));
        let hits = 0;
        blocks.forEach((b) => {
          const t = (b.textContent || '').toLowerCase();
          if (t.includes(term)) { hits++; b.hidden = false; b.removeAttribute('data-hid'); }
          else { b.hidden = true; b.setAttribute('data-hid', '1'); }
        });
        sec.hidden = hits === 0;
        if (hits) mark(sec, term);
      });
      const visible = sections.filter((s) => !s.hidden).length;
      const zh = !window.I18N || window.I18N.lang === 'zh';
      $('#searchInfo').textContent = term
        ? (zh ? ('命中 ' + visible + ' 个小节' + (visible === 0 ? ' · 换个关键词试试' : ''))
              : (visible + ' sections matched' + (visible === 0 ? ' · try another keyword' : '')))
        : '';
    }, 130);
  });

  $('#printBtn').addEventListener('click', () => window.print());
})();
