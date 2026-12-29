// The approved scope lives in KNOWLEDGE.md. Review a change against the
// previous independent copy before replacing this fingerprint.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
  .replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

test('keep-big-text-board | 大字顯示與收鍵盤', () => {
  const plan = JSON.parse(read('tools/test-profile.json'));
  const source = plan.sources.find(s => s.id === 'keep-big-text-board');
  assert.equal(source?.kind, 'approved');
  assert.equal(source.source, 'docs/KNOWLEDGE.md');
  assert.equal(plan.status, 'confirmed');
  for (const id of ["main"]) {
    assert.ok(plan.tasks.find(t => t.id === id)?.sources.includes(source.id), 'Detached task ' + id);
  }
  const sections = read(source.source).split(/^## /m)
    .filter(s => s.startsWith(source.section + '\n'));
  assert.equal(sections.length, 1, 'Missing or ambiguous decision source');
  const digest = createHash('sha256').update(sections[0].trim()).digest('hex');
  assert.equal(digest, '99aafa9c0baa06b8e4e52ab6077c2c4fd39b78a72456a570b5c7c0c5be305265', '定案有變動。請比對上次核准的第一層及取代依據，不可自動更新指紋。');
  const fit = read('index.html').match(/function fitText\(\) \{[\s\S]*?function dismissKeyboard\(/)?.[0];
  assert.ok(fit, '找不到 v029 排字區段');
  assert.equal(createHash('sha256').update(fit).digest('hex'), 'a20c2e5f3fef04f8167a65628227572dfb7de64f089682f08d9f2bedc8a1c7f3', '重新比對 v029 排字與收鍵盤');
});
