import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Copy Vite `dist/` → `docs/` for GitHub Pages.
 * Rewrites the built HTML name from index.dev.html → index.html.
 */
const dist = 'dist';
const docs = 'docs';

rmSync(docs, { recursive: true, force: true });
mkdirSync(docs, { recursive: true });
cpSync(dist, docs, { recursive: true });
writeFileSync(join(docs, '.nojekyll'), '');

// Vite emits docs/index.dev.html when that file is the build input — normalize to index.html
const builtDev = join(docs, 'index.dev.html');
const builtIndex = join(docs, 'index.html');
try {
  let html = readFileSync(builtDev, 'utf8');
  // Ensure config.js loads before the module (vite may hoist the module tag)
  writeFileSync(builtIndex, html);
  rmSync(builtDev, { force: true });
} catch {
  // index.html already present
}

console.log('Synced dist/ → docs/ for GitHub Pages');
