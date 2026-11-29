/* Stats + data management */
(function () {
  const { $, escapeHtml, inlineMd, topicLabel, toast, fmtDuration, todayISO } = window.U;
  const Store = window.Store;
  const QS = window.QUESTIONS || [];
  const byId = {};
  QS.forEach((q) => { byId[q.id] = q; });

  function render() {
    const q = Store.overallQuiz();
    $('#sSeen').textContent = q.seen;
    $('#sRight').textContent = q.seen ? ('答对 ' + q.right + ' 次') : '还没作答';
    $('#sPct').textContent = q.seen ? q.pct + '%' : '—';

    const at = Store.state.attempts || [];
    $('#sAttempts').textContent = at.length;
    if (at.length) {
      const best = at.reduce((m, a) => Math.max(m, Math.round((a.score / a.total) * 100)), 0);
      $('#sBest').textContent = '最高 ' + best + '%';
    } else {
      $('#sBest').textContent = '还没考过';
    }

    const c = Store.cardsKnown();
    $('#sCards').textContent = c.pct + '%';
    $('#sCardsSub').textContent = '已掌握 ' + c.known + ' / ' + c.total + ' 张（看过 ' + c.seen + '）';

    /* topic table */
    $('#topicTable').innerHTML = '<table class="tbl"><thead><tr><th>模块</th><th>答题</th><th>正确率</th><th>估计分值</th></tr></thead><tbody>' +
      (window.TOPICS || []).map((t) => {
        const s = Store.topicStats(t.id);
        const pct = s.seen ? Math.round((s.right / s.seen) * 100) : null;
        const cls = pct == null ? '' : (pct >= 80 ? 'color:var(--good)' : (pct >= 60 ? 'color:var(--warn)' : 'color:var(--bad)'));
        return '<tr><td>' + escapeHtml(t.label) + '</td><td>' + s.seen + '</td>' +
          '<td style="' + cls + ';font-weight:600">' + (pct == null ? '—' : pct + '%') + '</td>' +
          '<td class="muted">' + t.weight + '</td></tr>';
      }).join('') + '</tbody></table>';

    /* wrong book */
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
          '<a class="tiny" style="margin-left:auto" href="practice.html?topic=' + qq.topic + '">去练</a></div>' +
          '<div class="small" style="margin-top:4px">' + inlineMd((qq.stem || '').slice(0, 90)) + (qq.stem && qq.stem.length > 90 ? '…' : '') + '</div>' +
          '</div>';
      }).join('');
    }

    /* attempts */
    if (!at.length) {
      $('#attempts').innerHTML = '<p class="small muted">还没有记录。建议现在跑一次 20 分钟的小测。</p>';
    } else {
      $('#attempts').innerHTML = '<table class="tbl"><thead><tr><th>时间</th><th>模式</th><th>范围</th><th>得分</th><th>用时</th></tr></thead><tbody>' +
        at.map((a) => '<tr><td>' + new Date(a.ts).toLocaleString('zh-CN', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) +
          '</td><td>' + escapeHtml(a.mode) + '</td><td>' + escapeHtml(a.scope === 'all' ? '全部' : topicLabel(a.scope)) +
          '</td><td><b>' + a.score + '</b>/' + a.total + (a.total ? ' <span class="muted tiny">' + Math.round((a.score / a.total) * 100) + '%</span>' : '') +
          '</td><td>' + fmtDuration(a.dur) + '</td></tr>').join('') + '</tbody></table>';
    }

    /* calendar */
    const days = new Set(Store.state.days || []);
    const out = [];
    const today = new Date();
    for (let i = 27; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const iso = todayISO(d);
      const on = days.has(iso);
      const isExam = iso === '2026-12-10';
      out.push('<div title="' + iso + '" style="width:30px;height:30px;border-radius:7px;display:grid;place-items:center;font-size:11px;' +
        'border:1px solid var(--line);background:' + (on ? 'var(--accent)' : 'var(--surface)') + ';color:' + (on ? 'var(--accent-ink)' : 'var(--muted)') + ';' +
        (isExam ? 'box-shadow:inset 0 0 0 2px var(--warn);' : '') + '">' + d.getDate() + '</div>');
    }
    $('#calendar').innerHTML = out.join('');
  }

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
        render();
      } catch (err) {
        toast('导入失败：不是合法的进度文件');
      }
    };
    r.readAsText(f);
  });

  $('#resetBtn').addEventListener('click', () => {
    if (!confirm('确定清空全部进度（计划勾选、答题记录、错题、记忆卡、机考记录）？此操作不可恢复。')) return;
    Store.reset();
    render();
    toast('已重置');
  });

  render();
})();
