// A tiny message box between the File menu (always on screen) and the Script screen (only when it is open).
// The menu leaves a request here; the Script screen picks it up when it appears.
let pending = null;

export function ask(request) {
  pending = request;
  window.dispatchEvent(new Event('prod-desk:request'));
}

export function take() {
  const r = pending;
  pending = null;
  return r;
}
