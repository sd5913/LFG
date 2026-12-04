import React, { useEffect, useRef, useState } from 'react';
import { useGameLanguage, useGameText } from './use-game-language.js';
import { publicAsset } from './public-asset.js';
import './main-menu.css';
import { playSfx, updateAudioVolumes } from './audio-manager.js';

const asset = name => publicAsset(`menu/${name}.webp`);
const stages = ['pipe', 'museum', 'escape'];
export function readPreference(key) {
  try { return localStorage.getItem('museum-menu-' + key); } catch { return null; }
}
export function remember(key, value) {
  try { localStorage.setItem('museum-menu-' + key, value); } catch { /* Private browsing */ }
  if(key==='music'||key==='effects') {
    window.dispatchEvent(new Event('lfg:volume-change'));
    document.querySelectorAll('iframe').forEach(frame => {try{frame.contentWindow?.dispatchEvent(new Event('lfg:volume-change'));}catch{}});
  }
}
export function checkpoint() {
  const value = readPreference('stage');
  return stages.includes(value) ? value : null;
}
function volume(key) {
  const value = Number(readPreference(key) ?? 65);
  return Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 65;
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
  const firstFocus = useRef(true);
  const lastSlider = useRef({});
  const lastSliderSound = useRef(0);
  const saved = checkpoint();
  const labels = [t('开始游戏','New Game'), t('继续游戏','Continue'), t('操作说明','How to Play'), t('设置','Settings')];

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
    playSfx(i === 0 ? 'whoosh' : 'click');
    if (i < 2) onStart(i === 0 ? 'pipe' : saved, i === 0);
    else setPanel(i === 2 ? 'help' : 'settings');
  }
  return <main className="cover"><section className="cover-stage" aria-label={t('主菜单','Main menu')}>
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcSet={asset('menu_background')}/>
      <img className="cover-bg" src={publicAsset('menu/museum-menu-loop-pixel-breath.webp')} fetchPriority="high" alt=""/>
    </picture>
    <img className="cover-banner" src={asset('title_banner')} alt=""/>
    <img className="cover-title" src={asset(language === 'en' ? 'title_en' : 'title_cn')} alt={t('博物馆潜入','After Closing')}/>
    <nav className="cover-options" onKeyDown={navigate}>
      <img className="cover-marker" style={{top: (selected * 25 + 10) + '%'}} src={asset('menu_selector')} alt=""/>
      {labels.map((label,i) => <button key={i} ref={el => { buttons.current[i] = el; }} disabled={i === 1 && !saved}
        className={selected === i ? 'chosen' : ''} onPointerEnter={e => { if (e.pointerType === 'mouse' && !e.currentTarget.disabled) e.currentTarget.focus(); }}
        onFocus={() => { select(i); if (firstFocus.current) firstFocus.current = false; else playSfx('click', {gain:.48, cooldown:75}); }} onClick={() => activate(i)}>{label}
        <span className="cover-rule"><img src={asset(selected === i ? 'menu_divider_selected' : 'menu_divider')} alt=""/></span>
      </button>)}
    </nav>
    {panel && <dialog className="cover-dialog" ref={dialog} aria-labelledby="cover-dialog-title" onClose={() => {setPanel(''); buttons.current[selected]?.focus();}}>
      <h2 id="cover-dialog-title">{panel === 'help' ? labels[2] : labels[3]}</h2>
      {panel === 'help' ? <p>{t('WASD 或方向键移动、爬梯。管道内按空格跳跃或闪避，按 E 操作阀门。在展厅靠近雕像后按空格开始模仿。','Move and climb with WASD or the arrow keys. In the tunnels, press Space to jump or dodge and E to operate a valve. In the gallery, press Space near a statue to imitate its pose.')}</p> : <>
        <label>{t('语言','Language')} <select value={language} onChange={e => chooseLanguage(e.target.value)}><option value="zh-CN">中文</option><option value="en">English</option></select></label>
        {[[t('背景音乐','Music'),'music',music,setMusic],[t('音效','Sound effects'),'effects',effects,setEffects]].map(([label,key,value,set]) =>
          <label key={key}>{label} <input type="range" min="0" max="100" value={value} onChange={e => {const n = Number(e.target.value); set(n); remember(key,n); updateAudioVolumes();
            const bucket = Math.floor(n / 10);
            if(lastSlider.current[key] !== bucket && performance.now() - lastSliderSound.current > 90) {
              lastSlider.current[key] = bucket; lastSliderSound.current = performance.now();
              playSfx('click', {gain:.42});
            }}}/> {value}%</label>)}
      </>}
      <button onClick={() => {playSfx('click'); dialog.current.close();}}>{t('返回主菜单','Back to menu')}</button>
    </dialog>}
  </section></main>;
}
