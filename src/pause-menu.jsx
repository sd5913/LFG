import React, { useState } from 'react';
import { useGameLanguage, useGameText } from './use-game-language.js';
import { useGameCamera } from './use-game-camera.js';
import { readPreference, remember } from './main-menu.jsx';
import { playSfx, updateAudioVolumes } from './audio-manager.js';

export function PauseMenu({ onResume, onHome }) {
  const t = useGameText();
  const { language, chooseLanguage } = useGameLanguage();
  const { status, enable } = useGameCamera();
  const [settings, setSettings] = useState(false);
  const [music, setMusic] = useState(() => Number(readPreference('music') ?? 65));
  const [effects, setEffects] = useState(() => Number(readPreference('effects') ?? 65));
  return <div className="pause-overlay" role="dialog" aria-modal="true" aria-label={t('游戏暂停','Game paused')}>
    <section className="pause-panel">
      {!settings ? <>
        <button autoFocus onClick={() => {onResume();}}>{t('继续游戏','Continue')}</button>
        <button onClick={() => { playSfx('click'); setSettings(true); }}>{t('设置','Settings')}</button>
        <button onClick={() => { playSfx('click'); onHome(); }}>{t('回到主菜单','Main menu')}</button>
      </> : <>
        <h2>{t('设置','Settings')}</h2>
        <label>{t('语言','Language')} <select value={language} onChange={event => chooseLanguage(event.target.value)}><option value="zh-CN">中文</option><option value="en">English</option></select></label>
        {[[t('背景音乐','Music'),'music',music,setMusic],[t('音效','Sound effects'),'effects',effects,setEffects]].map(([label,key,value,set]) =>
          <label key={key}>{label}<input type="range" min="0" max="100" value={value} onChange={event => {const n = Number(event.target.value); set(n); remember(key,n); updateAudioVolumes(); if (n % 10 === 0) playSfx('click',{gain:.42,cooldown:100});}}/>{value}%</label>)}
        {status !== 'ready' && <button disabled={status === 'requesting'} onClick={enable}>{status === 'requesting' ? t('正在开启摄像头…','Starting camera…') : t('重试摄像头','Retry camera')}</button>}
        <button onClick={() => { playSfx('click'); setSettings(false); }}>{t('返回','Back')}</button>
      </>}
    </section>
  </div>;
}
