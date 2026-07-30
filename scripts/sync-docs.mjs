import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Publish the Vite build to the repo ROOT so GitHub Pages
 * (branch Onboarded, folder /) serves:
 *   https://<user>.github.io/Onboarded/
 *
 * Source entry stays in index.dev.html for `npm run dev`.
 */
const dist = 'dist';
const builtHtml = existsSync(join(dist, 'index.dev.html'))
  ? join(dist, 'index.dev.html')
  : join(dist, 'index.html');

if (!existsSync(builtHtml)) {
  console.error('No built HTML in dist/. Run vite build first.');
  process.exit(1);
}

rmSync('assets', { recursive: true, force: true });
cpSync(join(dist, 'assets'), 'assets', { recursive: true });

for (const file of ['config.js', 'favicon.svg', 'icons.svg', '404.html', '.nojekyll']) {
  const from = join(dist, file);
  if (existsSync(from)) cpSync(from, file);
}

if (existsSync(join(dist, 'photos'))) {
  rmSync('photos', { recursive: true, force: true });
  cpSync(join(dist, 'photos'), 'photos', { recursive: true });
}

writeFileSync('index.html', readFileSync(builtHtml, 'utf8'));

// Also keep docs/ updated (optional Pages "/docs" setting)
rmSync('docs', { recursive: true, force: true });
mkdirSync('docs', { recursive: true });
cpSync(dist, 'docs', { recursive: true });
writeFileSync(join('docs', '.nojekyll'), '');
if (existsSync(join('docs', 'index.dev.html'))) {
  writeFileSync(join('docs', 'index.html'), readFileSync(join('docs', 'index.dev.html'), 'utf8'));
  rmSync(join('docs', 'index.dev.html'), { force: true });
}

console.log('Published build to repo root (and docs/) for GitHub Pages at /Onboarded/');
