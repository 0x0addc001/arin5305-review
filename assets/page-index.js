/* Dashboard */
(function () {
  const { $, escapeHtml, daysUntil, topicLabel } = window.U;

  const exam = window.EXAM;
  const d = new Date(exam.date);
  const dateStr = d.toLocaleString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' });

  $('#examLine').textContent = 'FINAL · ' + dateStr + ' · ' + exam.venue + ' · ' + exam.format;

  const days = daysUntil(exam.date);
  $('#countdown').textContent = days > 0 ? days : (days === 0 ? '今天' : '已结束');
  $('#countdownSub').textContent = days > 0 ? '天 · 12 月 10 日 19:00' : dateStr;

  if (!window.Store.available) {
    const b = $('#banner');
    b.hidden = false;
    b.innerHTML = '⚠️ 当前浏览器禁用了 localStorage（可能是隐私模式或用 <code>file://</code> 打开），进度只保存在内存里，刷新会丢失。建议用 <code>python3 -m http.server</code> 打开或使用正常窗口。';
  }

  /* plan */
  const p = window.Store.planProgress();
  $('#planPct').textContent = p.pct + '%';
  $('#planSub').textContent = p.done + ' / ' + p.total + ' 项';

  /* quiz */
  const q = window.Store.overallQuiz();
  $('#quizPct').textContent = q.seen ? q.pct + '%' : '—';
  $('#quizSub').textContent = q.seen ? q.right + ' / ' + q.seen + ' 题正确' : '还没开始';

  /* cards */
  const c = window.Store.cardsKnown();
  $('#cardsPct').textContent = c.pct + '%';
  $('#cardsSub').textContent = c.known + ' / ' + c.total + ' 张';

  /* today */
  const today = window.U.todayISO();
  let day = (window.PLAN || []).find((x) => x.date === today);
  if (!day) {
    const upcoming = (window.PLAN || []).filter((x) => x.date >= today)[0];
    day = upcoming || null;
  }
  if (day) {
    $('#todayTag').textContent = day.day + ' · ' + day.week + ' · 约 ' + day.hours + 'h';
    const rec = window.Store.state.plan[day.id] || { blocks: [] };
    $('#todayTasks').innerHTML = day.tasks.map((t, i) =>
      '<label class="task' + (rec.blocks[i] ? ' done' : '') + '">' +
      '<input type="checkbox" data-day="' + day.id + '" data-i="' + i + '"' + (rec.blocks[i] ? ' checked' : '') + '>' +
      '<span><label style="cursor:pointer">' + escapeHtml(t.t) + '</label> <span class="tiny muted">' + escapeHtml(t.m || '') + '</span></span>' +
      '</label>'
    ).join('');
    $('#todayExit').innerHTML = '<b>出口标准：</b>' + escapeHtml(day.exit);
    window.U.$$('#todayTasks input').forEach((el) => {
      el.addEventListener('change', () => {
        window.Store.planToggle(el.dataset.day, Number(el.dataset.i));
        el.closest('.task').classList.toggle('done', el.checked);
        const pp = window.Store.planProgress();
        $('#planPct').textContent = pp.pct + '%';
        $('#planSub').textContent = pp.done + ' / ' + pp.total + ' 项';
      });
    });
  } else {
    $('#todayTag').textContent = '计划外';
    $('#todayTasks').innerHTML = '<p class="muted small">计划已走完，保持手感即可：每天 20 题 + 一轮记忆卡。</p>';
  }

  /* weak topics */
  const weak = window.Store.weakestTopics(3);
  if (!weak.length) {
    $('#weakList').innerHTML = '<p class="small muted">做满 3 题以上的模块才会出现在这里。先去刷 20 题吧。</p>';
  } else {
    $('#weakList').innerHTML = weak.map((w) => {
      const cls = w.pct >= 80 ? 'good' : (w.pct >= 60 ? 'warn' : 'bad');
      return '<div class="bar-row"><div class="label">' + escapeHtml(topicLabel(w.topic.id)) +
        '</div><div class="val">' + w.pct + '% · ' + w.seen + ' 题</div>' +
        '<div style="grid-column:1/-1" class="bar ' + cls + '"><i style="width:' + w.pct + '%"></i></div></div>';
    }).join('');
  }

  /* topic overview */
  $('#topicOverview').innerHTML = (window.TOPICS || []).map((t) => {
    const s = window.Store.topicStats(t.id);
    const pct = s.seen ? Math.round((s.right / s.seen) * 100) : 0;
    const cls = !s.seen ? '' : (pct >= 80 ? 'good' : (pct >= 60 ? 'warn' : 'bad'));
    return '<div class="bar-row">' +
      '<div class="label">' + escapeHtml(t.label) + ' <span class="tiny muted">估 ' + t.weight + ' 分</span></div>' +
      '<div class="val">' + (s.seen ? pct + '%' : '未练') + '</div>' +
      '<div style="grid-column:1/-1" class="bar ' + cls + '"><i style="width:' + pct + '%"></i></div></div>';
  }).join('');

  /* recent attempts */
  const attempts = window.Store.state.attempts.slice(0, 5);
  if (!attempts.length) {
    $('#recent').innerHTML = '<p class="small muted">还没有机考记录。建议 D9 用「机考」跑一整套 120 分钟。</p>';
  } else {
    $('#recent').innerHTML = '<table class="tbl"><thead><tr><th>时间</th><th>模式</th><th>得分</th><th>用时</th></tr></thead><tbody>' +
      attempts.map((a) => '<tr><td>' + new Date(a.ts).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) +
        '</td><td>' + escapeHtml(a.mode) + (a.scope && a.scope !== 'all' ? ' · ' + escapeHtml(topicLabel(a.scope)) : '') +
        '</td><td><b>' + a.score + '</b> / ' + a.total + '</td><td>' + window.U.fmtDuration(a.dur) + '</td></tr>').join('') +
      '</tbody></table>';
  }
})();
