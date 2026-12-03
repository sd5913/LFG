import React, { useEffect, useRef } from 'react';
import { useGamePaused } from './game-pause.js';
import { publicAsset } from './public-asset.js';
import { playSfx } from './audio-manager.js';
import { useGameText } from './use-game-language.js';

export function Cutscene({ file, label, onComplete }) {
  const t = useGameText();
  const paused = useGamePaused();
  const video = useRef(null);
  const hasStarted = useRef(false);
  const soundRef = useRef(null);
  useEffect(() => () => { if (soundRef.current) soundRef.current.pause(); }, []);
  const finish = () => {
    if (soundRef.current) soundRef.current.pause();
    onComplete();
  };
  const videoStarted = () => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    soundRef.current = file === '02-getaway-van.mp4' ? playSfx('van', {gain:.88}) : null; // Museum->Street already carries Stage Clear; avoid overlaying Whoosh.
  };
  useEffect(() => {
    if (paused) video.current?.pause();
    else video.current?.play().catch(() => {});
  }, [paused]);

  return <main className="game-shell">
    <section className="stage-shell cutscene-stage" aria-label={t(...label)}>
      <video
        ref={video}
        className="cutscene-video"
        src={publicAsset(`cutscenes/${file}`)}
        aria-label={t(...label)}
        autoPlay
        muted
        playsInline
        onPlay={videoStarted}
        onEnded={finish}
        onError={finish}
      />
      <button className="cutscene-skip" type="button" onClick={finish}>
        {t('跳过动画', 'Skip cutscene')}
      </button>
    </section>
  </main>;
}
