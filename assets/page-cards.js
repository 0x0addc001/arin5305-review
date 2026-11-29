/* Flashcards */
window.mountCards = function (root) {
  const $ = (s, r) => (r || root).querySelector(s);
  const { escapeHtml, inlineMd, toast, topicLabel, tr } = window.U;
  const Store = window.Store;
  const CARDS = window.CARDS || [];

  const state = { topic: '', box: 'all', deck: [], i: 0, flipped: false, known: 0, seen: 0 };

  function boxOf(id) {
    const r = Store.state.cards[id];
    return r ? r.box : 0;
  }

  function buildDeck() {
    let list = CARDS.slice();
    if (state.topic) list = list.filter((c) => c.topic === state.topic);
    if (state.box === 'new') list = list.filter((c) => !Store.state.cards[c.id]);
    else if (state.box === 'hard') list = list.filter((c) => { const b = boxOf(c.id); return Store.state.cards[c.id] && b <= 1; });
    else if (state.box === 'known') list = list.filter((c) => boxOf(c.id) >= 3);
    list.sort((a, b) => boxOf(a.id) - boxOf(b.id));
    state.deck = list;
    state.i = 0; state.flipped = false; state.known = 0; state.seen = 0;
  }

  function renderChips() {
    const tBox = $('#topicChips');
    tBox.innerHTML = '';
    const all = document.createElement('button');
    all.className = 'chip' + (state.topic === '' ? ' on' : '');
    all.textContent = '全部 (' + CARDS.length + ')';
    all.addEventListener('click', () => { state.topic = ''; renderChips(); buildDeck(); render(); });
    tBox.appendChild(all);
    (window.TOPICS || []).forEach((t) => {
      const n = CARDS.filter((c) => c.topic === t.id).length;
      if (!n) return;
      const b = document.createElement('button');
      b.className = 'chip' + (state.topic === t.id ? ' on' : '');
      b.innerHTML = escapeHtml(t.label) + '<span class="n">' + n + '</span>';
      b.addEventListener('click', () => { state.topic = t.id; renderChips(); buildDeck(); render(); });
      tBox.appendChild(b);
    });

    const bBox = $('#boxChips');
    bBox.innerHTML = '';
    [['all', '全部'], ['new', '没背过'], ['hard', '不熟 (box ≤ 1)'], ['known', '已掌握 (box ≥ 3)']].forEach(([id, label]) => {
      const b = document.createElement('button');
      b.className = 'chip' + (state.box === id ? ' on' : '');
      b.textContent = label;
      b.addEventListener('click', () => { state.box = id; renderChips(); buildDeck(); render(); });
      bBox.appendChild(b);
    });
  }

  function render() {
    const c = state.deck[state.i];
    if (!c) {
      $('#deck').hidden = true;
      $('#empty').hidden = false;
      $('#deckInfo').textContent = '当前筛选：0 张';
      return;
    }
    $('#empty').hidden = true;
    $('#deck').hidden = false;

    $('#cTopic').textContent = topicLabel(c.topic);
    const b = boxOf(c.id);
    $('#cBox').textContent = 'box ' + b + (b >= 4 ? ' · 已掌握' : '');
    $('#cPos').textContent = (state.i + 1) + ' / ' + state.deck.length;
    $('#cStat').textContent = '本轮：记住 ' + state.known + ' · 已看 ' + state.seen;
    $('#cBar').style.width = Math.round((state.i / state.deck.length) * 100) + '%';
    $('#deckInfo').textContent = '当前筛选：' + state.deck.length + ' 张 · 全库 ' + CARDS.length + ' 张';

    const flash = $('#flash');
    flash.innerHTML = state.flipped
      ? '<div class="face back">' + inlineMd(tr(c, 'back')) + '</div><div class="flip-hint"><span>点击卡片翻回正面</span></div>'
      : '<div class="face">' + inlineMd(tr(c, 'front')) + '</div>' +
        '<div class="flip-hint">' +
        (c.hint ? '<span>提示：</span><span class="muted">' + escapeHtml(tr(c, 'hint')) + '</span> · <span>点击翻面</span>' : '<span>点击翻面（空格）</span>') +
        '</div>';
  }

  function flip() {
    if (!state.deck[state.i]) return;
    state.flipped = !state.flipped;
    if (state.flipped) state.seen++;
    render();
  }

  function grade(knew) {
    const c = state.deck[state.i];
    if (!c) return;
    if (!state.flipped) { state.flipped = true; render(); return; }
    Store.cardGrade(c.id, knew);
    if (knew) state.known++;
    state.flipped = false;
    if (state.i >= state.deck.length - 1) {
      state.i++;
      render();
      const s = Store.cardsKnown();
      toast('本轮完成：记住 ' + state.known + ' / ' + state.deck.length + ' · 全库已掌握 ' + s.known + '/' + s.total);
      return;
    }
    state.i++;
    render();
  }

  $('#flash').addEventListener('click', flip);
  $('#know').addEventListener('click', () => grade(true));
  $('#dontKnow').addEventListener('click', () => grade(false));
  $('#restart').addEventListener('click', () => { buildDeck(); render(); toast('已重置本轮'); });

  document.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === ' ') { e.preventDefault(); flip(); }
    if (e.key === '1') grade(false);
    if (e.key === '2') grade(true);
    if (e.key === 'ArrowRight') { state.flipped = false; state.i = Math.min(state.deck.length - 1, state.i + 1); render(); }
    if (e.key === 'ArrowLeft') { state.flipped = false; state.i = Math.max(0, state.i - 1); render(); }
  });

  renderChips();
  buildDeck();
  render();
};

