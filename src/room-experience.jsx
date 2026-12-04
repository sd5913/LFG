import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import Room1 from './game/Room1.js';
import { GAME } from './game/config.js';
import { GameOverPanel } from './game-over-panel.jsx';
import { GameplayHud } from './gameplay-hud.jsx';
import { isGamePaused } from './game-pause.js';
import { GalleryLoading } from './gallery-loading.jsx';
import { useGameCamera } from './use-game-camera.js';
import { useGameText } from './use-game-language.js';
import { warmVision } from './vision-tracking.js';

export default function RoomExperience({ onPoseDemo, onTreasureUnlock, resumeState, onHome, onRestart }) {
  const t = useGameText();
  const { status: cameraStatus } = useGameCamera();
  const host = useRef(null);
  const gameRef = useRef(null);
  const [state, setState] = useState({ ready: false, error: '', moving: false, facing: 'right', debug: false });

  useEffect(() => {
    if (!state.ready || cameraStatus !== 'ready') return undefined;
    let active = true;
    void warmVision('pose').then(() => { if (active) void warmVision('hand'); });
    return () => { active = false; };
  }, [state.ready, cameraStatus]);

  useEffect(() => {
    let disposed = false;
    const scene = new Room1(value => {
      if (disposed) return;
      setState(value);
      if (value.ready && isGamePaused()) {
        game.events.once('postrender', () => {
          if (!disposed && isGamePaused()) game.loop.sleep();
        });
      }
    }, resumeState);
    const game = new Phaser.Game({
      type: Phaser.CANVAS,
      parent: host.current,
      width: GAME.width, height: GAME.height,
      backgroundColor: '#0b202a',
      pixelArt: true, roundPixels: true, antialias: false,
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, width: GAME.width, height: GAME.height },
      physics: { default: 'arcade', arcade: { gravity: { x: 0, y: 0 }, fps: 120, fixedStep: true, debug: false } },
      scene: [scene],
      banner: false,
    });
    gameRef.current = game;
    const syncPause = event => {
      if (event.detail) {
        game.scene.getScene('Room1')?.clearInput?.();
        game.loop.sleep();
      } else game.loop.wake();
    };
    window.addEventListener('lfg:pause-change', syncPause);
    // Development inspection only; no test routes, synthetic input or game rule changes.
    if (import.meta.env.DEV) window.__MUSEUM_MVP__ = game;
    return () => {
      disposed = true; window.removeEventListener('lfg:pause-change', syncPause);
      if (window.__MUSEUM_MVP__ === game) delete window.__MUSEUM_MVP__;
      game.destroy(true); gameRef.current = null;
    };
  }, []);

  const canvasLabel = t('博物馆展厅。用 WASD 或方向键移动，F2 显示碰撞框，R 回到起点。', 'Museum gallery. Use WASD or arrows to move, F2 for collision bounds, and R to return to the entrance.');
  useEffect(() => {
    host.current?.querySelector('canvas')?.setAttribute('aria-label', canvasLabel);
  }, [canvasLabel, state.ready]);

  useEffect(() => {
    const openInteraction = event => {
      if (isGamePaused() || event.code !== 'Space' || event.repeat || event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      const scene = gameRef.current?.scene.getScene('Room1');
      if (state.nearTreasure && !state.treasureUnlocked) {
        onTreasureUnlock(scene?.getResumeState() ?? null);
        return;
      }
      if (!state.hiddenExhibitId) return;
      if (cameraStatus !== 'ready') return;
      onPoseDemo(state.hiddenExhibitId, scene?.getResumeState() ?? null);
    };
    window.addEventListener('keydown', openInteraction);
    return () => window.removeEventListener('keydown', openInteraction);
  }, [cameraStatus, onPoseDemo, onTreasureUnlock, state.hiddenExhibitId, state.nearTreasure, state.treasureUnlocked]);

  return <main className="game-shell">
    <section className="stage-shell" aria-label={t('Museum Heist 游戏区域', 'Museum Heist game area')}>
      <div ref={host} className="game-host" />
      <GameplayHud alertLevel={state.alertLevel} />
      {state.gameOver && <GameOverPanel reason="guard" onRestart={onRestart} onHome={onHome} />}
      {state.nearTreasure && !state.treasureUnlocked && <p className="room-pose-hint">{t('宝箱就在前方 · 按空格键开始手势解锁', 'Chest ahead · Press Space to unlock')}</p>}
      {!state.nearTreasure && state.hiddenExhibitId && <p className="room-pose-hint">{cameraStatus === 'ready' ? t('安全遮蔽中 · 按空格键开始姿势扫描', 'In cover · Press Space to scan your pose') : t('安全遮蔽中 · 请检查摄像头权限', 'In cover · Check camera permissions')}</p>}
      {state.treasureUnlocked && <p className="room-treasure-hint">{t('宝箱已解锁 · 继续前进', 'Chest unlocked · Keep moving')}</p>}
      {!state.ready && <GalleryLoading error={state.error} />}
    </section>
  </main>;
}
