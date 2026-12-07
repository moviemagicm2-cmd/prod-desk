// Tiny static server: `npm start` builds once if needed, then serves dist/ on http://localhost:5173
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { execSync } from 'node:child_process';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const dist = join(root, 'dist');
const port = Number(process.env.PORT) || 5173;

if (!existsSync(join(dist, 'index.html'))) {
  console.log('Building Prod Desk (first run)...');
  execSync('npm run build', { cwd: root, stdio: 'inherit' });
}

const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.json': 'application/json', '.ico': 'image/x-icon',
};

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = normalize(join(dist, path));
  if (!file.startsWith(dist)) { res.writeHead(403).end(); return; }
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!existsSync(file)) file = join(dist, 'index.html');
  // While the app is being rebuilt its files are missing for a moment: answer "try again" instead of stopping.
  let body;
  try { body = readFileSync(file); } catch {
    res.writeHead(503, { 'Content-Type': 'text/html; charset=utf-8', 'Retry-After': '2' });
    res.end('<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="2"><title>Prod Desk</title><body style="font-family:sans-serif;padding:40px">Prod Desk is being updated. This page reloads by itself in a moment.</body>');
    return;
  }
  res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream' });
  res.end(body);
}).listen(port, () => console.log(`Prod Desk is running: http://localhost:${port}`));
