import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const data = JSON.parse(await readFile(new URL('../src/data/demos.json', import.meta.url)));

test('contains exactly three approved preset demos', () => {
  assert.deepEqual(data.demos.map(item => item.keyword), [
    'AI 工作提效', 'AI 工作流搭建', 'AI 内容获客'
  ]);
});

test('page sets a strict GitHub Pages CSP and no-referrer policy', async () => {
  const html = await readFile(new URL('../src/index.html', import.meta.url), 'utf8');
  assert.match(html, /<meta http-equiv=["']Content-Security-Policy["'] content=["'][^"']*default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; frame-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'["']>/);
  assert.match(html, /<meta name=["']referrer["'] content=["']no-referrer["']>/);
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

test('page exposes all required sections and safety disclosure', async () => {
  const html = await readFile(new URL('../src/index.html', import.meta.url), 'utf8');
  for (const id of ['overview', 'evidence', 'demo', 'sample', 'standards', 'boundaries', 'safety']) {
    assert.match(html, new RegExp(`id=["']${id}["']`));
  }
  assert.match(html, /公开静态演示/);
  assert.match(html, /不连接 Hermes、飞书、小红书/);
});
