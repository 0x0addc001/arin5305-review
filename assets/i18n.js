/* 界面双语：英文（默认）/ 中文。
 *
 * 只翻译 UI 文案与标签；题库、选项、解析、笔记、速查表正文保持中文（那是学习内容）。
 */
(function () {
  const DICT = {
    /* --- nav / sections --- */
    '规格': 'Spec', '研发': 'Docs', '测试': 'Tests',
    '总览': 'Overview', '计划': 'Plan', '进度': 'Progress',
    '速查': 'Cheat sheet', '笔记': 'Notes', '课件': 'Slides',
    '快测': 'Flashcards', '单测': 'Practice', '集测': 'Timed exam',
    '模考': 'Mock paper', '自测': 'Self-assessment',
    '切换主题': 'Toggle theme', '切换语言': 'Switch language',

    /* --- overview --- */
    '加载中…': 'Loading…',
    '距离考试': 'Days left', '天': 'days',
    '计划完成度': 'Plan progress', '项': 'items',
    '单测正确率': 'Practice accuracy', '还没开始': 'Not started yet',
    '快测已掌握': 'Cards mastered',
    '今日任务': "Today's tasks", '完整计划 →': 'Full plan →',
    '最该补的模块': 'Needs work', '详细进度 →': 'Detail →',
    '开始单测': 'Start practice', '按模块看覆盖（估计分值 × 你的正确率）': 'Coverage by module (est. marks × accuracy)',
    '权重来自课件周数与复习课页数': 'weights from lecture hours and review length',
    '最近成绩': 'Recent results',
    '先做计算题模块（D1–D6），LLM/Harness 放后面，记忆更新鲜': 'Do the calculation modules (D1–D6) first; LLM/Harness later stays fresh',
    '跳到今天': 'Jump to today', '清空勾选': 'Clear all',
    '导出 JSON': 'Export JSON', '导入': 'Import', '重置全部': 'Reset all',
    '单测总数': 'Answers recorded', '正确率': 'Accuracy',
    '按所有作答次数统计': 'across all attempts',
    '集测次数': 'Exams taken', '各模块掌握度': 'Mastery by module',
    '错题本': 'Wrong answers', '集测记录': 'Exam history', '学习日历': 'Activity',
    '有作答或勾选任务的日期会点亮；连续天数用来判断节奏有没有断。': 'Days with activity are highlighted — gaps show up fast.',
    '有作答或勾选任务的日期会点亮；灰色是已经过去的日子，今天带描边。': 'Days with activity are highlighted; past days are greyed out and today is outlined.',
    '今天': 'Today', '已结束': 'Finished', '计划外': 'Off-plan', '未练': 'Untouched',
    '备注已保存': 'Note saved', '答对': 'correct', '次': 'times',
    '还没作答': 'no answers yet', '最高': 'best', '还没考过': 'none yet',
    '已掌握': 'mastered',
    '确定清空所有计划勾选与备注？': 'Clear all checked items and notes?',
    '已清空': 'Cleared', '已导出': 'Exported', '已导入': 'Imported',
    '导入失败：不是合法的进度文件': 'Import failed: not a valid progress file',
    '确定清空全部进度（计划勾选、答题记录、错题、快测、集测记录）？此操作不可恢复。': 'Clear all progress (plan, answers, wrong answers, cards, exams)? This cannot be undone.',
    '已重置': 'Reset done',
    '当天备注（可选）：卡在哪一步？': 'Note (optional): where did you get stuck?',

    /* --- practice --- */
    '模块（可多选）': 'Modules (multiple)', '题型': 'Type', '顺序': 'Order',
    '范围': 'Scope', '重置': 'Reset', '开始练习': 'Start', '结束本轮': 'End session',
    '题量': 'Questions', '时长': 'Duration', '开始考试': 'Start exam',
    '全部模块': 'All modules', '全部题目': 'All questions',
    '没做过的': 'Unseen', '随机': 'Random', '按编号': 'By ID',
    '单选': 'Single', '多选': 'Multiple', '计算': 'Numeric', '简答': 'Short',
    '基础': 'Basic', '进阶': 'Advanced', '困难': 'Hard',
    '该模块暂无题目': 'No questions yet',
    '开始作答': 'Get started', '检查答案': 'Check', '跳过': 'Skip',
    '看参考答案': 'Show key', '完成本轮': 'Finish', '再练一次': 'Retry',
    '请先选择选项': 'Pick an option first', '请先填写答案': 'Enter an answer first',
    '✓ 正确': '✓ Correct', '✗ 不正确': '✗ Incorrect', '应选': 'Answer',
    '正确答案': 'Correct answer', '参考答案要点': 'Key points',
    '题库为空：请先运行 tools/build_data.py 生成数据': 'Question bank is empty — run tools/build_data.py',
    '输入答案（可写小数或表达式匹配）': 'Answer (decimals or fractions)',
    '用自己的话写出要点（3–5 条）…': 'Write 3–5 key points in your own words…',
    '答对了': 'Got it right', '没答对': "Didn't get it",

    /* --- exam --- */
    '答题卡': 'Answer sheet', '已答': 'Answered', '已作答': 'answered',
    '标记': 'Flag', '取消标记': 'Unflag', '⚑ 已标记': '⚑ Flagged',
    '交卷': 'Submit', '← 上一题': '← Prev', '下一题 →': 'Next →',
    '放弃本次': 'Abandon',
    '确定交卷？未作答的题按 0 分计。': 'Submit now? Unanswered questions score 0.',
    '集测（超时）': 'Exam (timed out)', '时间到，自动交卷': "Time's up — submitted automatically",
    '已交卷': 'Submitted', '（空）': '(empty)', '空': 'empty',
    '已 +1 分': '+1', '已记录': 'Recorded',
    '放弃本次考试？成绩不会保存。': 'Abandon this exam? The result will not be saved.',
    '输入答案': 'Your answer',
    '写出 3–5 个要点…': 'Write 3–5 key points…',

    /* --- cards --- */
    '模块': 'Module', '掌握度': 'Mastery', '重新开始': 'Restart',
    '没想起来': "Didn't recall", '记住了': 'Got it',
    '这个筛选下没有卡片': 'No cards in this filter',
    '没背过': 'New', '已重置本轮': 'Round reset',
    '不熟 (box ≤ 1)': 'Shaky (box ≤ 1)', '已掌握 (box ≥ 3)': 'Mastered (box ≥ 3)',
    '点击翻面': 'click to flip', '点击翻面（空格）': 'Click to flip (space)',
    '点击卡片翻回正面': 'Click to flip back',
    '· 已掌握': '· mastered',

    /* --- docs --- */
    '文件': 'File', '内容': 'Contents', '用途': 'Purpose',
    '下载 PDF': 'Download PDF', '打印当前页': 'Print',
    '考试范围': 'In scope', '附加阅读': 'Extra reading',
    '主题': 'Topic', '周次': 'Week',
    '四份按主题整理的笔记（含手算例题、模拟题与评分点）。点开在阅读页查看，左上角可回到这里。': 'Four topic notes (worked examples, practice questions, rubrics). Opens in a reading page; use the top-left link to come back.',
    '课程原版幻灯片（本地文件，不随仓库发布）。': 'Original lecture slides (local copies, not published with the repo).',
    '课程 Self Assessment Center 的 testing 部分（含参考答案）。': 'The testing part of the course Self Assessment Center (with answers).',
    '· 换个关键词试试': '· try another keyword',
    '命中': 'Hits',

    /* --- module + group names --- */
    '基本概念': 'Concepts', '图覆盖': 'Graph coverage', '数据流覆盖': 'Data-flow coverage',
    '覆盖率插桩': 'Instrumentation', '单元测试 / JUnit': 'Unit testing / JUnit',
    '随机测试 Randoop': 'Random testing (Randoop)', '符号执行': 'Symbolic execution',
    'Concolic 测试': 'Concolic testing', '搜索式 EvoSuite': 'Search-based (EvoSuite)',
    '故障定位': 'Fault localization', '变异测试': 'Mutation testing',
    '自动程序修复': 'Program repair', 'LLM for SE': 'LLM for SE',
    'Harness 工程': 'Harness engineering',
    '测试基础': 'Testing basics', '自动化测试生成': 'Test generation',
    '定位 · 修复': 'Localise · repair', 'LLM 与 Agent': 'LLM & agents',

    /* --- schedule --- */
    '周日': 'Sun', '周一': 'Mon', '周二': 'Tue', '周三': 'Wed',
    '周四': 'Thu', '周五': 'Fri', '周六': 'Sat',
    '出口标准：': 'Exit criteria: ',
    '做满 3 题以上的模块才会出现在这里。先去刷 20 题吧。': 'Modules with 3+ answers show up here — go answer 20 questions first.',
    '还没有集测记录。建议 D9 用「测试 → 集测」跑一整套 120 分钟。': 'No timed exam yet — run a full 120-minute one on D9.',
    '提示：保留 3 位小数；也可直接写分数（如 4/5）。': 'Hint: 3 decimals, or a fraction such as 4/5.',
    '全部': 'All',

    '答题': 'Answers', '估计分值': 'Est. marks', '提示：': 'Hint: ',
    '还没有错题。做错的题会自动进这里，答对一次会减一次。': 'No wrong answers yet — misses land here and a correct answer removes one.',
    '还没有记录。建议现在跑一次 20 分钟的小测。': 'Nothing yet — try a 20-minute exam now.',
    '100 分 / 120 分钟全真卷，题目与答案分开，用于手写练习。想练手写速度就用这里的纸质卷。': 'A 100-mark / 120-minute paper with questions and answers kept separate, for handwriting practice.',
    '同源题目在集测可自动判分 →': 'Same questions, auto-graded in Timed exam →',
    '课程 Self Assessment Center 的 testing 部分，含参考答案。与笔记、单测重叠的题目，以单测的自动判分版为准。': 'The testing part of the course Self Assessment Center, with answers. Where it overlaps with the notes or Practice, the auto-graded version wins.',
    '课程 Self Assessment Center 里 testing 的四部分全部收录：测试基础 / 图覆盖 / 代码覆盖 / 变异测试，含参考答案。与笔记、单测重叠的题目，以单测的自动判分版为准。': 'All four testing topics from the course Self Assessment Center: testing basics, graph coverage, code coverage and mutation testing, with answers. Where they overlap with the notes or Practice, the auto-graded version wins.',
    '主题': 'Topic', '内容': 'Contents', '用途': 'Purpose',
    '打印全部练习与解答（13 张 A4｜横向 2-up）': 'Print all exercises & solutions (13 landscape sheets, 2-up)',
    '课程原版幻灯片，为本地文件，不随仓库发布。标注“考试范围”的是复习课覆盖的模块，其余可跳过。': 'Original lecture slides, kept locally and not published with the repo. Decks marked “In scope” are covered by the review lecture; the rest can be skipped.',

    /* --- misc --- */
    '去练': 'Practise', '再考一次': 'Again', '回总览': 'Overview',
    '题库': 'Bank'
  };

  /* 拼接出来的动态文案（含数字）用正则兜底 */
  const PATTERNS = [
    [/^(\d+) \/ (\d+) 项$/, '$1 / $2 items'],
    [/^(\d+) \/ (\d+) 题正确$/, '$1 / $2 correct'],
    [/^已答 (\d+) · 正确 (\d+)$/, 'Answered $1 · correct $2'],
    [/^(\d+) \/ (\d+) 已作答$/, '$1 / $2 answered'],
    [/^题库 (\d+) 题 · 已答 (\d+) 题$/, 'Bank $1 · answered $2'],
    [/^题库 (\d+) 题$/, 'Bank $1'],
    [/^符合条件：(\d+) 题$/, '$1 questions match'],
    [/^可选 (\d+) 题 · 实际出题 (\d+) 题 · 限时 (\d+) 分钟$/, '$1 available · $2 questions · $3 min'],
    [/^(\d+) 题$/, '$1 Q'],
    [/^(\d+) 分钟$/, '$1 min'],
    [/^错题本 \((\d+)\)$/, 'Wrong answers ($1)'],
    [/^全部 \((\d+)\)$/, 'All ($1)'],
    [/^当前筛选：(\d+) 张 · 全库 (\d+) 张$/, 'Filter: $1 / $2 cards'],
    [/^当前筛选：(\d+) 张$/, 'Filter: $1 cards'],
    [/^本轮：记住 (\d+) · 已看 (\d+)$/, 'This round: $1 remembered · $2 seen'],
    [/^本轮完成：记住 (\d+) \/ (\d+) · 全库已掌握 (\d+)\/(\d+)$/, 'Round done: $1 / $2 · deck mastered $3/$4'],
    [/^命中 (\d+) 个小节$/, '$1 sections matched'],
    [/^估 (\d+) 分$/, '$1 marks'],
    [/^· 错 (\d+) 次$/, '· wrong $1×'],
    [/^(\d+) 题 · 正确 (\d+)$/, '$1 Q · $2 correct'],
    [/^已答 (\d+) · 正确 (\d+)$/, 'Answered $1 · correct $2'],
    [/^已掌握 (\d+) \/ (\d+) 张（看过 (\d+)）$/, '$1 / $2 mastered ($3 seen)'],
    [/^队?(\d+) 题正确$/, '$1 correct'],
    [/^(\d+) 张$/, '$1 cards'],
    [/^(\d+) 项$/, '$1 items'],
    [/^(\d+) 天$/, '$1 days'],
    [/^计划 (\d+)%$/, 'Plan $1%'],
    [/^单测 (\d+|—)%?$/, 'Practice $1'],
    [/^快测 (\d+)%$/, 'Cards $1%'],
    [/^(\d+) \/ (\d+) 张$/, '$1 / $2 cards'],
    [/^(D\d+) · (\S+) · 约 (\d+)h$/, '$1 · $2 · ~$3h'],
    [/^约 (\d+) 小时$/, '~$1 h'],
    [/^约 (\d+) 小时$/, '~$1 h'],
    [/^练「(.+)」$/, (m) => 'Practise “' + (DICT[m[1]] || m[1]) + '”'],
    [/^(\d+) \/ (\d+) 张（看过 (\d+)）$/, '$1 / $2 mastered ($3 seen)']
  ];

  const SKIP = /^(SCRIPT|STYLE|CODE|PRE|KBD|TEXTAREA|OPTION|svg|SVG)$/;

  const WEEKDAY = { '周日': 'Sun', '周一': 'Mon', '周二': 'Tue', '周三': 'Wed', '周四': 'Thu', '周五': 'Fri', '周六': 'Sat' };

  function translate(text) {
    const t = text.trim();
    if (!t) return text;
    let out = null;
    if (DICT[t] !== undefined) out = text.replace(t, DICT[t]);
    else {
      for (const [re, rep] of PATTERNS) {
        const m = t.match(re);
        if (!m) continue;
        const repl = typeof rep === 'function' ? rep(m) : t.replace(re, rep);
        out = text.replace(t, repl);
        break;
      }
    }
    if (out === null) out = text;
    if (out === text && !/[\u4e00-\u9fff]/.test(t)) return text;
    for (const [zh, en] of Object.entries(WEEKDAY)) {
      if (out.includes(zh)) out = out.split(zh).join(en);
    }
    return out;
  }

  function walk(root, lang) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const n of nodes) {
      const p = n.parentElement;
      if (!p || SKIP.test(p.tagName)) continue;
      if (p.closest('[data-no-i18n]')) continue;
      if (n.__zh === undefined) n.__zh = n.nodeValue;
      const zh = n.__zh;
      const next = lang === 'zh' ? zh : translate(zh);
      if (n.nodeValue !== next) n.nodeValue = next;
    }
    // titles (tooltips)
    root.querySelectorAll('[title]').forEach((el) => {
      if (el.__zhTitle === undefined) el.__zhTitle = el.getAttribute('title') || '';
      const t = el.__zhTitle;
      const next = lang === 'zh' ? t : translate(t);
      if (el.getAttribute('title') !== next) el.setAttribute('title', next);
    });

    // placeholders (inputs / textareas created at any time)
    root.querySelectorAll('input[placeholder], textarea[placeholder]').forEach((el) => {
      if (el.__zhPh === undefined) el.__zhPh = el.getAttribute('placeholder') || '';
      const ph = el.__zhPh;
      const next = lang === 'zh' ? ph : translate(ph);
      if (el.getAttribute('placeholder') !== next) el.setAttribute('placeholder', next);
    });
  }

  const I18N = {
    lang: 'en',
    translate,
    t(text) { return this.lang === 'zh' ? text : translate(text); },
    set(lang) {
      I18N.lang = lang;
      if (window.Store && window.Store.state) {
        window.Store.state.settings = window.Store.state.settings || {};
        window.Store.state.settings.lang = lang;
        window.Store.save();
      }
      document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
      walk(document.body, lang);
      updateToggle();
      window.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
    },
    toggle() { I18N.set(I18N.lang === 'en' ? 'zh' : 'en'); },
    refresh() { walk(document.body, I18N.lang); updateToggle(); },
    walk
  };

  function updateToggle() {
    document.querySelectorAll('#langMenu [data-lang]').forEach((el) => {
      const on = el.dataset.lang === I18N.lang;
      el.classList.toggle('on', on);
      el.setAttribute('aria-checked', String(on));
    });
  }

  window.I18N = I18N;

  /* 同步初始化：后面加载的模块（spec.js 等）要立刻拿到正确语言 */
  (function () {
    let lang = 'en';
    try {
      const raw = localStorage.getItem('arin5305.v1');
      const data = raw ? JSON.parse(raw) : null;
      lang = (data && data.settings && data.settings.lang) || 'en';
    } catch (e) { /* ignore */ }
    I18N.lang = lang;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  })();

  document.addEventListener('DOMContentLoaded', function () {
    walk(document.body, I18N.lang);
    updateToggle();

    // keep re-rendered fragments translated
    let timer = null;
    const obs = new MutationObserver(() => {
      if (timer) return;
      timer = setTimeout(() => {
        timer = null;
        walk(document.querySelector('main') || document.body, I18N.lang);
      }, 20);
    });
    obs.observe(document.body, { childList: true, subtree: true });
  });
})();
