import { useSyncExternalStore } from 'react';

const EVENT = 'lfg:pause-change';
let paused = false;
let pausedAt = 0;
let pausedTotal = 0;
const listeners = new Set();

export function isGamePaused() { return paused; }
export function gameNow() { return (paused ? pausedAt : performance.now()) - pausedTotal; }
export function setGamePaused(next) {
  if (paused === next) return;
  if (next) pausedAt = performance.now();
  else pausedTotal += performance.now() - pausedAt;
  paused = next;
  document.documentElement.classList.toggle('game-paused', paused);
  for (const listener of listeners) listener();
  window.dispatchEvent(new CustomEvent(EVENT, {detail: paused}));
  for (const frame of document.querySelectorAll('iframe')) {
    try { frame.contentWindow?.dispatchEvent(new CustomEvent(EVENT, {detail: paused})); } catch {}
  }
}
export function useGamePaused() {
  return useSyncExternalStore(callback => {
    listeners.add(callback);
    return () => listeners.delete(callback);
  }, isGamePaused);
}
export function installFramePause() {
  if (window.parent === window) return;
  window.addEventListener(EVENT, event => setGamePaused(Boolean(event.detail)));
  try { setGamePaused(window.parent.document.documentElement.classList.contains('game-paused')); } catch {}
  window.addEventListener('keydown', event => {
    if (event.code !== 'Escape' || event.repeat) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    window.parent.postMessage({type: 'lfg:pause-toggle'}, window.location.origin);
  }, true);
}
export function gameTimeout(callback, delay) {
  const due = gameNow() + delay;
  const id = window.setInterval(() => {
    if (!paused && gameNow() >= due) { window.clearInterval(id); callback(); }
  }, 16);
  return id;
}
export function gameInterval(callback, delay) {
  let due = gameNow() + delay;
  return window.setInterval(() => {
    const now = gameNow();
    if (!paused && now >= due) { due = now + delay; callback(); }
  }, 16);
}
