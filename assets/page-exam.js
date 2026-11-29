/* Exam mode: timed, auto-graded, with review */
window.mountExam = function (root) {
  const $ = (s, r) => (r || root).querySelector(s);
  const $$ = (s, r) => Array.from((r || root).querySelectorAll(s));
  const { escapeHtml, inlineMd, shuffle, topicLabel, fmtDuration, toast, tr, trArr } = window.U;
  const Store = window.Store;
  const QS = (window.QUESTIONS || []);

  const TYPE_LABEL = { single: '单选', multi: '多选', numeric: '计算', short: '简答' };

  const cfg = { scope: 'all', count: 20, minutes: 60 };
  let exam = null;
  let ticker = null;

  /* ---------- setup ---------- */
  function chips(el, items, current, onPick) {
    el.innerHTML = '';
    items.forEach(([v, label]) => {
      const b = document.createElement('button');
      b.className = 'chip' + (v === current ? ' on' : '');
      b.textContent = label;
      b.addEventListener('click', () => onPick(v));
      el.appendChild(b);
    });
  }

  function renderSetup() {
    const scopes = [['all', '全部模块']].concat(
      (window.TOPICS || []).map((t) => [t.id, t.label])
    );
    chips($('#scopeChips'), scopes, cfg.scope, (v) => { cfg.scope = v; renderSetup(); });
    const avail = QS.filter((q) => cfg.scope === 'all' || q.topic === cfg.scope).length;
    chips($('#countChips'), [[10, '10 题'], [20, '20 题'], [30, '30 题'], [999, '全部']], cfg.count, (v) => { cfg.count = v; renderSetup(); });
    chips($('#durChips'), [[20, '20 分钟'], [60, '60 分钟'], [120, '120 分钟']], cfg.minutes, (v) => { cfg.minutes = v; renderSetup(); });
    $('#examHint').textContent = '可选 ' + avail + ' 题 · 实际出题 ' + Math.min(avail, cfg.count) + ' 题 · 限时 ' + cfg.minutes + ' 分钟';
    $('#startBtn').disabled = avail === 0;
  }

  /* ---------- start ---------- */
  function startExam() {
    let list = QS.filter((q) => cfg.scope === 'all' || q.topic === cfg.scope);
    list = shuffle(list).slice(0, Math.min(cfg.count, list.length));
    // keep a study-friendly mix: objective first, then short
    list.sort((a, b) => (a.type === 'short' ? 1 : 0) - (b.type === 'short' ? 1 : 0));
    exam = {
      items: list,
      i: 0,
      answers: {},
      flags: new Set(),
      start: Date.now(),
      end: Date.now() + cfg.minutes * 60000,
      scope: cfg.scope,
      submitted: false
    };
    $('#setup').hidden = true;
    $('#result').hidden = true;
    $('#running').hidden = false;
    $('#allCount').textContent = list.length;
    renderPalette();
    renderQuestion();
    startTimer();
  }

  function startTimer() {
    clearInterval(ticker);
    const tick = () => {
      const left = Math.max(0, exam.end - Date.now());
      const el = $('#timer');
      if (!el) { clearInterval(ticker); return; }
      el.textContent = fmtDuration(left / 1000);
      el.className = 'timer' + (left < 60000 ? ' bad' : (left < 300000 ? ' warn' : ''));
      if (left <= 0) { clearInterval(ticker); submit(true); }
    };
    tick();
    ticker = setInterval(tick, 500);
  }

  /* ---------- render ---------- */
  function renderPalette() {
    const p = $('#palette');
    p.innerHTML = '';
    exam.items.forEach((q, i) => {
      const b = document.createElement('button');
      b.textContent = i + 1;
      const a = exam.answers[q.id];
      const answered = a && (a.picked && a.picked.length || (a.raw && a.raw.trim()));
      if (answered) b.classList.add('ans');
      if (exam.flags.has(q.id)) b.classList.add('flag');
      if (i === exam.i) b.classList.add('cur');
      if (q.type === 'short') b.classList.add('short');
      b.addEventListener('click', () => { exam.i = i; renderQuestion(); renderPalette(); });
      p.appendChild(b);
    });
    $('#ansCount').textContent = Object.keys(exam.answers).filter((id) => {
      const a = exam.answers[id];
      return (a.picked && a.picked.length) || (a.raw && a.raw.trim());
    }).length;
  }

  function saveCurrentAnswer() {
    const q = exam.items[exam.i];
    const cur = exam.answers[q.id] || {};
    if (q.type === 'single' || q.type === 'multi') {
      const picked = $$('#qBody .opt.sel').map((el) => Number(el.querySelector('input').value));
      if (picked.length) exam.answers[q.id] = { picked };
      else delete exam.answers[q.id];
    } else if (q.type === 'numeric') {
      const v = ($('#numInput') || {}).value || '';
      if (v.trim()) exam.answers[q.id] = { raw: v };
      else delete exam.answers[q.id];
    } else {
      const v = ($('#shortInput') || {}).value || '';
      if (v.trim()) exam.answers[q.id] = { raw: v };
      else delete exam.answers[q.id];
    }
  }

  function renderQuestion() {
    const q = exam.items[exam.i];
    const st = exam.answers[q.id];
    $('#ePos').textContent = (exam.i + 1) + ' / ' + exam.items.length;
    $('#eTopic').textContent = topicLabel(q.topic);
    $('#eFlag').textContent = exam.flags.has(q.id) ? '⚑ 已标记' : '';
    $('#qMeta').innerHTML = '<span class="tag">' + (TYPE_LABEL[q.type] || q.type) + '</span>' +
      '<span class="tag">' + escapeHtml(q.id) + '</span>' +
      (q.type === 'short' ? '<span class="tag">简答 · 交卷后自评</span>' : '');
    $('#qStem').innerHTML = inlineMd(tr(q, 'stem'));
    $('#qCode').innerHTML = tr(q, 'code') ? window.U.renderCode(tr(q, 'code')) : '';

    const body = $('#qBody');
    body.innerHTML = '';
    if (q.type === 'single' || q.type === 'multi') {
      const wrap = document.createElement('div');
      wrap.className = 'opts';
      trArr(q, 'options').forEach((opt, idx) => {
        const label = document.createElement('label');
        label.className = 'opt' + (st && st.picked && st.picked.includes(idx) ? ' sel' : '');
        label.innerHTML = '<input type="' + (q.type === 'single' ? 'radio' : 'checkbox') + '" name="opt" value="' + idx + '">' +
          '<span>' + inlineMd(opt) + '</span><span class="kbd">' + (idx + 1) + '</span>';
        label.addEventListener('click', (e) => {
          e.preventDefault();
          if (q.type === 'single') {
            $$('.opt', wrap).forEach((x) => x.classList.remove('sel'));
            label.classList.add('sel');
          } else {
            label.classList.toggle('sel');
          }
          label.querySelector('input').checked = label.classList.contains('sel');
          saveCurrentAnswer();
          renderPalette();
        });
        wrap.appendChild(label);
      });
      body.appendChild(wrap);
    } else if (q.type === 'numeric') {
      body.innerHTML = '<input class="num-input" id="numInput" placeholder="输入答案" value="' + (st ? escapeHtml(st.raw || '') : '') + '">';
      $('#numInput').addEventListener('input', saveCurrentAnswer);
    } else {
      body.innerHTML = '<textarea id="shortInput" class="num-input" style="max-width:none;min-height:120px;font-family:inherit;font-size:14px" placeholder="写出 3–5 个要点…">' + (st ? escapeHtml(st.raw || '') : '') + '</textarea>';
      $('#shortInput').addEventListener('input', saveCurrentAnswer);
    }

    $('#prevBtn').disabled = exam.i === 0;
    $('#nextBtn').disabled = exam.i === exam.items.length - 1;
    $('#flagBtn').textContent = exam.flags.has(q.id) ? '取消标记' : '标记';
  }

  /* ---------- navigation ---------- */
  function go(delta) {
    saveCurrentAnswer();
    exam.i = Math.max(0, Math.min(exam.items.length - 1, exam.i + delta));
    renderQuestion(); renderPalette();
  }

  /* ---------- grading ---------- */
  function gradeObjective(q, a) {
    if (!a) return false;
    if (q.type === 'numeric') return numericMatches(q, a.raw || '');
    const ans = (q.answer || []).slice().sort((x, y) => x - y).join(',');
    const picked = (a.picked || []).slice().sort((x, y) => x - y).join(',');
    return ans === picked && ans !== '';
  }

  function normalize(s) {
    return String(s).trim().toLowerCase().replace(/[，、]/g, ',').replace(/\s+/g, '').replace(/[−–—]/g, '-');
  }
  function numericMatches(q, raw) {
    const v = normalize(raw);
    if (!v) return false;
    const accepts = (q.accept || []).concat(q.answer != null ? [String(q.answer)] : []);
    for (const a of accepts) if (normalize(a) === v) return true;
    const fv = toNum(v);
    for (const a of accepts) {
      const fa = toNum(normalize(a));
      if (fv != null && fa != null && Math.abs(fv - fa) < 1e-6) return true;
    }
    return false;
  }
  function toNum(v) {
    if (/^-?\d+(\.\d+)?$/.test(v)) return parseFloat(v);
    const m = v.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
    return m ? parseFloat(m[1]) / parseFloat(m[2]) : null;
  }

  function submit(auto) {
    if (!exam || exam.submitted) return;
    if (!auto && !confirm('确定交卷？未作答的题按 0 分计。')) return;
    saveCurrentAnswer();
    exam.submitted = true;
    clearInterval(ticker);
    const used = Math.min(cfg.minutes * 60, Math.round((Date.now() - exam.start) / 1000));

    const objective = exam.items.filter((q) => q.type !== 'short');
    const shorts = exam.items.filter((q) => q.type === 'short');
    let score = 0;
    const byTopic = {};
    exam.items.forEach((q) => {
      const a = exam.answers[q.id];
      const correct = q.type === 'short' ? null : gradeObjective(q, a);
      if (correct) score++;
      byTopic[q.topic] = byTopic[q.topic] || { n: 0, right: 0 };
      byTopic[q.topic].n++;
      if (correct) byTopic[q.topic].right++;
    });

    exam.result = { score, total: exam.items.length, byTopic, used, objective: objective.length, shorts: shorts.length };
    Store.addAttempt({
      ts: Date.now(),
      mode: auto ? '集测（超时）' : '集测',
      scope: exam.scope,
      score, total: exam.items.length,
      dur: used
    });
    exam.items.forEach((q) => {
      if (q.type === 'short') return;
      Store.recordAnswer(q, gradeObjective(q, exam.answers[q.id]), 'exam');
    });

    renderResult(auto);
  }

  /* ---------- result ---------- */
  function renderResult(auto) {
    $('#running').hidden = true;
    const r = exam.result;
    const pct = Math.round((r.score / r.total) * 100);
    const cls = pct >= 70 ? 'good' : (pct >= 50 ? 'warn' : 'bad');
    const shortList = exam.items.filter((q) => q.type === 'short');

    const html =
      '<div class="card">' +
      '<div class="spread"><h2 style="margin:0">' + (auto ? '时间到，自动交卷' : '已交卷') + '</h2>' +
      '<span class="tiny muted">' + new Date().toLocaleString('zh-CN') + '</span></div>' +
      '<div class="grid cols-4" style="margin:16px 0">' +
      '<div class="stat"><div class="k">得分</div><div class="v">' + r.score + ' / ' + r.total + '</div><div class="s">' + pct + '%</div></div>' +
      '<div class="stat"><div class="k">用时</div><div class="v">' + fmtDuration(r.used) + '</div><div class="s">限时 ' + cfg.minutes + ' 分钟</div></div>' +
      '<div class="stat"><div class="k">客观题</div><div class="v">' + r.objective + '</div><div class="s">自动判分</div></div>' +
      '<div class="stat"><div class="k">简答题</div><div class="v">' + r.shorts + '</div><div class="s">需自评</div></div>' +
      '</div>' +
      '<div class="bar ' + cls + '" style="margin-bottom:14px"><i style="width:' + pct + '%"></i></div>' +
      '<h3>模块得分</h3>' +
      '<table class="tbl"><thead><tr><th>模块</th><th>得分</th><th>正确率</th><th></th></tr></thead><tbody>' +
      Object.entries(r.byTopic).map(([k, v]) => {
        const p = Math.round((v.right / v.n) * 100);
        return '<tr><td>' + escapeHtml(topicLabel(k)) + '</td><td>' + v.right + ' / ' + v.n + '</td><td>' + p + '%</td>' +
          '<td><a class="small" href="tests.html?topic=' + k + '#practice">去练</a></td></tr>';
      }).join('') +
      '</tbody></table>' +
      '</div>';

    const shortHtml = shortList.length ? '<div class="card" style="margin-top:14px"><h3>简答题自评</h3><p class="small muted">对照参考答案，给自己判分（每答对一题 +1）。</p>' +
      shortList.map((q, i) =>
        '<div style="border-top:1px solid var(--line);padding-top:12px;margin-top:12px">' +
        '<div class="small"><b>' + escapeHtml(q.id) + '</b> · ' + escapeHtml(topicLabel(q.topic)) + '</div>' +
        '<div class="small" style="margin:6px 0">' + inlineMd(tr(q, 'stem')) + '</div>' +
        (q.code ? window.U.renderCode(q.code) : '') +
        '<div class="small muted" style="margin:6px 0">你的答案：' + escapeHtml(((exam.answers[q.id] || {}).raw) || '（空）') + '</div>' +
        '<div class="feedback ok" style="margin:8px 0"><div class="head">参考答案要点</div><ul style="margin:4px 0 0 18px">' +
        trArr(q, 'answer').map((p) => '<li>' + inlineMd(p) + '</li>').join('') + '</ul></div>' +
        '<div class="row"><button class="btn small good" data-self="1" data-id="' + q.id + '">这题算我对</button>' +
        '<button class="btn small bad" data-self="0" data-id="' + q.id + '">没答对</button></div></div>'
      ).join('') + '</div>' : '';

    const reviewHtml = '<div class="card" style="margin-top:14px"><h3>逐题回顾</h3>' +
      exam.items.map((q, i) => {
        const a = exam.answers[q.id];
        const correct = q.type === 'short' ? null : gradeObjective(q, a);
        const badge = correct === null ? '<span class="tag">自评</span>' : (correct ? '<span class="tag" style="background:var(--good-bg);color:var(--good)">✓</span>' : '<span class="tag" style="background:var(--bad-bg);color:var(--bad)">✗</span>');
        return '<div style="border-top:1px solid var(--line);padding:12px 0">' +
          '<div class="row small" style="margin-bottom:6px">' + badge + '<b>' + (i + 1) + '.</b>' + badge +
          '<span class="tag topic">' + escapeHtml(topicLabel(q.topic)) + '</span>' +
          '<span class="tiny muted">' + escapeHtml(q.id) + '</span></div>' +
          '<div class="small">' + inlineMd(tr(q, 'stem')) + '</div>' +
          (q.code ? window.U.renderCode(q.code) : '') +
          (q.options ? '<div class="small muted" style="margin-top:6px">' + (q.answer || []).map((k) => '✓ ' + inlineMd(trArr(q, 'options')[k] || '')).join('<br>') + '</div>' : '') +
          (q.type === 'numeric' ? '<div class="small muted" style="margin-top:6px">正确答案：<code>' + escapeHtml(String(q.answer)) + '</code>　你的答案：<code>' + escapeHtml((a || {}).raw || '空') + '</code></div>' : '') +
          (q.type === 'short' ? '<div class="small muted" style="margin-top:6px">你的答案：' + escapeHtml((a || {}).raw || '空') + '</div>' : '') +
          '<div class="small" style="margin-top:6px"><b>' + (window.I18N && window.I18N.lang === 'zh' ? '解析：' : 'Why: ') + '</b>' + inlineMd(tr(q, 'explain')) + '</div>' +
          '</div>';
      }).join('') + '</div>';

    $('#result').innerHTML = html + shortHtml + reviewHtml +
      '<div class="row" style="margin-top:16px"><button class="btn primary" id="againBtn">再考一次</button>' +
      '<a class="btn" href="stats.html">看进度</a><a class="btn ghost" href="index.html">回总览</a></div>' +
      '<p class="tiny muted" style="margin-top:14px">客观题已计入统计；简答题的自评会额外加分，但不会重复计入模块正确率。</p>';

    $('#result').hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    $$('#result [data-self]').forEach((b) => {
      b.addEventListener('click', () => {
        if (b.disabled) return;
        if (b.dataset.self === '1') {
          exam.result.score++;
          const v = $('#scoreBig');
          toast('已 +1 分');
        } else {
          toast('已记录');
        }
        const parent = b.closest('div').parentElement;
        $$('[data-self]', parent).forEach((x) => { x.disabled = true; x.style.opacity = .5; });
        const s = $('#result .stat .v');
        if (s) s.textContent = exam.result.score + ' / ' + exam.result.total;
        const p = Math.round((exam.result.score / exam.result.total) * 100);
        const bar = $('#result .bar > i');
        if (bar) bar.style.width = p + '%';
      });
    });

    $('#againBtn').addEventListener('click', () => {
      $('#result').hidden = true;
      $('#setup').hidden = false;
      renderSetup();
    });
  }

  /* ---------- boot ---------- */
  renderSetup();
  $('#startBtn').addEventListener('click', startExam);
  $('#prevBtn').addEventListener('click', () => go(-1));
  $('#nextBtn').addEventListener('click', () => go(1));
  $('#flagBtn').addEventListener('click', () => {
    const q = exam.items[exam.i];
    if (exam.flags.has(q.id)) exam.flags.delete(q.id); else exam.flags.add(q.id);
    renderQuestion(); renderPalette();
  });
  $('#submitBtn').addEventListener('click', () => submit(false));
  $('#quitBtn').addEventListener('click', () => {
    if (!confirm('放弃本次考试？成绩不会保存。')) return;
    clearInterval(ticker);
    exam = null;
    $('#running').hidden = true;
    $('#setup').hidden = false;
  });

  document.addEventListener('keydown', (e) => {
    if (root.hidden) return;
    if (!exam || exam.submitted) return;
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if (e.key === 'ArrowRight') go(1);
    if (e.key === 'ArrowLeft') go(-1);
    if (/^[1-5]$/.test(e.key)) {
      const opt = $$('#qBody .opt')[Number(e.key) - 1];
      if (opt) opt.click();
    }
  });
};

