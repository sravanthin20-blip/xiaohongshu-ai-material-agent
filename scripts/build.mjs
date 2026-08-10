import { cp, mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));
const distDirectory = path.join(projectRoot, 'dist');
const approvedFiles = [
  ['src/index.html', 'index.html'],
  ['src/styles.css', 'styles.css'],
  ['src/app.mjs', 'app.mjs'],
  ['src/data/demos.json', 'data/demos.json'],
  ['public/_headers', '_headers'],
  ['public/404.html', '404.html']
];

await rm(distDirectory, { recursive: true, force: true });
await mkdir(distDirectory, { recursive: true });

for (const [source, destination] of approvedFiles) {
  const target = path.join(distDirectory, destination);
  await mkdir(path.dirname(target), { recursive: true });
  await cp(path.join(projectRoot, source), target);
}

console.log('PUBLIC_BUILD_OK');
