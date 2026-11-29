/* ARIN5305 Review — shared store + utils */
(function () {
  'use strict';

  const KEY = 'arin5305.v1';
  const SCHEMA = 1;

  function blank() {
    return {
      v: SCHEMA,
      started: new Date().toISOString(),
      plan: {},          // dayId -> { blocks: [bool], note: '' }
      cards: {},         // cardId -> { box: 0..4, seen, right, wrong, last }
      quiz: {},          // topic -> { seen, right, wrong, last }
      seen: {},          // questionId -> { n, ok, last }
      wrong: {},         // questionId -> { n, last }
      attempts: [],      // { ts, mode, scope, score, total, dur, byTopic }
      days: [],          // ISO dates with any activity
      settings: { theme: 'auto', goal: 30 }
    };
  }

  let memory = blank();
  let available = true;
  try {
    localStorage.setItem(KEY + '.probe', '1');
    localStorage.removeItem(KEY + '.probe');
  } catch (e) {
    available = false;
  }

  function load() {
    if (!available) return memory;
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return blank();
      const data = JSON.parse(raw);
      return Object.assign(blank(), data, { settings: Object.assign(blank().settings, data.settings || {}) });
    } catch (e) {
      console.warn('store: bad data, resetting', e);
      return blank();
    }
  }

  let state = load();

  function save() {
    if (available) {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* quota */ }
    }
    memory = state;
  }

  function touchDay() {
    const d = todayISO();
    if (!state.days.includes(d)) { state.days.push(d); state.days.sort(); }
  }

  const Store = {
    get state() { return state; },
    available,
    save,
    reset() { state = blank(); save(); },
    export() { return JSON.stringify(state, null, 2); },
    import(json) {
      const data = JSON.parse(json);
      state = Object.assign(blank(), data);
      save();
    },

    /* ---- plan ---- */
    planDay(dayId) {
      if (!state.plan[dayId]) state.plan[dayId] = { blocks: [], note: '' };
      return state.plan[dayId];
    },
    planToggle(dayId, i) {
      const day = Store.planDay(dayId);
      day.blocks[i] = !day.blocks[i];
      touchDay(); save();
      return day.blocks[i];
    },
    planNote(dayId, text) {
      Store.planDay(dayId).note = text;
      save();
    },
    planProgress() {
      const total = (window.PLAN || []).reduce((n, d) => n + d.tasks.length, 0);
      let done = 0;
      (window.PLAN || []).forEach((d) => {
        const rec = state.plan[d.id];
        if (!rec) return;
        d.tasks.forEach((_, i) => { if (rec.blocks[i]) done++; });
      });
      return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
    },

    /* ---- quiz ---- */
    recordAnswer(q, correct, mode) {
      state.seen = state.seen || {};
      const rec = state.seen[q.id] || { n: 0, ok: 0, last: 0 };
      rec.n++; if (correct) rec.ok++; rec.last = Date.now();
      state.seen[q.id] = rec;

      state.quiz[q.topic] = state.quiz[q.topic] || { seen: 0, right: 0, wrong: 0, last: 0 };
      const t = state.quiz[q.topic];
      t.seen++;
      if (correct) t.right++; else t.wrong++;
      t.last = Date.now();
      if (!correct) {
        const w = state.wrong[q.id] || { n: 0, last: 0 };
        w.n++; w.last = Date.now();
        state.wrong[q.id] = w;
      } else if (state.wrong[q.id]) {
        state.wrong[q.id].n = Math.max(0, state.wrong[q.id].n - 1);
        if (state.wrong[q.id].n === 0) delete state.wrong[q.id];
      }
      touchDay(); save();
    },
    addAttempt(a) {
      state.attempts.unshift(a);
      if (state.attempts.length > 60) state.attempts.length = 60;
      touchDay(); save();
    },

    /* ---- cards ---- */
    cardGrade(id, knew) {
      const c = state.cards[id] || { box: 0, seen: 0, right: 0, wrong: 0, last: 0 };
      c.seen++; c.last = Date.now();
      if (knew) { c.right++; c.box = Math.min(4, c.box + 1); }
      else { c.wrong++; c.box = 0; }
      state.cards[id] = c;
      touchDay(); save();
    },

    /* ---- derived ---- */
    topicStats(topic) {
      return state.quiz[topic] || { seen: 0, right: 0, wrong: 0 };
    },
    overallQuiz() {
      let seen = 0, right = 0;
      Object.values(state.quiz).forEach((t) => { seen += t.seen; right += t.right; });
      return { seen, right, pct: seen ? Math.round((right / seen) * 100) : 0 };
    },
    cardsKnown() {
      const total = (window.CARDS || []).length;
      let known = 0, seen = 0;
      (window.CARDS || []).forEach((c) => {
        const r = state.cards[c.id];
        if (r) { seen++; if (r.box >= 3) known++; }
      });
      return { known, seen, total, pct: total ? Math.round((known / total) * 100) : 0 };
    },
    weakestTopics(n) {
      const rows = (window.TOPICS || []).map((t) => {
        const s = Store.topicStats(t.id);
        const pct = s.seen ? Math.round((s.right / s.seen) * 100) : null;
        return { topic: t, seen: s.seen, pct };
      }).filter((r) => r.seen >= 3);
      rows.sort((a, b) => a.pct - b.pct);
      return rows.slice(0, n || 3);
    }
  };

  /* ---------------- utils ---------------- */
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  // tiny inline markdown: `code`, **bold**, *em*
  function inlineMd(s) {
    let out = escapeHtml(s);
    out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:]|$)/g, '$1<em>$2</em>');
    return out;
  }

  function todayISO(d) {
    const x = d || new Date();
    return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
  }

  function fmtDuration(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + String(s).padStart(2, '0');
  }

  function daysUntil(target) {
    // calendar-day difference in local time (so "tomorrow 19:00" is 1 day, not 2)
    const t = new Date(target);
    const a = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    const n = new Date();
    const b = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.round((a - b) / 86400000);
  }

  // Code fields may hold Java source, a pipe table (coverage / kill matrices),
  // or a table followed by a caption line. Render tables as real tables.
  function renderCode(code) {
    const all = String(code == null ? '' : code).replace(/\r/g, '').split('\n');
    let i = 0;
    while (i < all.length && all[i].trim() === '') i++;
    const tableLines = [];
    while (i < all.length && all[i].trim().startsWith('|')) { tableLines.push(all[i].trim()); i++; }
    const rest = all.slice(i).join('\n').trim();

    if (tableLines.length < 2) return '<pre><code>' + escapeHtml(code) + '</code></pre>';

    const rows = tableLines.map((l) => l.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()));
    const body = rows.filter((r, idx) => !(idx === 1 && r.every((c) => /^:?-{2,}:?$/.test(c))));
    const head = body.shift() || [];
    const table = '<table class="tbl matrix"><thead><tr>' +
      head.map((h) => '<th>' + inlineMd(h) + '</th>').join('') +
      '</tr></thead><tbody>' +
      body.map((r) => '<tr>' + r.map((c) => '<td>' + inlineMd(c) + '</td>').join('') + '</tr>').join('') +
      '</tbody></table>';
    return table + (rest ? '<p class="small muted" style="margin:-6px 0 12px">' + inlineMd(rest) + '</p>' : '');
  }

  // Some PDFs (course slides, self-assessment) are local-only for copyright
  // reasons. On a published site the links 404 — degrade gracefully.
  function checkAvailable(url, onMissing) {
    if (!/^https?:/.test(location.protocol)) return;   // file:// → keep as is
    fetch(url, { method: 'HEAD' }).then((r) => {
      if (!r.ok) onMissing();
    }).catch(() => { /* offline: keep as is */ });
  }

  // Bilingual content: prefer the *En field when the UI is English.
  function tr(obj, field) {
    if (!obj) return '';
    const en = field + 'En';
    return (window.I18N && window.I18N.lang === 'en' && obj[en] != null && obj[en] !== '') ? obj[en] : obj[field];
  }
  function trArr(obj, field) {
    if (!obj) return [];
    const en = field + 'En';
    return (window.I18N && window.I18N.lang === 'en' && Array.isArray(obj[en]) && obj[en].length) ? obj[en] : (obj[field] || []);
  }

  function toast(msg) {
    let el = $('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
    el.textContent = msg;
    requestAnimationFrame(() => el.classList.add('show'));
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 1900);
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function topicLabel(id) {
    const t = (window.TOPICS || []).find((x) => x.id === id);
    return t ? t.label : id;
  }

  /* ---------------- theme + nav ---------------- */
  function applyTheme() {
    const pref = (Store.state.settings && Store.state.settings.theme) || 'auto';
    const dark = pref === 'dark' || (pref === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const btn = $('#themeBtn');
    if (btn) btn.textContent = dark ? '☀' : '◐';
  }
  function toggleTheme() {
    const dark = document.documentElement.getAttribute('data-theme') === 'dark';
    Store.state.settings.theme = dark ? 'light' : 'dark';
    Store.save(); applyTheme();
  }

  const NAV = [
    ['spec.html', '规格'],
    ['docs.html', '研发'],
    ['tests.html', '测试']
  ];

  function renderChrome(active) {
    const bar = document.createElement('div');
    bar.className = 'topbar';
    bar.innerHTML =
      '<div class="topbar-inner">' +
      '<div class="brand">ARIN5305:<span> Artificial Intelligence in Software Engineering</span></div>' +
      '<nav class="nav">' +
      NAV.map(([href, label]) =>
        '<a href="' + href + '"' + (href === active ? ' class="active"' : '') + '>' + label + '</a>'
      ).join('') +
      '</nav>' +
      '<button class="icon-btn" id="themeBtn" title="切换主题">◐</button>' +
      '<div class="menu-wrap">' +
      '<button class="icon-btn" id="langBtn" title="切换语言" aria-haspopup="true" aria-expanded="false">' +
      '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">' +
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18"/></svg>' +
      '</button>' +
      '<div class="menu" id="langMenu" role="menu" hidden>' +
      '<button role="menuitemradio" data-lang="en" aria-checked="false">English</button>' +
      '<button role="menuitemradio" data-lang="zh" aria-checked="false">中文</button>' +
      '</div></div>' +
      '</div>';
    document.body.insertBefore(bar, document.body.firstChild);
    $('#themeBtn').addEventListener('click', toggleTheme);
    const langBtn = $('#langBtn');
    const langMenu = $('#langMenu');
    if (langBtn && langMenu) {
      langBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = langMenu.hidden;
        langMenu.hidden = !open;
        langBtn.setAttribute('aria-expanded', String(open));
      });
      $$('#langMenu [data-lang]').forEach((b) => {
        b.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.I18N) window.I18N.set(b.dataset.lang);
          langMenu.hidden = true;
          langBtn.setAttribute('aria-expanded', 'false');
        });
      });
      document.addEventListener('click', (e) => {
        if (!e.target.closest('.menu-wrap')) { langMenu.hidden = true; langBtn.setAttribute('aria-expanded', 'false'); }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { langMenu.hidden = true; langBtn.setAttribute('aria-expanded', 'false'); }
      });
      if (window.I18N) window.I18N.refresh();
    }
    applyTheme();
  }

  document.addEventListener('DOMContentLoaded', function () {
    applyTheme();
    const active = document.body.getAttribute('data-page') || 'index.html';
    if (!document.querySelector('.topbar')) renderChrome(active);
  });

  window.Store = Store;
  window.U = {
    $, $$, escapeHtml, inlineMd, todayISO, fmtDuration, daysUntil, toast,
    shuffle, topicLabel, applyTheme, renderChrome, renderCode, checkAvailable, tr, trArr
  };
})();
