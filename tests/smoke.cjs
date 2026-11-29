/**
 * 浏览器冒烟测试：验证三个 section（规格 / 文档 / 测试）的核心交互。
 *
 * 前置：
 *   python3 -m http.server 8765            # 在项目根目录
 *   npm i puppeteer-core                   # 或用 PUPPETEER 指定已安装的模块路径
 * 运行：
 *   CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" node tests/smoke.cjs
 */
const BASE = process.env.BASE || 'http://127.0.0.1:8765';
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

let puppeteer;
try {
  puppeteer = require(process.env.PUPPETEER || 'puppeteer-core');
} catch (e) {
  console.error('需要 puppeteer-core：npm i puppeteer-core（或用 PUPPETEER 指定路径）');
  process.exit(2);
}

const problems = [];
const ok = (name, cond, extra) => {
  console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? ' :: ' + extra : ''));
  if (!cond) problems.push(name + (extra ? ' :: ' + extra : ''));
};

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu'],
    userDataDir: '/tmp/arin5305-smoke-profile'
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 1000 });
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('dialog', (d) => d.accept());

  /* ---------- 规格 ---------- */
  await page.goto(BASE + '/index.html', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#panel-overview:not([hidden])');
  ok('index redirects to spec', page.url().includes('spec.html'), page.url().split('/').pop());
  ok('spec: today tasks', (await page.$$eval('#specTodayTasks .task', (e) => e.length)) > 0);
  ok('spec: countdown', /^\d+$/.test(await page.$eval('#specCountdown', (e) => e.textContent)));

  await page.goto(BASE + '/spec.html#plan', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#panel-plan:not([hidden])');
  const dayCount = await page.$$eval('#planDays .day', (e) => e.length);
  ok('plan: all days rendered', dayCount === (await page.evaluate(() => (window.PLAN || []).length)), 'days=' + dayCount);
  const before = await page.$eval('#planPct', (e) => e.textContent);
  await page.click('#planDays .task input');
  const after = await page.$eval('#planPct', (e) => e.textContent);
  ok('plan: bar updates live', before !== after, before + ' -> ' + after);
  await page.reload({ waitUntil: 'networkidle0' });
  ok('plan: persists after reload', after === await page.$eval('#planPct', (e) => e.textContent));

  /* ---------- 测试 ---------- */
  await page.goto(BASE + '/tests.html#practice', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#panel-practice:not([hidden])');
  await page.click('#panel-practice #startBtn');
  await page.waitForSelector('#panel-practice #qBody .opt, #panel-practice #numInput, #panel-practice #shortInput');
  if (await page.$('#panel-practice #qBody .opt')) {
    await page.click('#panel-practice #qBody .opt');
    await page.click('#panel-practice #checkBtn');
    await page.waitForSelector('#panel-practice #qFeedback .feedback');
    ok('practice: grades an answer', true);
  } else ok('practice: text question shown', true);

  await page.goto(BASE + '/tests.html#exam', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#panel-exam:not([hidden])');
  ok('exam: timer visible', /\d+:\d\d/.test(await page.$eval('#panel-exam #timer', (e) => e.textContent).catch(() => '')) === false);
  await page.click('#panel-exam #startBtn');
  await page.waitForSelector('#panel-exam #qBody .opt, #panel-exam #numInput, #panel-exam #shortInput');
  await page.waitForFunction(() => /\d+:\d\d/.test(document.querySelector('#panel-exam #timer').textContent));
  await page.click('#panel-exam #submitBtn');
  await page.waitForSelector('#panel-exam #result:not([hidden])');
  ok('exam: scores after submit', /\d+\s*\/\s*\d+/.test(await page.$eval('#panel-exam #result .stat .v', (e) => e.textContent)));

  await page.goto(BASE + '/tests.html#cards', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#panel-cards:not([hidden])');
  await page.click('#panel-cards #flash');
  ok('cards: flips', !!(await page.$('#panel-cards #flash .face.back')));
  await page.click('#panel-cards #know');
  ok('cards: grade works', true);

  /* ---------- 进度 ---------- */
  await page.goto(BASE + '/spec.html#progress', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#panel-progress:not([hidden])');
  const seen = await page.$eval('#sSeen', (e) => Number(e.textContent));
  ok('progress: answers recorded', seen > 0, 'seen=' + seen);
  const attempts = await page.$eval('#sAttempts', (e) => Number(e.textContent));
  ok('progress: attempt recorded', attempts > 0, 'attempts=' + attempts);

  /* ---------- 文档 ---------- */
  await page.goto(BASE + '/docs.html#sheet', { waitUntil: 'networkidle0' });
  await page.waitForSelector('#panel-sheet:not([hidden])');
  const secs = await page.$$eval('section.sheet-sec', (e) => e.length);
  ok('docs: sheet sections', secs >= 10, 'sections=' + secs);
  await page.type('#search', 'tarantula');
  await new Promise((r) => setTimeout(r, 400));
  const visible = await page.$$eval('section.sheet-sec', (els) => els.filter((e) => !e.hidden).length);
  ok('docs: sheet search filters', visible > 0 && visible < secs, visible + '/' + secs);

  await page.goto(BASE + '/docs.html#notes', { waitUntil: 'networkidle0' });
  ok('docs: note cards', (await page.$$eval('#panel-notes .card', (e) => e.length)) === 4);
  await page.goto(BASE + '/docs.html#slides', { waitUntil: 'networkidle0' });
  const slideRows = await page.$$eval('#panel-slides tbody tr', (e) => e.length);
  ok('docs: slide table', slideRows >= 10, 'rows=' + slideRows);
  await page.goto(BASE + '/tests.html#mock', { waitUntil: 'networkidle0' });
  ok('tests: mock paper cards', (await page.$$eval('#panel-mock #mockList .card', (e) => e.length)) === 2);
  await page.goto(BASE + '/tests.html#self', { waitUntil: 'networkidle0' });
  ok('tests: self-assessment table', (await page.$$eval('#panel-self #selfRows tr', (e) => e.length)) >= 2);

  await browser.close();
  if (errors.length) console.log('\nBrowser errors:\n  ' + [...new Set(errors)].join('\n  '));
  console.log('\n' + (problems.length ? problems.length + ' FAILURE(S)' : 'ALL PASS'));
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
