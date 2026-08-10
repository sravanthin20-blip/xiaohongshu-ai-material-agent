import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const distDirectory = path.join(projectRoot, 'dist');

async function listRelativeFiles(directory, relativeDirectory = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const relativePath = path.join(relativeDirectory, entry.name);
    if (entry.isDirectory()) {
      files.push(...await listRelativeFiles(path.join(directory, entry.name), relativePath));
    } else {
      files.push(relativePath.replaceAll('\\', '/'));
    }
  }
  return files;
}

test('build emits only the approved public artifact allowlist', async () => {
  execFileSync(process.execPath, ['scripts/build.mjs'], {
    cwd: projectRoot,
    stdio: 'pipe'
  });

  assert.deepEqual((await listRelativeFiles(distDirectory)).sort(), [
    '404.html',
    '_headers',
    'app.mjs',
    'data/demos.json',
    'index.html',
    'styles.css'
  ]);
});

test('build excludes repository review artifacts from the publish directory', async () => {
  execFileSync(process.execPath, ['scripts/build.mjs'], {
    cwd: projectRoot,
    stdio: 'pipe'
  });

  const emitted = await listRelativeFiles(distDirectory);
  assert.ok(!emitted.some((file) => /\.(?:md|log|env|jsonl)$/i.test(file)));
  assert.ok(!emitted.some((file) => /(?:profile|material)/i.test(file)));
  assert.ok(!emitted.includes('task-4-review.md'));
});
