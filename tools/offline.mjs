import {readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {versionOf} from './history.mjs';

const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');
export function standalone(source, license) {
  const policy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'";
  const html = source.replace(/<!-- site:(\w+) -->[\s\S]*?<!-- \/site:\1 -->/g, '')
    .replace(/^[ \t]*\/\*\s*\*\/\n/gm,'')
    .replace(/^[ \t]*<(?:link\b[^>]*|meta [^>]*(?:google-site-verification|property="og:)[^>]*)>\n/gm,'')
    .replace('<head>', '<head>\n  <meta name="robots" content="noindex">\n  <meta http-equiv="Content-Security-Policy" content="'+policy+'">')
    .replace(/^[ \t]+$/gm,'').replace(/\n{3,}/g,'\n\n');
  const withoutAllowedUrls = html
    .replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer" aria-label="[^"]*">/, '')
    .replace("const SHARE_URL = 'https://peterkuo.github.io/big-text-board/';", '');
  if (!html.includes(license.trim()) || /goatcounter|navigator\.serviceWorker|<script[^>]+src=|<link\b|fetch\(|<!-- site:|https?:\/\//i.test(withoutAllowedUrls))
    throw Error('Review offline dependencies or license');
  return html;
}

export function build() {
  const source = read('index.html');
  const page = standalone(source,read('LICENSE'));
  writeFileSync('bigTextBoard.html',page);
  writeFileSync('version.js',"const RELEASE = '"+versionOf(source)+"';\n");
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) build();
