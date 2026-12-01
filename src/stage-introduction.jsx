import React, { useEffect, useRef, useState } from 'react';
import { publicAsset } from './public-asset.js';
import { useGameText } from './use-game-language.js';
import { gameTimeout } from './game-pause.js';
import { createOpeningAudio, playSound } from './opening-cutscene.jsx';

const INTRO = {
  pipe: {
    lines: [
      ['好，只要穿过这条管道，就能进入博物馆了！', 'All right! Once I make it through these pipes, I’ll be inside the museum!'],
      ['不过，得小心那些突然窜出来的老鼠。', 'But I’d better watch out for those rats that pop out of nowhere.'],
    ],
  },
  museum: {
    lines: [
      ['啧，今晚的巡逻比想象中还要严密！', 'Tch! Security is tighter than I expected tonight!'],
      ['别忘了，我可是怪盗千面。该让他们见识一下我的拟态本领了！', 'I am Thousand Faces, after all. Time to show off my statue-mimicking skills!'],
    ],
  },
  treasure: {
    lines: [
      ['终于找到你了，幻夜之心！', 'At last, I’ve found you, Heart of the Night!'],
      ['只差最后一步，解开宝箱的密码，我就能拿到钻石了！', 'One last step. Crack the chest’s code, and the diamond is mine!'],
    ],
  },
};

export function StageIntroduction({ stage, onComplete }) {
  const t = useGameText();
  const intro = INTRO[stage];
  const [page, setPage] = useState(0);
  const [count, setCount] = useState(0);
  const audio = useRef(null);
  const completed = useRef(false);
  const chars = Array.from(t(...intro.lines[page]));

  useEffect(() => {
    audio.current = createOpeningAudio();
    const resume = () => audio.current?.resume().catch(() => {});
    window.addEventListener('pointerdown', resume);
    window.addEventListener('keydown', resume);
    return () => {
      window.removeEventListener('pointerdown', resume);
      window.removeEventListener('keydown', resume);
      audio.current?.close().catch(() => {});
    };
  }, []);

  function advance() {
    if (completed.current) return;
    if (count < chars.length) {
      setCount(chars.length);
    } else if (page + 1 < intro.lines.length) {
      setPage(page + 1);
      setCount(0);
    } else {
      completed.current = true;
      onComplete();
    }
  }

  useEffect(() => {
    if (count >= chars.length) {
      const timer = gameTimeout(advance, 1800);
      return () => clearTimeout(timer);
    }
    const delay = /[，。！？,.!?]/.test(chars[count - 1] ?? '') ? 220 : 65;
    const timer = gameTimeout(() => {
      if (!/\s/.test(chars[count])) playSound(audio.current);
      setCount(previous => previous + 1);
    }, delay);
    return () => clearTimeout(timer);
  }, [page, count, chars.length]);

  return <div className="stage-intro-overlay" data-stage-intro={stage} aria-label={t('关卡引入', 'Stage introduction')}>
    <div className="opening-stage stage-intro-layer">
      <div className="opening-dialogue">
        <img src={publicAsset('intro/dialogue.png')} alt="" draggable="false"/>
        <div className="opening-text"><strong>{t('小偷：', 'Thief: ')}</strong>{chars.slice(0, count).join('')}</div>
      </div>
      <button className="opening-skip stage-intro-skip" type="button" tabIndex={-1} onPointerDown={event => event.preventDefault()} onClick={() => {
        completed.current = true;
        onComplete();
      }}>{t('跳过','Skip')}</button>
    </div>
  </div>;
}