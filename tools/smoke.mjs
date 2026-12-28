import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname, resolve, sep } from 'node:path';

const root = resolve(new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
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
    for (const vp of viewports) {
      const mobile = vp.name === 'mobile';
      const context = await browser.newContext({
        ...(mobile ? playwright.devices['iPhone 13'] : {}),
        viewport: { width: vp.width, height: vp.height }, permissions: ['clipboard-read', 'clipboard-write']
      });
      if (mobile) await context.addInitScript(() => Object.defineProperty(navigator, 'standalone', {value:true}));
      // Exercise the copy fallback without opening a native share sheet in automation.
      await context.addInitScript(() => Object.defineProperty(navigator, 'share', {value:undefined}));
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
        if (mobile) {
          const probe = document.querySelector('#measurer');
          const stage = document.querySelector('#stage');
          for (const [height, text, floor] of [[350, '', 25], [innerHeight, '搞什麼', 120]]) {
            const expected = check(height, text);
            if (expected < floor) problems.push('undersized ' + (text || 'prompt'));
            for (const key of ['scrollHeight', 'scrollWidth']) {
              for (const value of [0, 99999]) {
                Object.defineProperty(probe, key, {configurable:true, value});
                try {
                  const size = check(height, text);
                  const box = board.getBoundingClientRect();
                  const css = getComputedStyle(stage);
                  const center = (height + parseFloat(css.paddingTop) - parseFloat(css.paddingBottom)) / 2;
                  if (Math.abs(size - expected) > 1 || Math.abs((box.top + box.bottom) / 2 - center) > 1)
                    problems.push('unstable fit with ' + key + '=' + value);
                } finally {
                  delete probe[key];
                }
              }
            }
          }
        }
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
      await page.click('#shareApp');
      await page.waitForTimeout(150);
      const toastShown = await page.evaluate(() => document.getElementById('shareToast')?.classList.contains('show') || Boolean(document.getElementById('shareStatus')?.textContent));
      if (!toastShown) failures.push(`[${vp.name}] share feedback did not appear`);
      await page.click('#closeGuide');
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
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844), 0 console/pageerror, 0 HTTP>=400, 0 overflow, reload/undo/share ok');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
