/* 11-day plan page */
(function () {
  const { $, escapeHtml, todayISO, toast } = window.U;
  const Store = window.Store;

  function render() {
    const today = todayISO();
    $('#days').innerHTML = (window.PLAN || []).map((day) => {
      const rec = Store.state.plan[day.id] || { blocks: [], note: '' };
      const isToday = day.date === today;
      const isPast = day.date < today;
      const doneCount = day.tasks.filter((_, i) => rec.blocks[i]).length;
      return '<section class="card day ' + (isToday ? 'today' : (isPast ? 'past' : '')) + '" id="' + day.id + '">' +
        '<div class="date"><div class="d">' + day.day + '</div><div class="w">' + day.week + '</div>' +
        '<div class="tiny muted">' + day.date.slice(5).replace('-', '/') + '</div>' +
        '<div class="tiny" style="margin-top:6px">' + (doneCount === day.tasks.length ? '✅' : doneCount + '/' + day.tasks.length) + '</div></div>' +
        '<div>' +
        '<div class="spread"><h3 style="margin:0">' + escapeHtml(day.title) + '</h3>' +
        '<span class="tiny muted">约 ' + day.hours + ' 小时</span></div>' +
        '<div class="tasks">' +
        day.tasks.map((t, i) =>
          '<label class="task' + (rec.blocks[i] ? ' done' : '') + '">' +
          '<input type="checkbox" data-day="' + day.id + '" data-i="' + i + '"' + (rec.blocks[i] ? ' checked' : '') + '>' +
          '<span>' + escapeHtml(t.t) + ' <span class="tiny muted">' + escapeHtml(t.m || '') + '</span></span></label>'
        ).join('') +
        '</div>' +
        '<p class="tiny" style="margin:10px 0 0;color:var(--muted)"><b>出口标准：</b>' + escapeHtml(day.exit) + '</p>' +
        (day.topics && day.topics.length
          ? '<div class="chips" style="margin-top:8px">' + day.topics.map((id) =>
              '<a class="chip" href="practice.html?topic=' + id + '">练「' + escapeHtml(window.U.topicLabel(id)) + '」</a>').join('') + '</div>'
          : '') +
        '<input class="note-input searchbox" style="margin-top:10px;font-size:13px;padding:8px 10px" data-day="' + day.id +
        '" placeholder="当天备注（可选）：卡在哪一步？" value="' + escapeHtml(rec.note || '') + '">' +
        '</div></section>';
    }).join('');

    window.U.$$('#days input[type=checkbox]').forEach((el) => {
      el.addEventListener('change', () => {
        Store.planToggle(el.dataset.day, Number(el.dataset.i));
        el.closest('.task').classList.toggle('done', el.checked);
        updateBar();
      });
    });
    window.U.$$('.note-input').forEach((el) => {
      el.addEventListener('change', () => { Store.planNote(el.dataset.day, el.value); toast('备注已保存'); });
    });
    updateBar();
  }

  function updateBar() {
    const p = Store.planProgress();
    $('#planPct').textContent = p.pct + '%';
    $('#planSub').textContent = p.done + ' / ' + p.total + ' 项';
    $('#planBar').style.width = p.pct + '%';
  }

  $('#jumpToday').addEventListener('click', () => {
    const t = todayISO();
    const day = (window.PLAN || []).find((d) => d.date >= t);
    if (day) {
      document.getElementById(day.id).scrollIntoView({ behavior: 'smooth', block: 'center' });
      document.getElementById(day.id).style.outline = '2px solid var(--accent)';
      setTimeout(() => { document.getElementById(day.id).style.outline = ''; }, 1400);
    }
  });

  $('#clearPlan').addEventListener('click', () => {
    if (!confirm('确定清空所有计划勾选与备注？')) return;
    Store.state.plan = {};
    Store.save();
    render();
    toast('已清空');
  });

  render();
})();
