// Preview is local. Publication separately verifies the live remote before pushing.
import {execFileSync} from 'node:child_process';
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {versionOf} from './history.mjs';
import {build as buildOffline} from './offline.mjs';

const git = (...args) => execFileSync('git', args, {encoding:'utf8', stdio:'pipe'}).trim();
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');
const source = 'index.html';

export function nextVersion(previous) {
  const number = previous === null ? 0n : BigInt(versionOf(previous).slice(1));
  return 'v' + String(number + 1n).padStart(3, '0');
}

// An explicitly numbered follow-up can build on one committed preview awaiting deployment.
// This changes numbering only. Publication still verifies and archives the deployed commit.
export function previewBase(remote) {
  const base = process.env.BOARD_PREVIEW_BASE;
  if (!base || base === remote) return remote;
  if (!/^[a-f0-9]{40}$/.test(base) || git('rev-parse',base+'^') !== remote)
    throw Error('Expected a committed preview directly after origin/main');
  git('merge-base','--is-ancestor',base,'HEAD');
  const version = nextVersion(git('show',remote+':index.html'));
  for (const file of ['index.html','bigTextBoard.html']) {
    if (versionOf(git('show',base+':'+file)) !== version) throw Error('Unverified preview version');
  }
  return base;
}

export function preparePreview() {
  const content = read(source);
  const current = versionOf(content);
  let previous = null;
  if (existsSync('.git')) {
    const remote = git('branch','-r','--list','origin/main','--format=%(objectname)');
    if (remote) {
      git('merge-base','--is-ancestor',remote,'HEAD');
      if (remote === git('rev-parse','HEAD') && !git('status','--porcelain')) {
        return current; // Viewing an unchanged checkout does not start a release.
      }
      previous = git('show',previewBase(remote)+':'+source);
    }
  }
  const candidate = nextVersion(previous);
  if (current !== candidate) {
    if (previous === null || current !== versionOf(previous)) {
      throw Error('Check origin/main and the local preview version. Refusing to overwrite '+current);
    }
    const updated = content.replace(/const APP_VERSION\s*=\s*'v\d+';/, "const APP_VERSION = '"+candidate+"';");
    if (versionOf(updated) !== candidate) throw Error('Check APP_VERSION before previewing');
    writeFileSync(source, updated);
  }
  buildOffline();
  return candidate;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('Preview',preparePreview());
}
