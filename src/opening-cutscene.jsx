import React, { useCallback, useEffect, useRef, useState } from 'react';
import { publicAsset } from './public-asset.js';
import { useGameText } from './use-game-language.js';
import { readPreference } from './main-menu.jsx';
import './opening-cutscene.css';
import { gameTimeout } from './game-pause.js';

const images = ['news', 'poster', 'vent'].map(name => publicAsset(`intro/${name}.webp`));
export const openingDialogueArt = publicAsset('intro/dialogue.webp');
const imageLoads = new Map();

function loadOpeningImage(src, priority = 'auto') {
  if (!imageLoads.has(src)) {
    const image = new Image();
    image.fetchPriority = priority;
    image.src = src;
    imageLoads.set(src, image.decode().catch(() => { imageLoads.delete(src); }));
  }
  return imageLoads.get(src);
}

export function createOpeningAudio() {
  try {
    const context = new AudioContext();
    context.resume().catch(() => {});
    return context;
  } catch { return null; }
}

export function playSound(context, metal = false) {
  if (!context || context.state !== 'running') return;
  const stored = Number(readPreference('effects') ?? 65);
  const volume = Number.isFinite(stored) ? Math.max(0, Math.min(100, stored)) / 100 : 0.65;
  if (!volume) return;
  const now = context.currentTime;
  const duration = metal ? 0.34 : 0.035;
  const note = context.createOscillator();
  const gain = context.createGain();
  note.type = metal ? 'triangle' : 'square';
  note.frequency.setValueAtTime(metal ? 980 : 1050 + Math.random() * 250, now);
  note.frequency.exponentialRampToValueAtTime(metal ? 410 : 450, now + duration);
  gain.gain.setValueAtTime((metal ? 0.045 : 0.0405) * volume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  note.connect(gain).connect(context.destination);
  note.start(now);
  note.stop(now + duration);
}

export function OpeningCutscene({ audio, onComplete }) {
  const t = useGameText();
  const lines = [
    [t('主播：', 'Reporter: '), t('「怪盗『千面』又一次从监控画面里消失了。」', '"The notorious thief known as Thousand Faces has vanished from surveillance footage once again."')],
    [t('小偷：', 'Thief: '), t('「今晚，就它了。」', '"Tonight, that\'s the one."')],
  ];
  const [ready, setReady] = useState(false);
  const [scene, setScene] = useState(0);
  const [count, setCount] = useState(0);
  const [fading, setFading] = useState(false);
  const finished = useRef(false);
  const [newsPage, setNewsPage] = useState(0);
  const line = scene === 0 && newsPage === 1
    ? [t('主播：', 'Reporter: '), t('「据悉，价值连城的‘幻夜之心’蓝钻将于今晚首次公开展出，它会成为怪盗的下一个目标吗？」', '"The priceless Heart of the Night blue diamond debuts tonight. Will it be the thief’s next target?"')]
    : lines[scene];
  const nextLine = useCallback(() => {
    if (scene === 0 && newsPage === 0) {
      setNewsPage(1);
      setCount(0);
    } else {
      setFading(true);
    }
  }, [scene, newsPage]);
  const chars = Array.from(line?.[1] ?? '');
  const complete = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    let active = true;
    Promise.all([loadOpeningImage(images[0]), loadOpeningImage(openingDialogueArt)]).then(() => {
      if (!active) return;
      setReady(true);
      for (const src of images.slice(1)) void loadOpeningImage(src, 'low');
    });
    return () => { active = false; audio?.close().catch(() => {}); };
  }, [audio]);

  useEffect(() => {
    if (!ready || scene !== 2) return;
    playSound(audio, true);
    const timer = gameTimeout(complete, 2000);
    return () => clearTimeout(timer);
  }, [ready, scene, audio, complete]);

  useEffect(() => {
    if (!ready || !line || fading) return;
    if (count >= chars.length) {
      const timer = gameTimeout(nextLine, 1500);
      return () => clearTimeout(timer);
    }
    const delay = /[，。！？,.!?]/.test(chars[count - 1] ?? '') ? 220 : 65;
    const timer = gameTimeout(() => {
      if (!/\s/.test(chars[count])) playSound(audio);
      setCount(previous => previous + 1);
    }, delay);
    return () => clearTimeout(timer);
  }, [ready, scene, count, chars.length, fading, audio, nextLine]);

  useEffect(() => {
    if (!fading) return;
    let active = true;
    const timer = gameTimeout(() => {
      loadOpeningImage(images[scene + 1]).then(() => {
        if (!active) return;
        setScene(scene + 1);
        setCount(0);
        setFading(false);
      });
    }, 280);
    return () => { active = false; clearTimeout(timer); };
  }, [fading, scene]);

  const advance = useCallback(() => {
    if (!ready || fading || finished.current || scene === 2) return;
    if (count < chars.length) setCount(chars.length);
    else nextLine();
  }, [ready, fading, scene, count, chars.length, nextLine]);

  useEffect(() => {
    const keydown = event => {
      if (event.code !== 'Space' || event.repeat || event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      advance();
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [advance]);

  return <main className="opening-shell">
    <section className="opening-stage" aria-label={t('开场剧情','Opening cutscene')}>
      <div className="opening-content" onClick={advance}>
        {ready && <div key={scene} className={'opening-frame opening-scene-' + scene} data-scene={scene + 1}>
          <img className="opening-art" src={images[scene]} alt="" draggable="false"/>
          {scene === 0 && <div className="opening-tv-flicker"/>}
          {line && <div className="opening-dialogue">
            <img src={openingDialogueArt} alt="" draggable="false"/>
            <div className="opening-text"><strong>{line[0]}</strong>{chars.slice(0,count).join('')}</div>
          </div>}
        </div>}
        <div className={'opening-fade' + (fading ? ' is-fading' : '') + (scene === 2 ? ' is-ending' : '')}/>
      </div>
      <button type="button" className="opening-skip" onClick={complete}>{t('跳过剧情','Skip')}</button>
    </section>
  </main>;
}
