/** LFG shared, vanilla-browser audio controller. Works in parent React app and its two same-origin iframes.
 *  SFX are deliberately one-shot; no per-frame playback, and volume is shared with menu localStorage. */
import { publicAsset } from './public-asset.js';
import { isGamePaused } from './game-pause.js';

const TRACKS = {
  menu: 'bgm/menu.mp3', pipe: 'bgm/pipe.mp3', museum: 'bgm/museum.mp3', street: 'bgm/street.mp3',
  sharedJump: 'ui/shared_jump_from_pipe_synth.wav',
  click: 'ui/click.wav', whoosh: 'ui/newgame_whoosh.wav', stageClear: 'ui/stage_clear.wav', wrong: 'ui/wrong.wav',
  crawl: 'pipe/crawl.wav', ladder: 'pipe/ladder.wav', rat: 'pipe/rat.wav', steam: 'pipe/steam_FALLBACK.wav',
  valveIntro: 'pipe/valve_intro.wav', valveSustain: 'pipe/valve_sustain.wav', valveRelease: 'pipe/valve_release.wav',
  guardDetected: 'museum/guard_detected.wav', sneakySteps: 'museum/sneaky_steps.wav',
  poseScan: 'museum/pose_scan_forward_reverse_A.wav',
  poseMatched: 'museum/pose_matched.wav', poseSuccess: 'museum/pose_success.wav',
  treasureUnlock: 'museum/treasure_unlock.wav', treasureVictory: 'museum/treasure_victory.wav',
  obstacleHit: 'street/hit.wav', gapFall: 'street/fall.wav',
  rpsCount: 'street/rps_count.wav', rpsReveal: 'street/rps_reveal.wav',
  rpsTie: 'street/rps_tie.wav', rpsWin: 'street/rps_win.wav', rpsLose: 'street/rps_lose.wav',
  van: 'cutscene/van_7s.wav',
};
function level(type) {
  try { const n = Number(localStorage.getItem(`museum-menu-${type}`) ?? 65); return Math.min(1, Math.max(0, Number.isFinite(n) ? n / 100 : .65)); }
  catch { return .65; }
}
// Vite builds with base='./'. In iframes that relative path otherwise points at
// /Pipe_Room_demo_v1/audio or /rock-paper-scissors-demo/audio (404).
// Resolve against the parent game's main document, not the nested frame URL.
const url = key => {
  const relative = publicAsset(`audio/${TRACKS[key]}`);
  if (relative.startsWith('./') && window.parent !== window) {
    try { return new URL(relative, window.parent.location.href).href; } catch { /* fallback */ }
  }
  return new URL(relative, window.location.href).href;
};
const active = new Set();
const loops = new Map();
const recent = new Map();
let bgm = null, bgmName = null, duck = 1, fadeFrame = null, pendingPlay = false;
const now = () => performance.now();
const paused = () => isGamePaused() || document.hidden;

export function updateAudioVolumes() {
  for (const item of active) item.audio.volume = Math.min(1, level('effects') * item.gain);
  for (const item of loops.values()) item.audio.volume = Math.min(1, level('effects') * item.gain);
  if (bgm) bgm.volume = Math.min(1, level('music') * duck * (bgm._fade ?? 1));
}
function newAudio(key) {
  if (!TRACKS[key]) { console.warn('Unknown LFG audio:', key); return null; }
  const el = new Audio(url(key)); el.preload = 'auto'; return el;
}
export function playSfx(key, { gain = 1, rate = 1, cooldown = 0 } = {}) {
  if (paused() || level('effects') === 0 || !TRACKS[key]) return null;
  if (cooldown && now() - (recent.get(key) ?? -Infinity) < cooldown) return null;
  recent.set(key, now());
  const audio = newAudio(key); if (!audio) return null;
  audio.playbackRate = rate;
  const item = { audio, gain }; active.add(item);
  audio.volume = Math.min(1, level('effects') * gain);
  const clean = () => active.delete(item);
  audio.addEventListener('ended', clean, { once: true });
  audio.addEventListener('error', clean, { once: true });
  audio.play().catch(clean);
  return audio;
}
export function startSfxLoop(id, key, {gain = .3, rate = 1} = {}) {
  if (loops.has(id) || !TRACKS[key]) return;
  const audio = newAudio(key); if (!audio) return;
  audio.loop = true; audio.playbackRate = rate;
  const item = {audio,gain}; loops.set(id,item); updateAudioVolumes();
  if (!paused()) audio.play().catch(() => {});
}
export function stopSfxLoop(id) {
  const item = loops.get(id); if (!item) return;
  item.audio.pause(); item.audio.src = ''; loops.delete(id);
}
function fadeTo(audio, target, ms, onFinish) {
  if (fadeFrame !== null) cancelAnimationFrame(fadeFrame);
  const from = audio._fade ?? 1; const at = now();
  const tick = () => {
    const x = Math.min(1,(now() - at) / Math.max(ms,1));
    audio._fade = from + (target - from) * x;
    audio.volume = Math.min(1,level('music') * duck * audio._fade);
    if(x < 1) fadeFrame = requestAnimationFrame(tick);
    else {fadeFrame = null; onFinish?.();}
  };
  fadeFrame = requestAnimationFrame(tick);
}
export function startBgm(key) {
  if (bgmName === key) { unlockAudio(); updateAudioVolumes(); return; }
  stopBgm();
  if (!TRACKS[key]) return;
  bgmName = key;
  bgm = newAudio(key); bgm.loop = true; bgm._fade = 0;
  bgm.volume = 0;
  if (!paused()) bgm.play().catch(() => {pendingPlay = true;});
  fadeTo(bgm,1,420);
}
export function stopBgm() {
  if (fadeFrame !== null) cancelAnimationFrame(fadeFrame);
  fadeFrame = null;
  bgm?.pause(); if (bgm) bgm.src = '';
  bgm = null; bgmName = null; pendingPlay = false;
}
export function duckBgm(factor = 1) { duck = factor; updateAudioVolumes(); }
export function unlockAudio() {
  if (paused()) return;
  if (bgm && bgm.paused) bgm.play().then(() => { pendingPlay = false; }).catch(() => { pendingPlay = true; });
  for (const item of loops.values()) if (item.audio.paused) item.audio.play().catch(() => {});
}
function pauseAll() {
  if (bgm) bgm.pause();
  for (const item of active) item.audio.pause();
  for (const item of loops.values()) item.audio.pause();
}
function resumeAll() {
  unlockAudio();
  for (const item of active) if (item.audio.paused && !item.audio.ended) item.audio.play().catch(() => {});
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown',unlockAudio,true);
  window.addEventListener('keydown',unlockAudio,true);
  window.addEventListener('lfg:volume-change',updateAudioVolumes);
  window.addEventListener('lfg:pause-change',()=>paused()?pauseAll():resumeAll());
  document.addEventListener('visibilitychange',()=>paused()?pauseAll():resumeAll());
}
export const AUDIO_TRACKS = Object.freeze(TRACKS);
