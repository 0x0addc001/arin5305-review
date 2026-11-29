/* Practice engine */
window.mountPractice = function (root) {
  const $ = (s, r) => (r || root).querySelector(s);
  const $$ = (s, r) => Array.from((r || root).querySelectorAll(s));
  const { escapeHtml, inlineMd, shuffle, topicLabel, toast, tr, trArr } = window.U;
  const Store = window.Store;
  const QS = (window.QUESTIONS || []);

  const TYPES = [
    ['single', '单选'],
    ['multi', '多选'],
    ['numeric', '计算'],
    ['short', '简答']
  ];
  const TYPE_LABEL = { single: '单选', multi: '多选', numeric: '计算', short: '简答' };
  const DIFF_LABEL = { 1: '基础', 2: '进阶', 3: '困难' };

  const filters = {
    topics: new Set(),
    types: new Set(['single', 'multi', 'numeric', 'short']),
    order: 'random',
    scope: 'all'
  };

  let session = null;

  /* ---------- setup UI ---------- */
  function chip(label, on, extra) {
    const b = document.createElement('button');
    b.className = 'chip' + (on ? ' on' : '');
    b.innerHTML = label;
    if (extra) Object.assign(b.dataset, extra);
    return b;
  }

  function countsFor(topicId) {
    const all = topicId ? QS.filter((q) => q.topic === topicId) : QS;
    return all.filter((q) => filters.types.has(q.type));
  }

  function renderTopics() {
    const box = $('#topicChips');
    box.innerHTML = '';
    const all = chip('<b>全部</b><span class="n">' + QS.length + '</span>', filters.topics.size === 0);
    all.addEventListener('click', () => { filters.topics.clear(); renderTopics(); updateCount(); });
    box.appendChild(all);

    // group by module group
    const groups = {};
    (window.TOPICS || []).forEach((t) => { (groups[t.group] = groups[t.group] || []).push(t); });
    Object.entries(groups).forEach(([g, list]) => {
      const wrap = document.createElement('span');
      wrap.className = 'row';
      wrap.style.cssText = 'gap:7px;margin-left:10px;padding-left:10px;border-left:1px solid var(--line)';
      wrap.innerHTML = '<span class="tiny muted" style="margin-right:2px">' + escapeHtml(g) + '</span>';
      list.forEach((t) => {
        const n = countsFor(t.id).length;
        const on = filters.topics.has(t.id);
        const c = chip(escapeHtml(t.label) + '<span class="n">' + n + '</span>', on);
        if (!n) { c.style.opacity = '.45'; c.title = '该模块暂无题目'; }
        c.addEventListener('click', () => {
          if (filters.topics.has(t.id)) filters.topics.delete(t.id); else filters.topics.add(t.id);
          renderTopics(); updateCount();
        });
        wrap.appendChild(c);
      });
      box.appendChild(wrap);
    });
  }

  function renderTypes() {
    const box = $('#typeChips');
    box.innerHTML = '';
    TYPES.forEach(([id, label]) => {
      const c = chip(label, filters.types.has(id));
      c.addEventListener('click', () => {
        if (filters.types.has(id)) { if (filters.types.size > 1) filters.types.delete(id); }
        else filters.types.add(id);
        renderTypes(); renderTopics(); updateCount();
      });
      box.appendChild(c);
    });
  }

  function renderOrder() {
    const box = $('#orderChips');
    box.innerHTML = '';
    [['random', '随机'], ['seq', '按编号']].forEach(([id, label]) => {
      const c = chip(label, filters.order === id);
      c.addEventListener('click', () => { filters.order = id; renderOrder(); });
      box.appendChild(c);
    });
  }

  function renderScope() {
    const box = $('#scopeChips');
    box.innerHTML = '';
    const wrongN = Object.keys(Store.state.wrong).filter((id) => QS.some((q) => q.id === id)).length;
    [['all', '全部题目'], ['wrong', '错题本 (' + wrongN + ')'], ['new', '没做过的']].forEach(([id, label]) => {
      const c = chip(label, filters.scope === id);
      c.addEventListener('click', () => { filters.scope = id; renderScope(); updateCount(); });
      box.appendChild(c);
    });
  }

  function pool() {
    const seen = Store.state.seen || {};
    let list = QS.filter((q) => filters.types.has(q.type));
    if (filters.topics.size) list = list.filter((q) => filters.topics.has(q.topic));
    if (filters.scope === 'wrong') list = list.filter((q) => Store.state.wrong[q.id]);
    if (filters.scope === 'new') list = list.filter((q) => !seen[q.id]);
    return list;
  }

  function updateCount() {
    const list = pool();
    $('#countHint').textContent = '符合条件：' + list.length + ' 题';
    $('#startBtn').disabled = list.length === 0;
    if ($('#bankInfo')) $('#bankInfo').textContent = '题库 ' + QS.length + ' 题 · 已答 ' + Store.overallQuiz().seen + ' 题';
  }

  /* ---------- session ---------- */
  function start() {
    let list = pool();
    if (!list.length) return toast('这个筛选下没有题目');
    if (filters.order === 'random') list = shuffle(list);
    else list.sort((a, b) => a.id.localeCompare(b.id));
    session = { items: list, i: 0, answered: {}, right: 0, shownAt: Date.now() };
    $('#setup').hidden = true;
    $('#session').hidden = false;
    renderQuestion();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function end() {
    const total = Object.keys(session.answered).length;
    if (total) toast('本轮 ' + total + ' 题，正确 ' + session.right + ' 题（' + Math.round((session.right / total) * 100) + '%）');
    session = null;
    $('#session').hidden = true;
    $('#setup').hidden = false;
    renderScope(); updateCount();
  }

  function currentAnswerState() {
    const q = session.items[session.i];
    return session.answered[q.id];
  }

  function renderQuestion() {
    const q = session.items[session.i];
    const st = session.answered[q.id];
    session.shownAt = Date.now();

    $('#sPos').textContent = (session.i + 1) + ' / ' + session.items.length;
    $('#sTopic').textContent = topicLabel(q.topic);
    const doneN = Object.keys(session.answered).length;
    $('#sScore').textContent = doneN ? '已答 ' + doneN + ' · 正确 ' + session.right : '开始作答';
    $('#sBar').style.width = Math.round((doneN / session.items.length) * 100) + '%';

    $('#qMeta').innerHTML =
      '<span class="tag topic">' + escapeHtml(topicLabel(q.topic)) + '</span>' +
      '<span class="tag">' + (TYPE_LABEL[q.type] || q.type) + '</span>' +
      '<span class="tag">' + (DIFF_LABEL[q.difficulty] || '') + '</span>' +
      '<span class="tag">' + escapeHtml(q.id) + '</span>' +
      (q.refs ? '<span class="tiny">' + escapeHtml(q.refs) + '</span>' : '');

    $('#qStem').innerHTML = inlineMd(tr(q, 'stem'));
    $('#qCode').innerHTML = tr(q, 'code') ? window.U.renderCode(tr(q, 'code')) : '';
    $('#qFeedback').innerHTML = '';
    $('#qActions').innerHTML = '';

    const body = $('#qBody');
    body.innerHTML = '';

    if (q.type === 'single' || q.type === 'multi') {
      const wrap = document.createElement('div');
      wrap.className = 'opts';
      const kind = q.type === 'single' ? 'radio' : 'checkbox';
      trArr(q, 'options').forEach((opt, idx) => {
        const label = document.createElement('label');
        label.className = 'opt';
        label.innerHTML = '<input type="' + kind + '" name="opt" value="' + idx + '">' +
          '<span>' + inlineMd(opt) + '</span><span class="kbd">' + (idx + 1) + '</span>';
        if (st && st.picked && st.picked.includes(idx)) label.classList.add('sel');
        if (st) {
          const correct = (q.answer || []).includes(idx);
          label.classList.add(correct ? 'right' : (st.picked.includes(idx) ? 'wrong' : ''));
          label.querySelector('input').disabled = true;
        }
        label.addEventListener('click', (e) => {
          if (st) return;
          const input = label.querySelector('input');
          if (e.target === input) {
            // direct click on the control: the browser already toggled it
            label.classList.toggle('sel', input.checked);
            if (q.type === 'single') syncSingle(wrap, label);
            return;
          }
          // click anywhere else in the row: handle it ourselves and stop the
          // label from forwarding a second click to the input (double toggle)
          e.preventDefault();
          if (q.type === 'single') {
            input.checked = true;
            syncSingle(wrap, label);
          } else {
            input.checked = !input.checked;
            label.classList.toggle('sel', input.checked);
          }
        });
        wrap.appendChild(label);
      });
      body.appendChild(wrap);
    } else if (q.type === 'numeric') {
      body.innerHTML = '<input class="num-input" id="numInput" placeholder="输入答案（可写小数或表达式匹配）" ' +
        (st ? 'disabled' : '') + ' value="' + (st ? escapeHtml(st.raw || '') : '') + '">' +
        '<p class="tiny muted" style="margin:8px 0 0">提示：保留 3 位小数；也可直接写分数（如 4/5）。</p>';
      if (!st) setTimeout(() => { const el = $('#numInput'); if (el) el.focus(); }, 30);
    } else if (q.type === 'short') {
      body.innerHTML = '<textarea id="shortInput" class="num-input" style="max-width:none;min-height:110px;font-family:inherit;font-size:14px" ' +
        (st ? 'disabled' : '') + ' placeholder="用自己的话写出要点（3–5 条）…">' + (st ? escapeHtml(st.raw || '') : '') + '</textarea>';
    }

    const actions = $('#qActions');
    if (!st) {
      const btn = document.createElement('button');
      btn.className = 'btn primary';
      btn.id = 'checkBtn';
      btn.textContent = q.type === 'short' ? '看参考答案' : '检查答案';
      btn.addEventListener('click', check);
      actions.appendChild(btn);
      const skip = document.createElement('button');
      skip.className = 'btn ghost';
      skip.textContent = '跳过';
      skip.addEventListener('click', () => { next(); });
      actions.appendChild(skip);
    } else {
      afterAnswer(q, st);
    }
  }

  function syncSingle(wrap, label) {
    $$('.opt', wrap).forEach((x) => {
      const on = x === label;
      x.classList.toggle('sel', on);
      const i = x.querySelector('input');
      if (i) i.checked = on;
    });
  }

  function pickedValues() {
    return $$('#qBody .opt.sel').map((el) => Number(el.querySelector('input').value));
  }

  function normalize(s) {
    return String(s).trim().toLowerCase()
      .replace(/[，、]/g, ',')
      .replace(/\s+/g, '')
      .replace(/[−–—]/g, '-');
  }

  function numericMatches(q, raw) {
    const v = normalize(raw);
    if (!v) return false;
    const accepts = (q.accept || []).concat(q.answer != null ? [String(q.answer)] : []);
    for (const a of accepts) {
      if (normalize(a) === v) return true;
    }
    const fv = toNumber(v);
    for (const a of accepts) {
      const fa = toNumber(normalize(a));
      if (fv != null && fa != null && Math.abs(fv - fa) < 1e-6) return true;
    }
    return false;
  }

  function toNumber(v) {
    if (/^-?\d+(\.\d+)?$/.test(v)) return parseFloat(v);
    const m = v.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
    if (m) return parseFloat(m[1]) / parseFloat(m[2]);
    return null;
  }

  function check() {
    const q = session.items[session.i];
    if (session.answered[q.id]) return;
    let correct = false;
    let picked = null;
    let raw = '';

    if (q.type === 'single' || q.type === 'multi') {
      picked = pickedValues();
      if (!picked.length) return toast('请先选择选项');
      const ans = (q.answer || []).slice().sort((a, b) => a - b);
      correct = picked.slice().sort((a, b) => a - b).join(',') === ans.join(',');
    } else if (q.type === 'numeric') {
      raw = ($('#numInput') || {}).value || '';
      if (!raw.trim()) return toast('请先填写答案');
      correct = numericMatches(q, raw);
    } else {
      raw = ($('#shortInput') || {}).value || '';
      // short: reveal and self-grade
      revealShort(q, raw);
      return;
    }

    session.answered[q.id] = { correct, picked, raw, at: Date.now() };
    if (correct) session.right++;
    Store.recordAnswer(q, correct, 'practice');
    markOptions(q, picked);
    afterAnswer(q, session.answered[q.id]);
  }

  function revealShort(q, raw) {
    const box = $('#qFeedback');
    const points = trArr(q, 'answer').map((p) => '<li>' + inlineMd(p) + '</li>').join('');
    box.innerHTML = '<div class="feedback ok"><div class="head">参考答案要点</div><ul style="margin:6px 0 0 18px">' + points + '</ul>' +
      (q.explain ? '<p class="small" style="margin:10px 0 0">' + inlineMd(tr(q, 'explain')) + '</p>' : '') +
      '<p class="small" style="margin:10px 0 0"><b>对照一下：你答到了几点？</b></p>' +
      '<div class="row" style="margin-top:8px"><button class="btn small good" id="selfRight">答对了</button>' +
      '<button class="btn small bad" id="selfWrong">没答对</button></div></div>';
    $('#selfRight').addEventListener('click', () => {
      session.answered[q.id] = { correct: true, raw, at: Date.now() };
      session.right++;
      Store.recordAnswer(q, true, 'practice');
      afterAnswer(q, session.answered[q.id]);
    });
    $('#selfWrong').addEventListener('click', () => {
      session.answered[q.id] = { correct: false, raw, at: Date.now() };
      Store.recordAnswer(q, false, 'practice');
      afterAnswer(q, session.answered[q.id]);
    });
    const btn = $('#checkBtn');
    if (btn) btn.remove();
  }

  function markOptions(q, picked) {
    $$('#qBody .opt').forEach((el) => {
      const idx = Number(el.querySelector('input').value);
      el.querySelector('input').disabled = true;
      if ((q.answer || []).includes(idx)) el.classList.add('right');
      else if ((picked || []).includes(idx)) el.classList.add('wrong');
    });
  }

  function afterAnswer(q, st) {
    const box = $('#qFeedback');
    const ok = st.correct;
    const ans = q.type === 'numeric' ? String(q.answer) : null;
    const opts = trArr(q, 'options');
    const correctIdx = Array.isArray(q.answer)
      ? q.answer.map((i) => opts[i]).filter(Boolean).map((t) => inlineMd(t)).join('<br>')
      : '';
    box.innerHTML = '<div class="feedback ' + (ok ? 'ok' : 'no') + '">' +
      '<div class="head">' + (ok ? '✓ 正确' : '✗ 不正确') +
      (ans ? '　<span class="small">正确答案：<code>' + escapeHtml(ans) + '</code></span>' : '') + '</div>' +
      (!ok && correctIdx ? '<div class="small" style="margin-bottom:6px"><b>应选：</b><br>' + correctIdx + '</div>' : '') +
      '<div class="small">' + inlineMd(tr(q, 'explain')) + '</div>' +
      '</div>';

    const actions = $('#qActions');
    actions.innerHTML = '';
    const btn = document.createElement('button');
    btn.className = 'btn primary';
    btn.id = 'nextBtn';
    btn.textContent = session.i >= session.items.length - 1 ? '完成本轮' : '下一题 →';
    btn.addEventListener('click', next);
    actions.appendChild(btn);

    if (!ok) {
      const again = document.createElement('button');
      again.className = 'btn ghost';
      again.textContent = '再练一次';
      again.addEventListener('click', () => {
        delete session.answered[q.id];
        renderQuestion();
      });
      actions.appendChild(again);
    }
    // update header counters
    if ($('#bankInfo')) $('#bankInfo').textContent = '题库 ' + QS.length + ' 题 · 已答 ' + Store.overallQuiz().seen + ' 题';
    const doneN = Object.keys(session.answered).length;
    $('#sScore').textContent = '已答 ' + doneN + ' · 正确 ' + session.right;
    $('#sBar').style.width = Math.round((doneN / session.items.length) * 100) + '%';
  }

  function next() {
    if (session.i >= session.items.length - 1) return end();
    session.i++;
    renderQuestion();
  }

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (!session) return;
    const tag = (e.target.tagName || '').toLowerCase();
    const typing = tag === 'input' || tag === 'textarea';
    if (typing && e.key !== 'Enter') return;

    if (/^[1-5]$/.test(e.key) && !session.answered[session.items[session.i].id]) {
      const opt = $$('#qBody .opt')[Number(e.key) - 1];
      if (opt) { opt.click(); e.preventDefault(); }
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      const checkBtn = $('#checkBtn');
      const nextBtn = $('#nextBtn');
      if (nextBtn) nextBtn.click();
      else if (checkBtn) checkBtn.click();
    }
    if (e.key === 'Escape') end();
  });

  /* ---------- boot ---------- */
  const params = new URLSearchParams(location.search);
  const initialTopic = params.get('topic');
  if (initialTopic) filters.topics.add(initialTopic);

  renderTopics();
  renderTypes();
  renderOrder();
  renderScope();
  updateCount();
  $('#startBtn').addEventListener('click', start);
  $('#endBtn').addEventListener('click', end);
  $('#resetFilters').addEventListener('click', () => {
    filters.topics.clear();
    filters.types = new Set(['single', 'multi', 'numeric', 'short']);
    filters.order = 'random';
    filters.scope = 'all';
    renderTopics(); renderTypes(); renderOrder(); renderScope(); updateCount();
  });

  if (!QS.length) {
    $('#countHint').textContent = '题库为空：请先运行 tools/build_data.py 生成数据';
    $('#startBtn').disabled = true;
  }
};

