/* 规格 section: 总览 / 11 天计划 / 进度 (all driven by the same localStorage state) */
(function () {
  const { $, $$, escapeHtml, inlineMd, todayISO, daysUntil, fmtDuration, topicLabel, toast, shuffle } = window.U;
  const Store = window.Store;
  const QS = window.QUESTIONS || [];
  const byId = {};
  QS.forEach((q) => { byId[q.id] = q; });

  const exam = window.EXAM;
  const examDate = new Date(exam.date);
  const examStr = examDate.toLocaleString('zh-CN', {
    month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit'
  });

  const zh = () => !window.I18N || window.I18N.lang === 'zh';
  const L = (a, b) => (zh() ? a : (b || a));

  /* ---------------- shared ---------------- */
  function planState() { return Store.planProgress(); }

  function headStats() {
    const p = planState();
    const q = Store.overallQuiz();
    const c = Store.cardsKnown();
    $('#specHeadStats').innerHTML =
      '<span class="tag topic">计划 ' + p.pct + '%</span>' +
      '<span class="tag topic">单测 ' + (q.seen ? q.pct + '%' : '—') + '</span>' +
      '<span class="tag topic">快测 ' + c.pct + '%</span>';
  }

  function refresh() {
    headStats();
    if (!$('#panel-overview').hidden) renderOverview();
    if (!$('#panel-plan').hidden) renderPlan();
    if (!$('#panel-progress').hidden) renderProgress();
  }

  /* ---------------- 总览 ---------------- */
  function examLine() {
    const zh = !window.I18N || window.I18N.lang === 'zh';
    $('#specExamLine').textContent = zh
      ? '考试时间：' + (exam.dateLabel || examStr) + '，考试地点：' + exam.venue
      : 'Exam: ' + (exam.dateLabelEn || examStr) + ' · Venue: ' + exam.venue;
  }

  function renderOverview() {

    const days = daysUntil(exam.date);
    $('#specCountdown').textContent = days > 0 ? days : (days === 0 ? '今天' : '已结束');
    const zh = !window.I18N || window.I18N.lang === 'zh';
    $('#specCountdownSub').textContent = days > 0
      ? (zh ? '天 · ' + (exam.dateShort || '') : 'days · ' + (exam.dateShortEn || ''))
      : examStr;

    const p = planState();
    $('#specPlanPct').textContent = p.pct + '%';
    $('#specPlanSub').textContent = p.done + ' / ' + p.total + ' 项';

    const q = Store.overallQuiz();
    $('#specQuizPct').textContent = q.seen ? q.pct + '%' : '—';
    $('#specQuizSub').textContent = q.seen ? q.right + ' / ' + q.seen + ' 题正确' : '还没开始';

    const c = Store.cardsKnown();
    $('#specCardsPct').textContent = c.pct + '%';
    $('#specCardsSub').textContent = c.known + ' / ' + c.total + ' 张';

    /* today */
    const today = todayISO();
    let day = (window.PLAN || []).find((x) => x.date === today);
    if (!day) day = (window.PLAN || []).filter((x) => x.date >= today)[0] || null;
    if (day) {
      $('#specTodayTag').textContent = day.day + ' · ' + L(day.week, day.weekEn) + ' · ' + L('约 ' + day.hours + 'h', '~' + day.hours + 'h');
      const rec = Store.state.plan[day.id] || { blocks: [] };
      $('#specTodayTasks').innerHTML = day.tasks.map((t, i) =>
        '<label class="task' + (rec.blocks[i] ? ' done' : '') + '">' +
        '<input type="checkbox" data-day="' + day.id + '" data-i="' + i + '"' + (rec.blocks[i] ? ' checked' : '') + '>' +
        '<span>' + escapeHtml(L(t.t, t.tEn)) + ' <span class="tiny muted">' + escapeHtml(t.m || '') + '</span></span></label>'
      ).join('');
      $('#specTodayExit').innerHTML = '<b>出口标准：</b>' + escapeHtml(L(day.exit, day.exitEn));
      $$('#specTodayTasks input').forEach((el) => {
        el.addEventListener('change', () => {
          Store.planToggle(el.dataset.day, Number(el.dataset.i));
          el.closest('.task').classList.toggle('done', el.checked);
          refresh();
        });
      });
    } else {
      $('#specTodayTag').textContent = '计划外';
      $('#specTodayTasks').innerHTML = '<p class="muted small">计划已走完，保持手感即可：每天 20 题 + 一轮快测。</p>';
    }

    /* weakest */
    const weak = Store.weakestTopics(3);
    $('#specWeak').innerHTML = weak.length
      ? weak.map((w) => {
          const cls = w.pct >= 80 ? 'good' : (w.pct >= 60 ? 'warn' : 'bad');
          return '<div class="bar-row"><div class="label">' + escapeHtml(topicLabel(w.topic.id)) +
            '</div><div class="val">' + w.pct + '% · ' + w.seen + ' 题</div>' +
            '<div style="grid-column:1/-1" class="bar ' + cls + '"><i style="width:' + w.pct + '%"></i></div></div>';
        }).join('')
      : '<p class="small muted">做满 3 题以上的模块才会出现在这里。先去刷 20 题吧。</p>';

    /* topic overview */
    $('#specTopics').innerHTML = (window.TOPICS || []).map((t) => {
      const s = Store.topicStats(t.id);
      const pct = s.seen ? Math.round((s.right / s.seen) * 100) : 0;
      const cls = !s.seen ? '' : (pct >= 80 ? 'good' : (pct >= 60 ? 'warn' : 'bad'));
      return '<div class="bar-row">' +
        '<div class="label">' + escapeHtml(t.label) + ' <span class="tiny muted">估 ' + t.weight + ' 分</span></div>' +
        '<div class="val">' + (s.seen ? pct + '%' : '未练') + '</div>' +
        '<div style="grid-column:1/-1" class="bar ' + cls + '"><i style="width:' + pct + '%"></i></div></div>';
    }).join('');

    /* recent attempts */
    const attempts = Store.state.attempts.slice(0, 5);
    $('#specRecent').innerHTML = attempts.length
      ? '<table class="tbl"><thead><tr><th>时间</th><th>模式</th><th>得分</th><th>用时</th></tr></thead><tbody>' +
        attempts.map((a) => '<tr><td>' + new Date(a.ts).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) +
          '</td><td>' + escapeHtml(a.mode) + (a.scope && a.scope !== 'all' ? ' · ' + escapeHtml(topicLabel(a.scope)) : '') +
          '</td><td><b>' + a.score + '</b> / ' + a.total + '</td><td>' + fmtDuration(a.dur) + '</td></tr>').join('') +
        '</tbody></table>'
      : '<p class="small muted">还没有集测记录。建议 D9 用「测试 → 集测」跑一整套 120 分钟。</p>';
  }

  /* ---------------- 计划 ---------------- */
  function renderPlan() {
    const today = todayISO();
    $('#planDays').innerHTML = (window.PLAN || []).map((day) => {
      const rec = Store.state.plan[day.id] || { blocks: [], note: '' };
      const isToday = day.date === today;
      const isPast = day.date < today;
      const doneCount = day.tasks.filter((_, i) => rec.blocks[i]).length;
      return '<section class="card day ' + (isToday ? 'today' : (isPast ? 'past' : '')) + '" id="' + day.id + '">' +
        '<div class="date"><div class="d">' + day.day + '</div><div class="w">' + L(day.week, day.weekEn) + '</div>' +
        '<div class="tiny muted">' + day.date.slice(5).replace('-', '/') + '</div>' +
        '<div class="tiny" style="margin-top:6px">' + (doneCount === day.tasks.length ? '✅' : doneCount + '/' + day.tasks.length) + '</div></div>' +
        '<div>' +
        '<div class="spread"><h3 style="margin:0">' + escapeHtml(L(day.title, day.titleEn)) + '</h3>' +
        '<span class="tiny muted">' + L('约 ' + day.hours + ' 小时', '~' + day.hours + ' h') + '</span></div>' +
        '<div class="tasks">' +
        day.tasks.map((t, i) =>
          '<label class="task' + (rec.blocks[i] ? ' done' : '') + '">' +
          '<input type="checkbox" data-day="' + day.id + '" data-i="' + i + '"' + (rec.blocks[i] ? ' checked' : '') + '>' +
          '<span>' + escapeHtml(L(t.t, t.tEn)) + ' <span class="tiny muted">' + escapeHtml(t.m || '') + '</span></span></label>'
        ).join('') +
        '</div>' +
        '<p class="tiny" style="margin:10px 0 0;color:var(--muted)"><b>' + L('出口标准：', 'Exit criteria: ') + '</b>' + escapeHtml(L(day.exit, day.exitEn)) + '</p>' +
        (day.topics && day.topics.length
          ? '<div class="chips" style="margin-top:8px">' + day.topics.map((id) =>
              '<a class="chip" href="tests.html?topic=' + id + '#practice">' + L('练「' + escapeHtml(topicLabel(id)) + '」', 'Practise “' + escapeHtml(window.I18N ? window.I18N.t(topicLabel(id)) : topicLabel(id)) + '”') + '</a>').join('') + '</div>'
          : '') +
        '<input class="note-input searchbox" style="margin-top:10px;font-size:13px;padding:8px 10px" data-day="' + day.id +
        '" placeholder="当天备注（可选）：卡在哪一步？" value="' + escapeHtml(rec.note || '') + '">' +
        '</div></section>';
    }).join('');

    $$('#planDays input[type=checkbox]').forEach((el) => {
      el.addEventListener('change', () => {
        Store.planToggle(el.dataset.day, Number(el.dataset.i));
        el.closest('.task').classList.toggle('done', el.checked);
        bar();
        headStats();
      });
    });
    $$('.note-input').forEach((el) => {
      el.addEventListener('change', () => { Store.planNote(el.dataset.day, el.value); toast('备注已保存'); });
    });
    bar();
  }

  function bar() {
    const p = planState();
    $('#planPct').textContent = p.pct + '%';
    $('#planSub').textContent = p.done + ' / ' + p.total + ' 项';
    $('#planBar').style.width = p.pct + '%';
  }


  /* ---------------- calendar ---------------- */
  let calCursor = null;   // first day of the displayed month

  function renderCalendar() {
    const box = $('#calendar');
    if (!box) return;
    const now = new Date();
    const todayS = todayISO(now);
    if (!calCursor) calCursor = new Date(now.getFullYear(), now.getMonth(), 1);
    const y = calCursor.getFullYear();
    const m = calCursor.getMonth();
    const first = new Date(y, m, 1);
    const lead = (first.getDay() + 6) % 7;              // Monday-first grid
    const inMonth = new Date(y, m + 1, 0).getDate();
    const active = new Set(Store.state.days || []);
    const examDay = (window.EXAM && window.EXAM.date ? window.EXAM.date.slice(0, 10) : '2026-12-10');
    const EN_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    const label = zh() ? (y + ' 年 ' + (m + 1) + ' 月') : (EN_MONTHS[m] + ' ' + y);
    const wd = zh() ? ['一', '二', '三', '四', '五', '六', '日'] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const pad = (n) => String(n).padStart(2, '0');

    const cells = [];
    const prevLast = new Date(y, m, 0).getDate();
    for (let i = lead; i > 0; i--) {
      cells.push('<div class="cal-cell outside">' + (prevLast - i + 1) + '</div>');
    }
    for (let d = 1; d <= inMonth; d++) {
      const iso = y + '-' + pad(m + 1) + '-' + pad(d);
      const cls = ['cal-cell'];
      if (iso < todayS) cls.push('past');
      if (iso === todayS) cls.push('today');
      if (active.has(iso)) cls.push('active');
      if (iso === examDay) cls.push('exam');
      cells.push('<div class="' + cls.join(' ') + '" title="' + iso + '">' + d + '</div>');
    }
    const trail = (7 - ((lead + inMonth) % 7)) % 7;
    for (let i = 1; i <= trail; i++) {
      cells.push('<div class="cal-cell outside">' + i + '</div>');
    }

    // stats for the side panel
    const inThisMonth = Array.from(active).filter((d) => d.startsWith(y + '-' + pad(m + 1)));
    let streak = 0;
    const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    if (!active.has(todayS)) cursor.setDate(cursor.getDate() - 1);   // allow "not yet today"
    while (active.has(todayISO(cursor))) { streak++; cursor.setDate(cursor.getDate() - 1); }
    const examLeft = Math.max(0, U.daysUntil(examDay + 'T19:00:00')) || 0;

    box.innerHTML =
      '<div class="cal-wrap">' +
      '<div class="cal-main">' +
      '<div class="cal-head">' +
      '<button class="cal-nav" id="calPrev" aria-label="previous month">‹</button>' +
      '<div class="cal-title">' + label + '</div>' +
      '<button class="cal-nav" id="calNext" aria-label="next month">›</button>' +
      '</div>' +
      '<div class="cal-grid">' +
      wd.map((w) => '<div class="cal-wd">' + w + '</div>').join('') +
      cells.join('') +
      '</div>' +
      '<div class="cal-legend">' +
      '<span><i class="lg-today"></i>' + (zh() ? '今天' : 'Today') + '</span>' +
      '<span><i class="lg-active"></i>' + (zh() ? '有学习记录' : 'Activity') + '</span>' +
      '<span><i class="lg-exam"></i>' + (zh() ? '考试日' : 'Exam day') + '</span>' +
      '<span><i class="lg-past"></i>' + (zh() ? '已过去' : 'Past') + '</span>' +
      '</div>' +
      '</div>' +
      '<aside class="cal-side">' +
      '<div class="cal-stat"><span class="k">' + (zh() ? '本月有记录' : 'Active this month') + '</span>' +
      '<span class="v">' + inThisMonth.length + (zh() ? ' 天' : ' d') + '</span></div>' +
      '<div class="cal-stat"><span class="k">' + (zh() ? '连续学习' : 'Current streak') + '</span>' +
      '<span class="v">' + streak + (zh() ? ' 天' : ' d') + '</span></div>' +
      '<div class="cal-stat"><span class="k">' + (zh() ? '距考试' : 'Days to exam') + '</span>' +
      '<span class="v">' + examLeft + (zh() ? ' 天' : ' d') + '</span></div>' +
      '</aside>' +
      '</div>';

    $('#calPrev').addEventListener('click', () => {
      calCursor = new Date(y, m - 1, 1);
      renderCalendar();
    });
    $('#calNext').addEventListener('click', () => {
      calCursor = new Date(y, m + 1, 1);
      renderCalendar();
    });
  }

  /* ---------------- 进度 ---------------- */
  function renderProgress() {
    const q = Store.overallQuiz();
    $('#sSeen').textContent = q.seen;
    $('#sRight').textContent = q.seen ? ('答对 ' + q.right + ' 次') : '还没作答';
    $('#sPct').textContent = q.seen ? q.pct + '%' : '—';

    const at = Store.state.attempts || [];
    $('#sAttempts').textContent = at.length;
    $('#sBest').textContent = at.length
      ? '最高 ' + at.reduce((m, a) => Math.max(m, Math.round((a.score / a.total) * 100)), 0) + '%'
      : '还没考过';

    const c = Store.cardsKnown();
    $('#sCards').textContent = c.pct + '%';
    $('#sCardsSub').textContent = '已掌握 ' + c.known + ' / ' + c.total + ' 张（看过 ' + c.seen + '）';

    $('#topicTable').innerHTML = '<table class="tbl"><thead><tr><th>模块</th><th>答题</th><th>正确率</th><th>估计分值</th></tr></thead><tbody>' +
      (window.TOPICS || []).map((t) => {
        const s = Store.topicStats(t.id);
        const pct = s.seen ? Math.round((s.right / s.seen) * 100) : null;
        const cls = pct == null ? '' : (pct >= 80 ? 'color:var(--good)' : (pct >= 60 ? 'color:var(--warn)' : 'color:var(--bad)'));
        return '<tr><td>' + escapeHtml(t.label) + '</td><td>' + s.seen + '</td>' +
          '<td style="' + cls + ';font-weight:600">' + (pct == null ? '—' : pct + '%') + '</td>' +
          '<td class="muted">' + t.weight + '</td></tr>';
      }).join('') + '</tbody></table>';

    const wrongIds = Object.keys(Store.state.wrong).filter((id) => byId[id]);
    $('#wrongCount').textContent = wrongIds.length ? '(' + wrongIds.length + ' 题)' : '';
    if (!wrongIds.length) {
      $('#wrongList').innerHTML = '<p class="small muted">还没有错题。做错的题会自动进这里，答对一次会减一次。</p>';
    } else {
      wrongIds.sort((a, b) => Store.state.wrong[b].n - Store.state.wrong[a].n);
      $('#wrongList').innerHTML = wrongIds.map((id) => {
        const qq = byId[id];
        return '<div style="border-top:1px solid var(--line);padding:9px 0">' +
          '<div class="row small"><span class="tag topic">' + escapeHtml(topicLabel(qq.topic)) + '</span>' +
          '<span class="tiny muted">' + escapeHtml(id) + ' · 错 ' + Store.state.wrong[id].n + ' 次</span>' +
          '<a class="tiny" style="margin-left:auto" href="tests.html?topic=' + qq.topic + '#practice">去练</a></div>' +
          '<div class="small" style="margin-top:4px">' + inlineMd((qq.stem || '').slice(0, 90)) + (qq.stem && qq.stem.length > 90 ? '…' : '') + '</div>' +
          '</div>';
      }).join('');
    }

    $('#attempts').innerHTML = at.length
      ? '<table class="tbl"><thead><tr><th>时间</th><th>模式</th><th>范围</th><th>得分</th><th>用时</th></tr></thead><tbody>' +
        at.map((a) => '<tr><td>' + new Date(a.ts).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) +
          '</td><td>' + escapeHtml(a.mode) + '</td><td>' + escapeHtml(a.scope === 'all' ? '全部' : topicLabel(a.scope)) +
          '</td><td><b>' + a.score + '</b>/' + a.total + (a.total ? ' <span class="muted tiny">' + Math.round((a.score / a.total) * 100) + '%</span>' : '') +
          '</td><td>' + fmtDuration(a.dur) + '</td></tr>').join('') + '</tbody></table>'
      : '<p class="small muted">还没有记录。建议现在跑一次 20 分钟的小测。</p>';

    renderCalendar();
  }

  /* ---------------- tabs ---------------- */
  const names = ['overview', 'plan', 'progress'];
  const labels = { overview: '总览', plan: '计划', progress: '进度' };
  const panels = {};
  names.forEach((n) => { panels[n] = document.getElementById('panel-' + n); });
  const rendered = {};

  function show(name) {
    if (!panels[name]) name = 'overview';
    names.forEach((n) => { panels[n].hidden = n !== name; });
    $$('.subtab').forEach((t) => t.classList.toggle('on', t.dataset.tab === name));
    if (name === 'overview') renderOverview();
    if (name === 'plan') renderPlan();
    if (name === 'progress') renderProgress();
    window.scrollTo({ top: 0 });
  }

  function fromHash() {
    const h = (location.hash || '').replace('#', '');
    return names.includes(h) ? h : 'overview';
  }

  $$('.subtab').forEach((t) => t.addEventListener('click', (e) => {
    e.preventDefault();
    location.hash = t.dataset.tab;
  }));
  window.addEventListener('hashchange', () => show(fromHash()));

  /* ---------------- plan actions ---------------- */
  $('#jumpToday').addEventListener('click', () => {
    const t = todayISO();
    const day = (window.PLAN || []).find((d) => d.date >= t);
    if (!day) return;
    const el = document.getElementById(day.id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.style.outline = '2px solid var(--accent)';
    setTimeout(() => { el.style.outline = ''; }, 1400);
  });

  $('#clearPlan').addEventListener('click', () => {
    if (!confirm('确定清空所有计划勾选与备注？')) return;
    Store.state.plan = {};
    Store.save();
    renderPlan();
    headStats();
    toast('已清空');
  });

  /* ---------------- data management ---------------- */
  $('#exportBtn').addEventListener('click', () => {
    const blob = new Blob([Store.export()], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'arin5305-progress-' + todayISO() + '.json';
    a.click();
    URL.revokeObjectURL(a.href);
    toast('已导出');
  });

  $('#importFile').addEventListener('change', (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => {
      try {
        Store.import(r.result);
        toast('已导入');
        refresh();
      } catch (err) {
        toast('导入失败：不是合法的进度文件');
      }
    };
    r.readAsText(f);
  });

  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('确定清空全部进度（计划勾选、答题记录、错题、快测、集测记录）？此操作不可恢复。')) return;
    Store.reset();
    refresh();
    toast('已重置');
  });

  /* ---------------- boot ---------------- */
  if (!Store.available) {
    const b = $('#banner');
    b.hidden = false;
    b.innerHTML = '⚠️ 当前浏览器禁用了 localStorage（隐私模式，或直接用 <code>file://</code> 打开），进度只保存在内存里，刷新会丢失。建议用 <code>python3 -m http.server</code> 打开。';
  }
  examLine();
  headStats();
  window.addEventListener('langchange', () => {
    examLine();
    if (!$('#panel-overview').hidden) renderOverview();
    if (!$('#panel-plan').hidden) renderPlan();
    if (!$('#panel-progress').hidden) renderProgress();
  });
  show(fromHash());
})();
