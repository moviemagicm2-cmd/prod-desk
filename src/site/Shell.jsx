import { useEffect, useState } from 'react';

// Where the site lives: '' when served at the top of a domain (npm start),
// '/prod-desk' on GitHub Pages. Set at build time by vite.config.js (BASE_PATH).
const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

// Turn an app path such as '/app' into the real address in the browser bar.
export function withBase(to) {
  return to.startsWith('/') ? `${BASE}${to}` : to;
}

// Turn the address in the browser bar back into an app path ('/' or '/app').
export function normalizePath(p) {
  let t = p;
  if (BASE && (t === BASE || t.startsWith(`${BASE}/`))) t = t.slice(BASE.length);
  t = t.replace(/\/+$/, '').replace(/\/index\.html$/, '');
  return t === '' ? '/' : t;
}

export function usePath() {
  const [path, setPath] = useState(normalizePath(window.location.pathname));
  useEffect(() => {
    const onPop = () => setPath(normalizePath(window.location.pathname));
    window.addEventListener('popstate', onPop);
    window.addEventListener('prod-desk:navigate', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('prod-desk:navigate', onPop);
    };
  }, []);
  return path;
}

export function navigate(to) {
  window.history.pushState({}, '', withBase(to));
  window.dispatchEvent(new Event('prod-desk:navigate'));
  window.scrollTo(0, 0);
}

export function Link({ to, children, onClick, ...rest }) {
  const handle = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    if (onClick) onClick(e);
    navigate(to);
  };
  return <a href={withBase(to)} onClick={handle} {...rest}>{children}</a>;
}

export function LogoMark() {
  return (
    <svg className="logo-mark" viewBox="0 0 64 64" aria-hidden="true">
      <rect width="64" height="64" rx="16" fill="#205e7b" />
      <path d="M19 12h19l9 9v27a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4V16a4 4 0 0 1 4-4z" fill="#ffffff" />
      <path d="M38 12v6a3 3 0 0 0 3 3h6z" fill="#b2cadd" />
      <path d="M22 27h20M27 35h10M22 43h20" stroke="#205e7b" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ to = '/' }) {
  return (
    <Link to={to} className="logo" aria-label="Prod Desk home">
      <LogoMark />
      <span>Prod<b>Desk</b></span>
    </Link>
  );
}

// The white look comes first. (The name changed with this look, so a choice made for the old one does not carry over.)
const THEME_KEY = 'prod-desk.look';
function readTheme() {
  try { return localStorage.getItem(THEME_KEY) || 'light'; } catch { return 'light'; }
}
document.documentElement.setAttribute('data-theme', readTheme());

export function useTheme() {
  const [theme, setTheme] = useState(readTheme);
  useEffect(() => {
    const on = () => setTheme(readTheme());
    window.addEventListener('prod-desk:theme', on);
    return () => window.removeEventListener('prod-desk:theme', on);
  }, []);
  const toggle = () => {
    const next = readTheme() === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, next); } catch { /* private mode */ }
    document.documentElement.setAttribute('data-theme', next);
    window.dispatchEvent(new Event('prod-desk:theme'));
  };
  return [theme, toggle];
}
