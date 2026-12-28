import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {standalone} from '../tools/offline.mjs';
import {fixedPage,versionOf} from '../tools/history.mjs';

const read = file => readFileSync(new URL('../'+file,import.meta.url),'utf8').replaceAll('\r\n','\n');
const html=read('index.html');
const names=JSON.parse(read('tools/directory-names.json'));
const languages='en zh-TW zh-CN ja ko es pt fr de it ru tr ar hi bn id vi th'.split(' ');
const context={navigator:{languages:['nl','zh-TW'],language:'pt-BR'}};
const dictionary=runInNewContext(html.slice(html.indexOf('const I18N ='),html.indexOf('const byId ='))+'\nI18N',context);

test('language fallback honors only the first preference and explicit script',()=>{
  assert.equal(context.automatic(),'en');
  context.navigator.languages=[];
  assert.equal(context.automatic(),'pt');
  for(const [value,result] of Object.entries({'zh-Hant-CN':'zh-TW','zh-Hans-HK':'zh-CN','zh-SG':'zh-CN','bn_BD':'bn','zh-MO':'zh-TW','pt-BR':'pt'}))
    assert.equal(context.normalizeLocale(value),result);
  assert.equal(context.normalizeLocale('constructor'),null);
});

test('all 18 languages have help, phrases, a localized manifest and a landing page',()=>{
  assert.deepEqual(Object.keys(names),languages);
  assert.equal(Object.keys(dictionary).length,18);
  const map=read('sitemap.xml');
  assert.equal((map.match(/<loc>/g)||[]).length,19);
  assert.equal((map.match(/<xhtml:link/g)||[]).length,19*19);
  for(const lang of languages) {
    const words=dictionary[lang];
    for (const key of Object.keys(dictionary.en)) assert.ok(words[key],lang+' '+key);
    assert.ok(words.defaultCommon.length>=5);
    assert.ok(words.author.includes('TaiOne'));
    const manifest=JSON.parse(read(lang==='en'?'manifest.json':'manifest-'+lang+'.webmanifest'));
    assert.equal(manifest.name,names[lang]);
    assert.equal(manifest.short_name,names[lang]);
    assert.equal(manifest.lang,lang);
    assert.equal(manifest.dir,lang==='ar'?'rtl':'ltr');
    const dir=lang.toLowerCase();
    const page=read(dir+'/index.html');
    assert.ok(page.includes('../?lang='+lang+'"'));
    assert.ok(map.includes('<loc>https://peterkuo.github.io/big-text-board/'+dir+'/</loc>'));
    assert.equal((page.match(/rel="alternate"/g)||[]).length,19,lang);
    assert.doesNotMatch(page,/goatcounter|gc\.zgo\.at/i);
    assert.ok(page.includes(words.guide));
  }
});

test('the saved copy is a clean fixed build with the same release, no tracker and no external resources',()=>{
  const file=read('bigTextBoard.html');
  assert.equal(file,standalone(html,read('LICENSE')));
  assert.equal(versionOf(file),versionOf(html));
  assert.match(file,/default-src 'none'/);
  assert.match(file,/Copyright \(c\) 2026 TaiOne/);
  assert.equal((file.match(/id="moreApps"/g)||[]).length,1);
  assert.match(file,/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" aria-label="[^"]*">/);
  assert.match(file,/<span class="byline">by TaiOne<\/span>/);
  assert.equal((file.match(/id="shareApp"/g)||[]).length,1);
  const withoutAllowedUrls=file
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" aria-label="[^"]*">/,'')
    .replace("const SHARE_URL = 'https://peterkuo.github.io/big-text-board/';",'');
  assert.doesNotMatch(withoutAllowedUrls,/<script[^>]*src=|<link |<img |https?:|goatcounter|navigator\.serviceWorker|versions\.js|fetch\(/i);
  for(const [,body] of file.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(body);
  assert.ok(read('sw.js').includes("'./bigTextBoard.html'"));
  for(const size of [180,192,512]) {
    const png=readFileSync(new URL('../icons/board-'+size+'.png',import.meta.url));
    assert.equal(png.readUInt32BE(16),size);
    assert.equal(png.readUInt32BE(20),size);
  }
});

test('next archive uses the current clean copy and isolates data, privacy and language',()=>{
  const archive=fixedPage(read,read('LICENSE'));
  const prefix='archive:bigTextBoard:'+versionOf(html)+':';
  assert.ok(archive.includes('event.key === \''+prefix+'\' + STORAGE_KEYS.private'));
  for (const [,key] of archive.matchAll(/localStorage\.\w+\(([^)]*)\)/g)) assert.ok(key.startsWith("'"+prefix+"' + "));
  assert.equal(archive.match(/<pre id="license">/g).length,1);
  assert.match(archive,/ctrlKey===e.metaKey/);
  for(const [,body] of archive.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(body);
});

test('private messages stay out of drafts and recent history even after opting back in',()=>{
  const saved=new Map();
  const box={board:{value:''},recentList:[], privateMode:false, privateDraft:false,
    STORAGE_KEYS:{text:'draft',recent:'recent',private:'private'},
    stored:k=>saved.get(k), remember:(k,v)=>v===null?saved.delete(k):saved.set(k,v),
    hideSheetToast(){},resetClearRecentConfirm(){},
    updateList:(k,edit)=>saved.set(k,edit(saved.get(k)||[])), loadList:k=>saved.get(k)||[],
    window:{addEventListener(){}},byId:()=>({}),forgetUndo(){},sheet:{classList:{contains:()=>false}}};
  runInNewContext(html.slice(html.indexOf('function prependPhrase('),html.indexOf('function toggleCommonPhrase(')),box);
  box.board.value='public';
  box.saveDraft();
  box.pushRecent('earlier');
  box.setPrivacy(true);
  assert.equal(saved.has('draft'),false);
  box.board.value='private';
  box.saveDraft();
  box.pushRecent(box.board.value);
  box.setPrivacy(false);
  box.saveDraft();
  box.pushRecent(box.board.value);
  assert.equal(saved.has('draft'),false);
  assert.deepEqual([...saved.get('recent')],['earlier']);
  box.board.value='';
  box.saveDraft();
  box.board.value='new';
  box.saveDraft();
  assert.equal(saved.get('draft'),'new');
});

test('an editing tap clears once without clicking through to Undo, while presentation still needs its click',()=>{
  const btnClear=new EventTarget();
  const board={value:'hello'}, undo={hidden:true};
  let clears=0;
  const box={btnClear,board,undo,isEditing:true,clearBoard(){
    clears++;
    board.value='';
    undo.hidden=false;
  }};
  runInNewContext(html.slice(html.indexOf("btnClear.addEventListener('pointerdown'"),html.indexOf("tabCommon.addEventListener('click'")),box);
  const send=type=>btnClear.dispatchEvent(new Event(type,{cancelable:true}));
  assert.equal(send('pointerdown'),false);
  assert.equal(clears,1);
  assert.equal(send('touchend'),false,'the browser must not synthesize a click on Undo');
  box.isEditing=false;
  board.value='next';
  undo.hidden=true;
  assert.equal(send('pointerdown'),true);
  assert.equal(send('touchend'),true);
  assert.equal(clears,1);
  send('click');
  assert.equal(clears,2);
});

test('R2 robustness, design tokens, reduced motion, Open Graph and corrupted-list fallback',()=>{
  for(const token of ['--bg:','--surface:','--ink:','--accent:','--line:','--radius:','--tap-min: 44px'])
    assert.ok(html.includes(token),'missing token '+token);
  assert.match(html,/prefers-reduced-motion:\s*reduce/);
  assert.match(html,/<meta property="og:type" content="website"/);
  assert.match(html,/<meta property="og:title"/);
  assert.match(html,/<meta property="og:description"/);
  assert.match(html,/<meta property="og:image"/);
  assert.match(html,/id="errorBanner"/);
  assert.match(html,/id="shareToast"/);
  assert.match(html,/unhandledrejection/);
  assert.match(html,/bigTextBoard\.schemaVersion/);
  assert.match(html,/e\.key === '\?'/);
  assert.doesNotMatch(html,/localStorage\.clear\(/);
  const store=new Map([['bad','{broken'],['mixed',JSON.stringify([null,123,'  ','ok','second'])]]);
  const box={STORAGE_KEYS:{recent:'mixed'},localStorage:{getItem:k=>store.has(k)?store.get(k):null}};
  const fn=runInNewContext(html.slice(html.indexOf('function loadList('),html.indexOf('const rawSchema ='))+'\nloadList',box);
  assert.deepEqual([...fn('bad',['fallback'])],['fallback']);
  assert.deepEqual([...fn('mixed',['fallback'])],['ok','second']);
});

test('v033 review fixes: thumb-first sheet controls, inline confirm + undo toast, slim Help and WakeLock',()=>{
  assert.ok(html.indexOf('id="phraseList"') < html.indexOf('class="sheet-controls"'), 'phraseList should precede bottom sheet controls');
  assert.ok(html.indexOf('id="addCommonForm"') < html.indexOf('id="sheetHeader"'), 'sheetHeader tabs should sit at the bottom thumb zone');
  assert.match(html,/id="sheetToast"/);
  assert.match(html,/id="sheetToastUndo"/);
  assert.doesNotMatch(html,/\bconfirm\(/,'should not use native browser confirm()');
  assert.match(html,/id="guideMore"/);
  assert.match(html,/id="guideMoreSummary"/);
  assert.match(html,/navigator\.wakeLock/);
  assert.match(html,/body\.presenting #btnClear/);
  assert.doesNotMatch(html,/· GoatCounter/);
  for(const lang of languages) {
    assert.equal(dictionary[lang].guideSteps.length, 2, lang+' guideSteps should be concise 2 lines');
    assert.ok(dictionary[lang].placeholderDesktop.includes('F2'), lang+' placeholderDesktop should mention F2');
  }
});

test('queued phrase actions re-read storage and preserve the original button intent',()=>{
  const saved=new Map(), queue=[];
  function openTab(){
    const box={commonList:[], STORAGE_KEYS:{common:'phrases',recent:'recent'},
      localStorage:{getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)},
      stored:k=>saved.get(k),remember:(k,v)=>saved.set(k,v),
      sheet:{classList:{contains:()=>false}},t:{},
      showSheetToast:(_,undo)=>{box.undo=undo;},withListLock:fn=>queue.push(fn)};
    const part=(start,end)=>html.slice(html.indexOf(start),html.indexOf(end));
    runInNewContext(part('function loadList(', 'const rawSchema =')+
      part('function updateList(', 'function saveDraft(')+
      part('function toggleCommonPhrase(', 'function syncToolbar('),box);
    return box;
  }
  const a=openTab(),b=openTab();
  const flush=()=>{while(queue.length)queue.shift()();return JSON.parse(saved.get('phrases'));};
  a.toggleCommonPhrase('a',false);
  b.toggleCommonPhrase('b',false);
  assert.deepEqual(flush(),['b','a']);
  a.toggleCommonPhrase('b',true,true);
  b.toggleCommonPhrase('b',true,true);
  b.toggleCommonPhrase('c',false);
  assert.deepEqual(flush(),['c','a']);
  a.undo();
  assert.deepEqual(flush(),['b','c','a']);
  a.toggleCommonPhrase('a',true,true);
  b.toggleCommonPhrase('a',false);
  b.toggleCommonPhrase('a',true);
  flush();
  a.undo();
  assert.deepEqual(flush(),['b','c']);
});
