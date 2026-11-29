/**
 * 浏览器冒烟测试：验证 7 个页面的核心交互（渲染 / 作答 / 判分 / 持久化 / 搜索）。
 *
 * 前置：
 *   npm init -y && npm i puppeteer-core      # 或全局安装后调整 require 路径
 * 运行：
 *   python3 -m http.server 8765 &            # 在项目根目录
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
  if (!cond) problems.push(name);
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

  await page.goto(BASE + '/index.html', { waitUntil: 'networkidle0' });
  ok('index renders today tasks', (await page.$$eval('#todayTasks .task', (e) => e.length)) > 0);
  ok('index countdown', /^\d+$/.test(await page.$eval('#countdown', (e) => e.textContent)));

  await page.goto(BASE + '/practice.html', { waitUntil: 'networkidle0' });
  await page.click('#startBtn');
  await page.waitForSelector('#qBody .opt, #numInput, #shortInput');
  if (await page.$('#qBody .opt')) {
    await page.click('#qBody .opt');
    await page.click('#checkBtn');
    await page.waitForSelector('#qFeedback .feedback');
    ok('practice grades an answer', true);
    await page.click('#nextBtn');
  } else ok('practice shows text question', true);

  await page.goto(BASE + '/exam.html', { waitUntil: 'networkidle0' });
  await page.click('#startBtn');
  await page.waitForSelector('#qBody .opt, #numInput, #shortInput');
  await page.click('#submitBtn');
  await page.waitForSelector('#result:not([hidden])');
  ok('exam submits and scores', /\d+\s*\/\s*\d+/.test(await page.$eval('#result .stat .v', (e) => e.textContent)));

  await page.goto(BASE + '/cards.html', { waitUntil: 'networkidle0' });
  await page.click('#flash');
  ok('cards flip', !!(await page.$('#flash .face.back')));
  await page.click('#know');

  await page.goto(BASE + '/plan.html', { waitUntil: 'networkidle0' });
  await page.click('#days .task input');
  const before = await page.$eval('#planPct', (e) => e.textContent);
  await page.reload({ waitUntil: 'networkidle0' });
  ok('plan persists after reload', before === await page.$eval('#planPct', (e) => e.textContent));

  await page.goto(BASE + '/stats.html', { waitUntil: 'networkidle0' });
  ok('stats records answers', (await page.$eval('#sSeen', (e) => Number(e.textContent))) > 0);

  await page.goto(BASE + '/cheatsheet.html', { waitUntil: 'networkidle0' });
  const secs = await page.$$eval('section.sheet-sec', (e) => e.length);
  ok('cheatsheet sections', secs >= 10, 'sections=' + secs);
  await page.type('#search', 'tarantula');
  await new Promise((r) => setTimeout(r, 400));
  const visible = await page.$$eval('section.sheet-sec', (els) => els.filter((e) => !e.hidden).length);
  ok('cheatsheet search filters', visible > 0 && visible < secs, visible + '/' + secs);

  await browser.close();
  if (errors.length) console.log('\nBrowser errors:\n  ' + [...new Set(errors)].join('\n  '));
  console.log('\n' + (problems.length ? problems.length + ' FAILURE(S)' : 'ALL PASS'));
  process.exit(problems.length ? 1 : 0);
})().catch((e) => { console.error('FATAL', e.message); process.exit(2); });
