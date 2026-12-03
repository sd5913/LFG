import { publicAsset } from './public-asset.js';
import { playSfx, startBgm, stopBgm, duckBgm } from './audio-manager.js';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Phaser from 'phaser';
import Room1 from './game/Room1.js';
import { GAME } from './game/config.js';
import { afterSuccessfulPose } from './game/gallery-guards.js';
import { GameplayHud } from './gameplay-hud.jsx';
import { GameOverPanel } from './game-over-panel.jsx';
import { ProgressNavigationProvider } from './progress-navigation.jsx';
import { PoseShadowDemo } from './pose-shadow-demo.jsx';
import { TreasureUnlock } from './treasure-unlock.jsx';
import { StreetEscape } from './street-escape.jsx';
import { Cutscene } from './cutscene.jsx';
import { DEFAULT_LANGUAGE, LANGUAGE_STORAGE_KEY, normalizeLanguage } from './game-locale.js';
import { GameCamera, useCameraSession, useFrameCamera, useGameCamera } from './use-game-camera.js';
import { GameLanguage, useFrameLanguage, useGameText } from './use-game-language.js';
import './styles.css';
import { MainMenu, remember } from './main-menu.jsx';
import { OpeningCutscene, createOpeningAudio } from './opening-cutscene.jsx';
import { StageIntroduction } from './stage-introduction.jsx';
import { StageBriefing } from './stage-briefing.jsx';
import { isGamePaused, setGamePaused, useGamePaused } from './game-pause.js';
import { PauseMenu } from './pause-menu.jsx';

function restartGame() {
  const url = new URL(window.location.href);
  url.searchParams.delete('stage');
  window.history.replaceState(window.history.state, '', url);
  window.location.reload();
}

function PipeRoom({ onComplete, onHome }) {
  const frameRef = useRef(null);
  const syncLanguage = useFrameLanguage(frameRef);
  const syncCamera = useFrameCamera(frameRef);
  const t = useGameText();
  const [alertLevel, setAlertLevel] = useState(0);
  const [failure, setFailure] = useState(null);

  useEffect(() => {
    const receivePipeMessage = (event) => {
      if (event.origin !== window.location.origin || event.source !== frameRef.current?.contentWindow) return;
      if (event.data?.type === 'lfg:pipe-room-caught') setFailure(event.data.reason || 'gap');
      if (event.data?.type === 'lfg:pipe-room-complete') {
        playSfx('stageClear'); duckBgm(.18);
        window.setTimeout(() => duckBgm(1), 2900);
        onComplete();
      }
      if (event.data?.type === 'lfg:pipe-room-alert' && Number.isFinite(event.data.alertLevel)) {
        setAlertLevel(Math.min(100, Math.max(0, event.data.alertLevel)));
      }
    };
    window.addEventListener('message', receivePipeMessage);
    return () => window.removeEventListener('message', receivePipeMessage);
  }, [onComplete]);

  return <main className="game-shell">
    <section className="stage-shell pipe-stage-shell" aria-label={t('通风管道潜入', 'Ventilation Tunnels')}>
      <iframe
        ref={frameRef}
        className="pipe-room-frame"
        src={publicAsset('Pipe_Room_demo_v1/index.html')}
        title={t('Museum Heist 第一关：通风管道潜入', 'Museum Heist Stage 1: Ventilation Tunnels')}
        onLoad={() => {
          syncLanguage();
          syncCamera();
          if (!isGamePaused()) frameRef.current?.focus();
        }}
      />
      <GameplayHud alertLevel={alertLevel} onPointerUse={() => frameRef.current?.focus()} />
      {failure && <GameOverPanel reason={failure} onHome={onHome} onRestart={() => {
        frameRef.current?.contentDocument?.getElementById('retry-pipe')?.click();
        setAlertLevel(0);
        setFailure(null);
        frameRef.current?.focus();
      }} />}
    </section>
  </main>;
}

function RoomExperience({ onPoseDemo, onTreasureUnlock, resumeState, onHome }) {
  const t = useGameText();
  const { status: cameraStatus } = useGameCamera();
  const host = useRef(null);
  const gameRef = useRef(null);
  const [state, setState] = useState({ ready: false, error: '', moving: false, facing: 'right', debug: false });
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
      {state.gameOver && <GameOverPanel reason="guard" onRestart={restartGame} onHome={onHome} />}
      {state.nearTreasure && !state.treasureUnlocked && <p className="room-pose-hint">{t('宝箱就在前方 · 按空格键开始手势解锁', 'Chest ahead · Press Space to unlock')}</p>}
      {!state.nearTreasure && state.hiddenExhibitId && <p className="room-pose-hint">{cameraStatus === 'ready' ? t('安全遮蔽中 · 按空格键开始姿势扫描', 'In cover · Press Space to scan your pose') : t('安全遮蔽中 · 请检查摄像头权限', 'In cover · Check camera permissions')}</p>}
      {state.treasureUnlocked && <p className="room-treasure-hint">{t('宝箱已解锁 · 继续前进', 'Chest unlocked · Keep moving')}</p>}
      {!state.ready && <div className="loading-panel" role={state.error ? 'alert' : 'status'}>
        <span className="panel-index">ROOM 01</span>
        <p>{(state.error && t(...state.error)) || t('正在准备展厅与角色素材…', 'Loading the museum gallery…')}</p>
        {state.error && <button onClick={() => window.location.reload()}>{t('重新加载', 'Reload')}</button>}
      </div>}
    </section>
  </main>;
}

function App() {
  const t = useGameText();
  const { stream: cameraStream, enable: enableCamera, disable: disableCamera } = useGameCamera();
  const [stage, setStage] = useState(() => {
    const requested = new URLSearchParams(window.location.search).get('stage');
    return requested === 'museum' || requested === 'escape' ? requested : 'pipe';
  });
  const [menuOpen, setMenuOpen] = useState(() => !['pipe', 'museum', 'escape'].includes(new URLSearchParams(location.search).get('stage')));
  useEffect(() => {
    if (!menuOpen) remember('stage', stage === 'museum-exit' ? 'escape' : stage);
  }, [menuOpen, stage]);
  const [opening, setOpening] = useState(false);
  // One shared BGM for the entire React game (not one overlapping player per stage).
  useEffect(() => {
    if (menuOpen && !opening) startBgm('menu');
    else if (opening || stage === 'museum-exit') stopBgm();
    else if (stage === 'pipe') startBgm('pipe');
    else if (stage === 'museum') startBgm('museum');
    else if (stage === 'escape') startBgm('street');
  }, [menuOpen, opening, stage]);
  const paused = useGamePaused();
  const [briefedStages, setBriefedStages] = useState([]);
  const briefing = !menuOpen && !opening && ['pipe', 'museum', 'escape'].includes(stage)
    && !briefedStages.includes(stage) ? stage : null;
  useLayoutEffect(() => {
    if (!briefing) return;
    setGamePaused(true);
    return () => setGamePaused(false);
  }, [briefing]);
  const priorFocus = useRef(null);
  const pause = useCallback(() => {
    playSfx('click', {gain:.65});
    priorFocus.current = document.activeElement;
    setGamePaused(true);
  }, []);
  const resume = useCallback(() => {
    setGamePaused(false);
    playSfx('click', {gain:.65});
    requestAnimationFrame(() => {
      const target = priorFocus.current;
      if (target?.isConnected) target.focus();
      else document.querySelector('.game-host canvas, .pipe-room-frame, .escape-stage')?.focus();
    });
  }, []);
  useEffect(() => {
    if ((menuOpen && !opening) || briefing) return;
    const toggle = () => isGamePaused() ? resume() : pause();
    const onKey = event => {
      if (event.code !== 'Escape' || event.repeat) return;
      event.preventDefault(); event.stopImmediatePropagation(); toggle();
    };
    const onFrame = event => {
      if (event.origin === location.origin && event.data?.type === 'lfg:pause-toggle' &&
          [...document.querySelectorAll('iframe')].some(frame => frame.contentWindow === event.source)) toggle();
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('message', onFrame);
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('message', onFrame);
    };
  }, [menuOpen, opening, pause, resume, briefing]);
  useEffect(() => { if (!menuOpen) enableCamera(); }, []);
  const openingAudio = useRef(null);
  const finishOpening = useCallback(() => {
    setOpening(false);
    setMenuOpen(false);
  }, []);
  const [activeExhibitId, setActiveExhibitId] = useState(null);
  const [treasureUnlockActive, setTreasureUnlockActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [resumeState, setResumeState] = useState(null);
  const [testRun, setTestRun] = useState(0);
  const [introduced, setIntroduced] = useState([]);
  const introduction = !gameOver && !activeExhibitId
    ? (stage === 'pipe' ? 'pipe' : stage === 'museum' ? (treasureUnlockActive ? 'treasure' : 'museum') : null)
    : null;

  const selectTestStage = useCallback((node) => {
    const nextStage = node === 0 ? 'pipe' : 'museum';
    const url = new URL(window.location.href);
    if (node === 0) url.searchParams.delete('stage');
    else url.searchParams.set('stage', 'museum');
    window.history.replaceState(window.history.state, '', url);
    setActiveExhibitId(null);
    setGameOver(false);
    setResumeState(null);
    setTreasureUnlockActive(node === 2);
    setStage(nextStage);
    setTestRun(run => run + 1);
  }, []);

  const enterMuseum = useCallback(() => setStage('museum'), []);

  const enterMuseumFromPipe = useCallback(() => {
    const url = new URL(window.location.href);
    url.searchParams.set('stage', 'museum');
    window.history.replaceState(window.history.state, '', url);
    enterMuseum();
  }, [enterMuseum]);

  const startMuseumExit = useCallback(() => {
    // Stage-clear cue is shared across all three levels, once after treasure fanfare.
    playSfx('stageClear', {gain:.64,cooldown:1200});
    setResumeState((previous) => previous ? { ...previous, treasureUnlocked: true } : previous);
    setTreasureUnlockActive(false);
    setStage('museum-exit');
  }, []);

  const enterStreetEscape = useCallback(() => setStage('escape'), []);

  useEffect(() => {
    if (!activeExhibitId) return undefined;
    const exitChallenge = event => {
      if (isGamePaused() || event.code !== 'Space' || event.repeat || event.target instanceof HTMLButtonElement) return;
      event.preventDefault();
      setActiveExhibitId(null);
    };
    window.addEventListener('keydown', exitChallenge);
    return () => window.removeEventListener('keydown', exitChallenge);
  }, [activeExhibitId]);

  const progressNode = stage === 'pipe' ? 0 : stage === 'museum' && !treasureUnlockActive ? 1 : 2;

  function renderStage() {

  if (gameOver) return <main className="game-shell"><section className="stage-shell game-over-stage">
    <GameOverPanel reason="timeout" onRestart={restartGame} onHome={goHome} />
    <GameplayHud alertLevel={resumeState?.alertLevel ?? 0} />
  </section></main>;

  if (stage === 'pipe') return <PipeRoom onComplete={enterMuseumFromPipe} onHome={goHome} />;

  if (stage === 'museum-exit') return <Cutscene
    file="01-museum-to-street.mp4"
    label={['过场动画：带着宝藏离开展厅', 'Cutscene: Taking the treasure out of the gallery']}
    onComplete={enterStreetEscape}
  />;

  if (stage === 'escape') return <StreetEscape
    alertLevel={resumeState?.alertLevel ?? 0}
    onExit={goHome}
  />;

  if (activeExhibitId) return <PoseShadowDemo
    exhibitId={activeExhibitId}
    cameraStream={cameraStream}
    alertLevel={resumeState?.alertLevel ?? 0}
    onComplete={(result) => {
      if (result?.success) setResumeState(afterSuccessfulPose);
      if (result?.reason === 'timeout') setGameOver(true);
      setActiveExhibitId(null);
    }}
  />;

  if (treasureUnlockActive) return <TreasureUnlock
    cameraStream={cameraStream}
    alertLevel={resumeState?.alertLevel ?? 0}
    onExit={() => setTreasureUnlockActive(false)}
    onComplete={startMuseumExit}
  />;

  return <RoomExperience
    onHome={goHome}
    resumeState={resumeState}
    onPoseDemo={(exhibitId, playerState) => {
      setResumeState(playerState);
      setActiveExhibitId(exhibitId);
    }}
    onTreasureUnlock={(playerState) => {
      setResumeState(playerState);
      setTreasureUnlockActive(true);
    }}
  />;
  }

  const goHome = () => {
    setGamePaused(false);
    disableCamera();
    const url = new URL(location.href);
    url.searchParams.delete('stage');
    history.replaceState(history.state, '', url);
    setOpening(false); setMenuOpen(true); setStage('pipe');
    setActiveExhibitId(null); setTreasureUnlockActive(false); setGameOver(false);
    setResumeState(null); setIntroduced([]); setBriefedStages([]); setTestRun(run => run + 1);
  };
  const pauseLayer = paused && !briefing && <PauseMenu onResume={resume} onHome={goHome} />;
  if (opening) return <><div inert={paused} style={{display:'contents'}}><OpeningCutscene audio={openingAudio.current} onComplete={finishOpening} /></div>{pauseLayer}</>;
  if (menuOpen) return <MainMenu onStart={(next, newGame) => {
    void enableCamera();
    if (newGame) {
      openingAudio.current = createOpeningAudio();
      setStage('pipe');
      setOpening(true);
      return;
    }
    setStage(next);
    setMenuOpen(false);
  }} />;
  return <><div inert={paused} style={{display:'contents'}}><ProgressNavigationProvider node={progressNode} onSelect={selectTestStage}>
    <React.Fragment key={testRun}>
      {renderStage()}
      {!briefing && introduction && !introduced.includes(introduction) && <StageIntroduction key={introduction}
        stage={introduction} onComplete={() => setIntroduced(previous => [...previous, introduction])} />}
    </React.Fragment>
  </ProgressNavigationProvider></div>
    {briefing && <StageBriefing stage={briefing} onClose={() => {
      setBriefedStages(previous => [...previous, briefing]);
    }} />}
    {pauseLayer}</>;
}

function MuseumHeist() {
  const camera = useCameraSession();
  const [language, setLanguage] = useState(() => {
    try { return normalizeLanguage(window.localStorage.getItem(LANGUAGE_STORAGE_KEY)); }
    catch { return DEFAULT_LANGUAGE; }
  });

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const chooseLanguage = (nextLanguage) => {
    setLanguage(nextLanguage);
    try { window.localStorage.setItem(LANGUAGE_STORAGE_KEY, nextLanguage); }
    catch { /* Language still applies for this session. */ }
  };

  return <GameLanguage.Provider value={{ language, chooseLanguage }}>
    <GameCamera.Provider value={camera}><App /></GameCamera.Provider>
  </GameLanguage.Provider>;
}

createRoot(document.getElementById('root')).render(<MuseumHeist />);
