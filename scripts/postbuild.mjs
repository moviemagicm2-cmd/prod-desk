// Static hosting: every page path gets its own index.html (same app shell).
import { copyFileSync, mkdirSync } from 'node:fs';

for (const page of ['app']) {
  mkdirSync(`dist/${page}`, { recursive: true });
  copyFileSync('dist/index.html', `dist/${page}/index.html`);
}
console.log('Pages written: /, /app');
