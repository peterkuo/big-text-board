import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read = name => readFileSync(new URL('../'+name, import.meta.url),'utf8');

test('the initial prompt and Help share a padded integer release',()=>{
  const html=read('index.html');
  const [,version]=html.match(/const APP_VERSION = '(v(?:\d{3}|[1-9]\d{3,}))';/);
  assert.ok(html.includes("board.placeholder = (isTouch ? t.placeholderTouch : t.placeholderDesktop) + ' (' + APP_VERSION + ')';"));
  assert.doesNotMatch(html, /id="release"|pullHint|pull-hint/);
  assert.match(html,/點這裡輸入，或往下滑看常用句…/);
  assert.equal(read('version.js').trim(), "const RELEASE = '"+version+"';");
  assert.ok(html.includes("el('appVersion').textContent = APP_VERSION"));
  for(const [,source] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(source);
});

test('manual update accepts padding once, never downgrades, and still accepts the next release',async()=>{
  const version=v=>new Response("const APP_VERSION = '"+v+"';");
  let local='v22',remote='v022',writes=0,fail=false;
  const cache={
    match:async()=>version(local),
    addAll:async()=>{if(fail)throw Error('offline');local=remote;writes++}
  };
  const context={self:{registration:{scope:'https://example.org/board/'},addEventListener(){}},
    caches:{open:async()=>cache},Request:class {},fetch:async()=>version(remote)};
  runInNewContext(read('sw.js'),context);
  const update=()=>context.refresh('webapp:https://example.org/board/:manual',true);
  fail=true;
  await assert.rejects(update(),/offline/);
  assert.equal(local,'v22');
  fail=false;
  assert.equal(await update(),22);
  assert.equal(local,'v022');
  for(remote of ['v022','v22','v021'])assert.equal(await update(),22);
  assert.equal(writes,1);
  remote='v023';
  assert.equal(await update(),23);
  assert.equal(writes,2);
  local='v999';remote='v1000';
  assert.equal(await update(),1000);
});
