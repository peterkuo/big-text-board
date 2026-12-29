import { createServer } from 'node:http';
import { readFile, copyFile, mkdtemp, unlink, rmdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/[\\/]$/, '');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

function isAllowedFile(rel) {
  if (!rel || rel.includes('..') || rel.startsWith('.') || rel.startsWith('tests/') || rel.startsWith('tools/') || rel.startsWith('docs/')) return false;
  return /^(index\.html|bigTextBoard\.html|version\.js|versions\.js|sw\.js|icon\.svg|manifest\.json|manifest-[a-zA-Z-]+\.webmanifest|icons\/board-\d+\.png|history\/(?:index\.json|v\d+\.html))$/.test(rel);
}

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(new URL('../version.js', import.meta.url), 'utf8').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, ver, offline] = await Promise.all([
    fetch(target),
    fetch(target + 'version.js'),
    fetch(target + 'bigTextBoard.html')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!ver.ok) issues.push(`version.js HTTP ${ver.status}`);
  if (!offline.ok) issues.push(`bigTextBoard.html HTTP ${offline.status}`);
  const verText = ver.ok ? await ver.text() : '';
  if (expected && !verText.includes(expected)) issues.push(`version mismatch: expected ${expected}`);
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/version/bigTextBoard 200)`);
}

async function offlineSmoke(browser) {
  const dir = await mkdtemp(resolve(tmpdir(), '大字板 offline '));
  const offlinePath = pathToFileURL(resolve(dir, '大字 對話板.html'));
  const context = await browser.newContext({offline:true, viewport:{width:320,height:568}, locale:'zh-TW'});
  try {
    await copyFile(resolve(root,'bigTextBoard.html'), offlinePath);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', req => { if (/^https?:/.test(req.url())) errors.push(req.url()); });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'share', {value:async data => { window.shared = data; }});
      function sample() {
        const field = document.querySelector('#board');
        if (!field || getComputedStyle(field).visibility !== 'visible') return requestAnimationFrame(sample);
        window.firstFrame = [document.documentElement.lang, document.documentElement.dir, field.placeholder];
      }
      requestAnimationFrame(sample);
    });
    for (const lang of ['zh-TW','ar']) {
      offlinePath.searchParams.set('lang',lang);
      await page.goto(offlinePath.href);
      await page.waitForFunction(() => window.firstFrame);
      const [actual,dir,placeholder] = await page.evaluate(() => window.firstFrame);
      if (actual !== lang || dir !== (lang === 'ar' ? 'rtl' : 'ltr') || !placeholder.includes('(v'))
        throw Error('Offline first frame ' + lang);
    }
    await page.fill('#board','offline test');
    await page.click('#appHelp');
    await page.click('#shareApp');
    const shared = await page.evaluate(() => window.shared);
    if (shared?.url !== 'https://peterkuo.github.io/big-text-board/' ||
        Object.keys(shared).sort().join(',') !== 'title,url' || shared.title.includes('offline test'))
      throw Error('Unexpected share data');
    const codes = await page.locator('#langSelect option').evaluateAll(opts=>opts.map(o=>o.value).filter(Boolean));
    if (codes.length !== 18) throw Error('Missing locales');
    for (const code of codes) {
      await page.selectOption('#langSelect',code);
      if (!await page.evaluate(() => {
        const dialog = document.querySelector('#appGuide');
        const label = dialog.querySelector('.release');
        const version = label.firstElementChild.getBoundingClientRect();
        const author = label.lastElementChild.getBoundingClientRect();
        const close = dialog.querySelector('#closeGuide').getBoundingClientRect();
        return dialog.scrollWidth <= dialog.clientWidth+1 && Math.abs(version.top-author.top)<1 &&
          (close.right <= version.left || close.left >= author.right) &&
          dialog.querySelectorAll('#instructions strong').length >= 2 &&
          dialog.querySelector('#moreApps').getAttribute('aria-label') &&
          !dialog.querySelector('#download,#update');
      })) throw Error('Offline help layout ' + code);
    }
    await page.click('#closeGuide');
    await page.reload();
    if (await page.inputValue('#board') !== 'offline test' || errors.length)
      throw Error('Offline reload failed ' + errors.join(','));
    await page.evaluate(() => window.dispatchEvent(new ErrorEvent('error',{message:'test recovery'})));
    await page.click('#errorDismissBtn');
    if (await page.inputValue('#board') !== 'offline test') throw Error('Recovery lost the draft');
    const noJS = await browser.newPage({javaScriptEnabled:false,offline:true});
    await noJS.goto(offlinePath.href);
    await noJS.locator('noscript p').first().waitFor({state:'visible'});
    await noJS.close();
  } finally {
    await context.close();
    await unlink(offlinePath);
    await rmdir(dir);
  }
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const server = createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const rel = pathname === '/' ? 'index.html' : pathname.slice(1);
    if (isAllowedFile(rel)) {
      const abs = resolve(root, rel);
      if (abs.startsWith(root + sep)) {
        try {
          const data = await readFile(abs);
          res.writeHead(200, { 'Content-Type': types[extname(rel)] || 'text/plain; charset=utf-8' });
          res.end(data);
          return;
        } catch { /* fallthrough 404 */ }
      }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolveListen => server.listen(0, '127.0.0.1', resolveListen));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];
  const viewports = [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 }
  ];

  try {
    await offlineSmoke(browser);
    for (const vp of viewports) {
      const mobile = vp.name === 'mobile';
      const context = await browser.newContext({
        ...(mobile ? playwright.devices['iPhone 13'] : {}),
        viewport: { width: vp.width, height: vp.height }, permissions: ['clipboard-read', 'clipboard-write']
      });
      if (mobile) await context.addInitScript(() => Object.defineProperty(navigator, 'standalone', {value:true}));
      const page = await context.newPage();
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400 && !res.url().includes('favicon.ico')) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(url, { waitUntil: 'networkidle' });

      const metrics = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
        helpVisible: Boolean(document.getElementById('appHelp')?.getBoundingClientRect().height)
      }));
      if (metrics.overflow) failures.push(`[${vp.name}] horizontal overflow detected`);
      if (!metrics.helpVisible) failures.push(`[${vp.name}] #appHelp not visible`);

      const fit = await page.evaluate(mobile => {
        const board = document.querySelector('#board');
        const vv = window.visualViewport;
        const problems = [];
        const check = (height, text) => {
          Object.defineProperty(vv, 'height', {configurable:true, value:height});
          vv.dispatchEvent(new Event('resize'));
          board.value = text;
          board.dispatchEvent(new Event('input'));
          const rect = board.getBoundingClientRect();
          // v029 permits one horizontal rounding pixel within the 4px padding.
          if (rect.top < 0 || rect.bottom > height + 0.5 ||
              board.scrollHeight > board.clientHeight || board.scrollWidth > board.clientWidth + 1)
            problems.push('clipped at ' + height + 'px, length ' + text.length);
          return parseFloat(board.style.fontSize);
        };
        const small = mobile ? innerHeight - 160 : innerHeight;
        check(small, '');
        check(small, '我現在聽不清楚，請你大聲一點。');
        const typing = mobile ? check(412, '好') : 0;
        const full = check(innerHeight, '好');
        if (full <= typing || full < 340 || full > 380) problems.push('single character outside v029 range');
        if (check(innerHeight, '你好，請慢說') >= full) problems.push('shortening did not enlarge text');
        const promptSize = check(innerHeight, '');
        for (const key of ['scrollWidth', 'scrollHeight']) {
          const read = Object.getOwnPropertyDescriptor(Element.prototype, key).get;
          Object.defineProperty(board, key, {configurable:true, get:() => read.call(board) + 1});
          try {
            for (const [text, expected] of [['', promptSize], ['好', full]]) {
              board.value = text;
              board.dispatchEvent(new Event('input'));
              if (parseFloat(board.style.fontSize) < expected - 1)
                problems.push('rounding pixel collapsed font: ' + key);
            }
          } finally {
            delete board[key];
          }
        }
        delete vv.height;
        vv.dispatchEvent(new Event('resize'));
        return problems;
      }, mobile);
      failures.push(...fit.map(problem => '[' + vp.name + '] ' + problem));

      if (mobile) {
        const viewport = (height, offsetTop) => page.evaluate(values => {
          for (const [key, value] of Object.entries(values))
            Object.defineProperty(visualViewport, key, {configurable:true, value});
          visualViewport.dispatchEvent(new Event('resize'));
        }, {height, offsetTop});
        await page.tap('#board');
        await viewport(412, 82);
        await page.fill('#board', '好');
        await page.tap('#btnDone');
        // A stale keyboard offset must not move the restored board off screen.
        await viewport(vp.height, 132);
        await page.waitForTimeout(550);
        const restored = await page.locator('#board').evaluate(board => {
          const rect = board.getBoundingClientRect();
          const app = document.querySelector('#app').getBoundingClientRect();
          return board.value === '好' && !board.readOnly && document.body.classList.contains('presenting') &&
            parseFloat(board.style.fontSize) >= 340 && app.top === 0 && app.height === innerHeight &&
            rect.top >= 0 && rect.bottom <= innerHeight && rect.height >= 340 && board.scrollTop === 0;
        });
        if (!restored) failures.push('Done did not restore full-screen text');
        await viewport(vp.height, 0);
      }

      await page.fill('#board', 'Hello smoke');
      await page.reload({ waitUntil: 'networkidle' });
      const restored = await page.inputValue('#board');
      if (restored !== 'Hello smoke') failures.push(`[${vp.name}] draft not restored after reload`);

      await page.click('#btnClear');
      const undoHidden = await page.getAttribute('#undo', 'hidden');
      if (undoHidden !== null) failures.push(`[${vp.name}] #undo not shown after clear`);
      await page.click('#undo');
      if ((await page.inputValue('#board')) !== 'Hello smoke') failures.push(`[${vp.name}] undo did not restore text`);

      await page.click('#appHelp');
      await page.click('#closeGuide');
      const other = await context.newPage();
      await other.goto(url, {waitUntil:'networkidle'});
      await Promise.all([page, other].map(tab => tab.keyboard.press('F2')));
      async function add(tab, text) {
        await tab.fill('#addCommonInput', text);
        await tab.click('#btnAddCommon');
        await tab.waitForFunction(() => !document.querySelector('#addCommonInput').value);
      }
      const phrase = (tab, text) => tab.locator('.phrase-row').filter({hasText:text});
      await Promise.all([add(page, 'first-tab'), add(other, 'second-tab')]);
      await phrase(page, 'second-tab').waitFor();
      await phrase(other, 'first-tab').waitFor();
      await phrase(page, 'first-tab').locator('.icon-btn').click();
      await phrase(other, 'first-tab').waitFor({state:'detached'});
      await add(other, 'later-edit');
      await page.click('#sheetToastUndo');
      await phrase(other, 'first-tab').waitFor();
      await page.reload({waitUntil:'networkidle'});
      await page.keyboard.press('F2');
      for (const text of ['first-tab','second-tab','later-edit']) await phrase(page, text).waitFor();
      await page.click('#tabRecent');
      await phrase(page, 'Hello smoke').waitFor();
      page.once('dialog', dialog => dialog.accept());
      await page.click('#btnClearRecent');
      await phrase(page, 'Hello smoke').waitFor({state:'detached'});
      await page.click('#sheetToastUndo');
      await phrase(page, 'Hello smoke').waitFor();
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop + mobile, layout, reload, help, two-tab phrases and undo');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
