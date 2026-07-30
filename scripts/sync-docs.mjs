import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Copy Vite `dist/` → `docs/` so GitHub Pages can serve from /docs
 * after a normal repo upload (no separate build step on GitHub required).
 */
const dist = 'dist';
const docs = 'docs';

rmSync(docs, { recursive: true, force: true });
mkdirSync(docs, { recursive: true });
cpSync(dist, docs, { recursive: true });
writeFileSync(join(docs, '.nojekyll'), '');

console.log('Synced dist/ → docs/ for GitHub Pages');
