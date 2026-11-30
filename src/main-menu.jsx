import React, { useEffect, useRef, useState } from 'react';
import { useGameLanguage, useGameText } from './use-game-language.js';
import { publicAsset } from './public-asset.js';
import './main-menu.css';

const asset = name => publicAsset('menu/' + name + '.png');
const stages = ['pipe', 'museum', 'escape'];
export function readPreference(key) {
  try { return localStorage.getItem('museum-menu-' + key); } catch { return null; }
}
export function remember(key, value) {
  try { localStorage.setItem('museum-menu-' + key, value); } catch { /* Private browsing */ }
}
export function checkpoint() {
  const value = readPreference('stage');
  return stages.includes(value) ? value : null;
}
function volume(key) {
  const value = Number(readPreference(key) ?? 65);
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 65;
}
function tone(context, hz, seconds, level) {
  if (!level || context.state !== 'running') return;
  const note = context.createOscillator();
  const gain = context.createGain();
  const now = context.currentTime;
  note.frequency.value = hz;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.0001 + level / 3600, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  note.connect(gain).connect(context.destination);
  note.start(); note.stop(now + seconds);
}
export function MainMenu({ onStart }) {
  const t = useGameText();
  const { language, chooseLanguage } = useGameLanguage();
  const [selected, select] = useState(0);
  const [panel, setPanel] = useState('');
  const [music, setMusic] = useState(() => volume('music'));
  const [effects, setEffects] = useState(() => volume('effects'));
  const buttons = useRef([]);
  const dialog = useRef(null);
  const audio = useRef(null);
  const saved = checkpoint();
  const labels = [t('开始游戏','New Game'), t('继续游戏','Continue'), t('操作说明','How to Play'), t('设置','Settings')];

  useEffect(() => {
    const activate = () => {
      if (!window.AudioContext) return;
      audio.current ??= new AudioContext();
      audio.current.resume().catch(() => {});
    };
    window.addEventListener('pointerdown', activate);
    window.addEventListener('keydown', activate, true);
    return () => {
      window.removeEventListener('pointerdown', activate);
      window.removeEventListener('keydown', activate, true);
      audio.current?.close();
      audio.current = null;
    };
  }, []);
  useEffect(() => {
    let beat = 0;
    const melody = [220, 329.63, 392, 293.66, 196, 293.66, 349.23, 261.63];
    const timer = setInterval(() => {
      if (audio.current && !document.hidden) tone(audio.current, melody[beat++ % melody.length], 0.65, music * 0.35);
    }, 680);
    return () => clearInterval(timer);
  }, [music]);
  useEffect(() => {
    buttons.current[0]?.focus();
  }, []);
  useEffect(() => {
    if (panel) dialog.current.showModal();
  }, [panel]);
  function navigate(e) {
    if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    let next = (selected + (e.key === 'ArrowDown' ? 1 : 3)) % 4;
    if (next === 1 && !saved) next = e.key === 'ArrowDown' ? 2 : 0;
    buttons.current[next].focus();
  }
  function activate(i) {
    if (audio.current) tone(audio.current, 620, 0.12, effects);
    if (i < 2) onStart(i === 0 ? 'pipe' : saved, i === 0);
    else setPanel(i === 2 ? 'help' : 'settings');
  }
  return <main className="cover"><section className="cover-stage" aria-label={t('主菜单','Main menu')}>
    <img className="cover-bg" src={asset('menu_background')} alt=""/>
    <img className="cover-banner" src={asset('title_banner')} alt=""/>
    <img className="cover-title" src={asset(language === 'en' ? 'title_en' : 'title_cn')} alt={t('博物馆潜入','After Closing')}/>
    <nav className="cover-options" onKeyDown={navigate}>
      <img className="cover-marker" style={{top: (selected * 25 + 10) + '%'}} src={asset('menu_selector')} alt=""/>
      {labels.map((label,i) => <button key={i} ref={el => { buttons.current[i] = el; }} disabled={i === 1 && !saved}
        className={selected === i ? 'chosen' : ''} onPointerEnter={e => { if (e.pointerType === 'mouse' && !e.currentTarget.disabled) e.currentTarget.focus(); }}
        onFocus={() => select(i)} onClick={() => activate(i)}>{label}
        <span className="cover-rule"><img src={asset(selected === i ? 'menu_divider_selected' : 'menu_divider')} alt=""/></span>
      </button>)}
    </nav>
    {panel && <dialog className="cover-dialog" ref={dialog} aria-labelledby="cover-dialog-title" onClose={() => {setPanel(''); buttons.current[selected]?.focus();}}>
      <h2 id="cover-dialog-title">{panel === 'help' ? labels[2] : labels[3]}</h2>
      {panel === 'help' ? <p>{t('WASD 或方向键移动、爬梯。管道内按空格跳跃或闪避，按 E 操作阀门。在展厅靠近雕像后按空格开始模仿。','Move and climb with WASD or the arrow keys. In the tunnels, press Space to jump or dodge and E to operate a valve. In the gallery, press Space near a statue to imitate its pose.')}</p> : <>
        <label>{t('语言','Language')} <select value={language} onChange={e => chooseLanguage(e.target.value)}><option value="zh-CN">中文</option><option value="en">English</option></select></label>
        {[[t('背景音乐','Music'),'music',music,setMusic],[t('音效','Sound effects'),'effects',effects,setEffects]].map(([label,key,value,set]) =>
          <label key={key}>{label} <input type="range" min="0" max="100" value={value} onChange={e => {const n = Number(e.target.value); set(n); remember(key,n); if(key === 'effects' && audio.current) tone(audio.current,620,0.1,n);}}/> {value}%</label>)}
      </>}
      <button onClick={() => dialog.current.close()}>{t('返回主菜单','Back to menu')}</button>
    </dialog>}
  </section></main>;
}
