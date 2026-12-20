// Only archive the reviewed published commit, never a live editor or local profile.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const name='bigTextBoard';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:24*1024*1024}).replaceAll('\r\n','\n');
const read=f=>readFileSync(f,'utf8').replaceAll('\r\n','\n');
const index='history/index.json';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
export function versionOf(html) {
  const m=html.match(/const APP_VERSION\s*=\s*'v(\d+)'/) ||
    (name==='bigTextBoard' && html.match(/placeholder="[^"]*\(v(\d+)\)"/));
  if (!m) throw Error('Missing published version');
  return 'v'+String(Number(m[1])).padStart(3,'0');
}

// Install a local save action on the hosted archive. The file itself needs no server.
function saveCopy(filename,labels) {
  if (!/^https?:$/.test(location.protocol)) return;
  const link=document.createElement('a');
  link.href=location.pathname;
  link.download=filename;
  const help=document.getElementById('appGuide')||document.getElementById('about-pane-guide');
  const render=()=>{
    const lang=document.documentElement.lang;
    link.textContent=labels[lang]||(/^zh/i.test(lang)?labels[/Hans|CN/i.test(lang)?'zh-CN':'zh-TW']:labels[lang.split('-')[0]]||labels.en);
  };
  render();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  link.style.cssText='display:inline-flex;align-items:center;min-height:44px;padding:0 10px;text-decoration:underline;color:inherit';
  if (help) help.prepend(link);
  else {
    link.style.cssText+=';position:fixed;right:6px;bottom:6px;z-index:30;background:#fff;color:#222;border-radius:10px';
    document.body.append(link);
  }
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.shiftKey||e.ctrlKey===e.metaKey||e.key.toLowerCase()!=='s')return;
    e.preventDefault();
    if(!e.repeat)link.click();
  },true);
}

export function fixedPage(source,license) {
  let html=source('index.html').replace('<script defer src="./versions.js"></script>','');
  const version=versionOf(html);
  // Modern releases already contain a reviewed, immutable offline build.
  const standalone = html.includes('<!-- site:download -->');
  if (standalone) {
    html=source('bigTextBoard.html');
    if(versionOf(html)!==version || !html.includes(license.trim())) throw Error('Review release build');
  }
  // Bundle the source assets from this release, including KeyFlow's deferred scripts.
  const scripts=[];
  html=html.replace(/<script defer src="(js\/[\w.-]+\.js)"><\/script>/g,(_,path)=>{
    const body=source(path);
    if (/<\/script/i.test(body)) throw Error('Check '+path);
    scripts.push('<script>\n'+body+'\n</script>');
    return '';
  }).replace(/<link rel="stylesheet" href="styles\.css"\s*\/?>/g,()=>'<style>'+source('styles.css')+'</style>');
  html=html.replace(/<link\b[^>]*>/gi,'').replace(/<meta [^>]*(?:google-site-verification|property="og:|name="twitter:)[^>]*>/gi,'')
    .replace(/<script [^>]*(?:goatcounter|gc\.zgo\.at)[^>]*><\/script>/gi,'')
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi,(block,attrs,body)=>{
      if (/goatcounter\.com|gc\.zgo\.at/i.test(body)) {
        if (name!=='typingStudio') {
          if (body.length>8500) throw Error('Review analytics removal');
          return '';
        }
        // Studio's analytics were at the end of its DOMContentLoaded listener.
        const start=body.includes('// Count public page visits only.') ? body.indexOf('// Count public page visits only.') :
          body.lastIndexOf("if (typeof location",body.indexOf('gc.dataset.goatcounter'));
        const end=body.indexOf('// Keep the current session');
        if(start<0||end<start)throw Error('Review Studio analytics');
        body=body.slice(0,start)+'\n});\n'+body.slice(end);
      }
      if(body.includes('navigator.serviceWorker')){
        const pos=body.indexOf("if (location.protocol === 'file:' || !('serviceWorker' in navigator)) return;");
        if(pos<0||!body.includes('Keep the current session'))throw Error('Review old updater');
        body=body.slice(0,pos).replace(/status\.textContent\s*=[^;]*;/,'status.textContent = t[8] || "";')+'\n})();\n';
      }
      return '<script'+attrs+'>'+body+'</script>';
    });
  if (name==='bigTextBoard') html=html.replace(/window\.SpeechRecognition\s*\|\|\s*window\.webkitSpeechRecognition/g,'null');
  const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'";
  if(!standalone)html=html.replace('<head>','<head>\n<meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="'+policy+'">')
    .replace('</body>',()=>scripts.join('\n')+'\n</body>');
  // Offline snapshots have no multiplayer connection. Keep the training content intact.
  if(/goatcounter\.com|gc\.zgo\.at|navigator\.serviceWorker|<script[^>]+src=|\bfetch\s*\(|XMLHttpRequest|sendBeacon|indexedDB\.|document\.cookie|localStorage\.(?!setItem\(|getItem\(|removeItem\()|sessionStorage\.(?!setItem\(|getItem\(|removeItem\()/i.test(html))throw Error('Unexpected network or storage dependency');
  const key='archive:'+name+':'+version+':';
  html=html.replace(/\b(localStorage|sessionStorage)\.(getItem|setItem|removeItem)\(/g,(_,storage,method)=>storage+"."+method+"('"+key+"' + ");
  if(standalone) html=html.replace("event.key === STORAGE_KEYS.private","event.key === '"+key+"' + STORAGE_KEYS.private");
  if(name==='typingStudio')license+='\n\n'+source('THIRD_PARTY_LICENSES.md');
  const save='\n<script>\n('+saveCopy.toString().replaceAll('\r\n','\n')+')('+JSON.stringify(name+'-'+version+'.html')+',{"en":"Download offline HTML","zh-TW":"下載離線版 HTML","zh-CN":"下载离线版 HTML","ja":"オフライン版 HTML を保存","ko":"오프라인 HTML 다운로드","es":"Descargar HTML sin conexión","pt":"Baixar HTML para uso offline","fr":"Télécharger le fichier HTML hors ligne","de":"HTML für die Offline-Nutzung laden","it":"Scarica HTML per l’uso offline","ru":"Скачать HTML для работы офлайн","tr":"Çevrimdışı HTML dosyasını indir","ar":"تنزيل ملف HTML للعمل دون اتصال","hi":"ऑफ़लाइन इस्तेमाल के लिए HTML डाउनलोड करें","bn":"অফলাইনে ব্যবহারের জন্য HTML ডাউনলোড করুন","id":"Unduh HTML untuk penggunaan offline","vi":"Tải tệp HTML dùng ngoại tuyến","th":"ดาวน์โหลด HTML สำหรับใช้ออฟไลน์"});\n</script>';
  if(standalone) return html.replace('</body>',()=>save+'\n</body>');
  return html.replace('</body>',()=>'\n<pre hidden>'+escape(license)+'</pre>'+save+'\n</body>').replace(/[ \t]+$/gm,'').trimEnd()+'\n';
}

export function archiveRelease(sha) {
  if(!/^[a-f0-9]{40}$/.test(sha))throw Error('Full published commit required');
  // Early Pages deployments predate a history rewrite. Only accept verified identical HTML.
  const verified={
  "37a69e565e5789db4673cd2590dae4c8d8ddbcb9": "46a777f4ec396227a6b0b650103894be82d52f1b",
  "0587b60e1a5e5f5be7b95e245559377ae83112e2": "805d7372c6228df0848a7835346d502dbf2e7c75",
  "4fb613cc93959cb48f73feeaed369e4067cf038e": "7c5cd564412a5a55db21c09b612fd12c24048ec5",
  "b68a84a9478401fe396ae48682c54cb5e8ae4ac2": "be8df0a84f37e7ea8aac9a5abe1c2166aa34294b",
  "7729d5bdb01aa1a418b9ee5c4c91e8fee1d10203": "aff80dbb87c145b8e713ae19cf5e502f2ac60155",
  "670bfa6fc7c3e59518caec9971f711b8db92b0c6": "554a02b81388e8b655de76683aa8a25e0b4ce840",
  "0b707b66291851d3b413809bf39f362e2d2cafe9": "6eaf4617dbf0dbcc230ee05ca26b91df40e02c51",
  "b5ffe288b634816b5a515527f11a5e3d922aed8e": "53ae1ee67e1600ebf6fed3b34116558b10a08359",
  "8559467c18204c49af9f6e9413dae9b3bfa32823": "536c4b2b1b1e52bbe04f0da8c9ee21467ac548e3",
  "9ff9789466c1529288915dfe92c6663ec916a824": "da2372ab8d4388e5f93f054a54b8114d3abec17c",
  "310b41c206e7a8ae042b44432da88e0ff5f46d11": "a5262124dee3a54ab23661cade545f54be1f734e",
  "a97215089e05a6ec525cd4103b6b28929e74ca1b": "27122add958126b46b2efa9b59867d7dfeea39d8",
  "36f03ada650226c6c150b31be589a13e47b725f8": "7a2971e8af0741e59b34e49ed36ae465a2658ea3",
  "1a63e1b23f390fdcab31c0f5f5cb4f727a6d092a": "2f1ede0d31451e0ce46381adffa88f9e4e0fc4b6",
  "4e0c6ab8eb4128066c5f5190bab0ff084a4f71e3": "918ef0e6d2ab1e54979b4d271c6e5b6620c36df1",
  "a8299ebfce8781ec11817741a48734f0c0e3ea7a": "b7e8847c30329a6e6fbd9e48e11715adbe3d4c2e",
  "cf534c2d61493712d7b8c61af71f5bc7318533a7": "284da59185b00cde80c5334f261f97b399889261",
  "c859a1681e16208579644a9d82633a110afce7f4": "1562fa3133fd0d63b287a2d63184e59d43633a63"
};
  const base=verified[sha] || sha;
  git('merge-base','--is-ancestor',base,'origin/main');
  if(base!==sha && git('rev-parse',sha+':index.html')!==git('rev-parse',base+':index.html'))throw Error('Deployment differs');
  const source=f=>git('show',sha+':'+f);
  const version=versionOf(source('index.html'));
  if(JSON.parse(read('tools/blocked-versions.json')).includes(version))return [];
  const rows=JSON.parse(read(index)),file='history/'+version+'.html';
  const previous=rows.find(row=>row.version===version);
  const date=git('show','-s','--format=%cs',sha).trim();
  const license=git('ls-tree','--name-only',sha,'--','LICENSE').trim()?source('LICENSE'):read('LICENSE');
  if(!license.trim())throw Error('Check license');
  const html=fixedPage(source,license);
  if(previous){
    if(previous.commit!==sha||previous.date!==date||read(file)!==html)throw Error('Conflicting '+version);
    return [];
  }
  if(existsSync(file)&&read(file)!==html)throw Error('Existing '+file);
  rows.push({version,date,commit:sha});
  rows.sort((a,b)=>Number(b.version.slice(1))-Number(a.version.slice(1)));
  writeFileSync(file,html);
  writeFileSync(index,JSON.stringify(rows,null,2)+'\n');
  return [file,index];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const sha of process.argv.slice(2))archiveRelease(sha);
}
