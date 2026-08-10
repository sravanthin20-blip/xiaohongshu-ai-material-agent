import test from 'node:test';
import assert from 'node:assert/strict';
import { getDemoById, formatMetricLabel } from '../src/app.mjs';

test('selects only an existing preset demo', () => {
  const demos = [{ id: 'workflow', keyword: 'AI 工作流搭建' }];

  assert.equal(getDemoById(demos, 'workflow').keyword, 'AI 工作流搭建');
  assert.equal(getDemoById(demos, 'unknown'), null);
});

test('uses batch wording for metrics', () => {
  assert.equal(
    formatMetricLabel({ notes: 10, accounts: 3 }),
    '本批采集笔记数 10 · 本批采集账号数 3'
  );
});
