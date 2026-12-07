// Static hosting: every page path gets its own index.html (same app shell),
// and 404.html is the same shell too, so any unknown address still opens the app.
import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';

for (const page of ['app']) {
  mkdirSync(`dist/${page}`, { recursive: true });
  copyFileSync('dist/index.html', `dist/${page}/index.html`);
}
copyFileSync('dist/index.html', 'dist/404.html');
// GitHub Pages: serve files as they are (no Jekyll processing).
writeFileSync('dist/.nojekyll', '');
console.log('Pages written: /, /app, 404');
