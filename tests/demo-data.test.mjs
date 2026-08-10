import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const data = JSON.parse(await readFile(new URL('../src/data/demos.json', import.meta.url)));

test('contains exactly three approved preset demos', () => {
  assert.deepEqual(data.demos.map(item => item.keyword), [
    'AI 工作提效', 'AI 工作流搭建', 'AI 内容获客'
  ]);
});

test('every demo is explicitly static and contains verification evidence', () => {
  assert.match(data.disclosure, /静态演示/);
  for (const demo of data.demos) {
    assert.ok(demo.steps.length >= 4);
    assert.ok(demo.checks.includes('NOTE_RECORD_OK'));
    assert.match(demo.markdownSample, /笔记内容：/);
    assert.match(demo.markdownSample, /笔记ID：demo-/);
  }
});
