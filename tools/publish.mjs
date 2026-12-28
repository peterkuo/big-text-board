// Run only after explicit Git and GitHub Pages approval.
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {nextVersion,previewBase} from './prepare-preview.mjs';
import {archiveRelease,versionOf} from './history.mjs';

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:32*1024*1024}).trim();
const node=(...args)=>execFileSync(process.execPath,args,{stdio:'inherit'});
const read=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n');
const origin='https://github.com/peterkuo/big-text-board.git';
const api=path=>JSON.parse(execFileSync('gh',['api','--hostname','github.com','repos/peterkuo/big-text-board/'+path],{encoding:'utf8'}));
function verifyDeployment(remote) {
  const [job]=api('deployments?environment=github-pages&per_page=1');
  if(job?.sha!==remote || api('deployments/'+job.id+'/statuses?per_page=1')[0]?.state!=='success')
    throw Error('Confirm previous Pages deployment before archiving');
}
function synchronize() {
  // The shared publisher verifies the exact deployment and retries idempotently.
  try { node('../webapp-kit/tools/public-directory.mjs'); }
  finally { node('../webapp-kit/tools/catalog.mjs','--refresh'); }
}
function publish(){
  if(git('branch','--show-current')!=='main'||git('status','--porcelain'))throw Error('Commit the intended changes on main first');
  if(git('remote','get-url','origin')!==origin || git('remote','get-url','--push','--all','origin')!==origin)
    throw Error('Check release destination');
  git('fetch','origin','main');
  const remote=git('rev-parse','FETCH_HEAD');
  if(remote===git('rev-parse','HEAD')) {
    console.log('Already published',remote);
    if(git('ls-tree','--name-only',remote,'--','version.js')) synchronize();
    return;
  }
  git('merge-base','--is-ancestor',remote,'HEAD');
  verifyDeployment(remote);
  const version=nextVersion(git('show',previewBase(remote)+':index.html'));
  if(versionOf(read('index.html'))!==version)throw Error('Prepare and review '+version+' with node tools/prepare-preview.mjs before publishing');
  const files=archiveRelease(remote);
  node('--test');
  if(files.length && git('status','--porcelain','--',...files)){
    git('add','--',...files);
    git('diff','--cached','--check');
    if(git('diff','--name-only')||git('ls-files','--others','--exclude-standard'))throw Error('Review unexpected build changes');
    git('commit','-m','release: '+version,'--',...files);
  }
  git('push','-u','origin','main');
  const sha=git('rev-parse','HEAD');
  if(git('ls-remote','origin','refs/heads/main').split(/\s/)[0]!==sha)throw Error('Check remote main');
  console.log(version,sha);
  synchronize();
}
publish();
