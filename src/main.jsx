import { publicAsset } from './public-asset.js';
import { playSfx, startBgm, stopBgm, duckBgm } from './audio-manager.js';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BACKGROUND } from './game/config.js';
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
import { GalleryLoading } from './gallery-loading.jsx';
import { warmVision } from './vision-tracking.js';
import './styles.css';
import { MainMenu, remember } from './main-menu.jsx';
import { OpeningCutscene, createOpeningAudio } from './opening-cutscene.jsx';
import { StageIntroduction } from './stage-introduction.jsx';
import { StageBriefing } from './stage-briefing.jsx';
import { isGamePaused, setGamePaused, useGamePaused } from './game-pause.js';
import { PauseMenu } from './pause-menu.jsx';

const RoomExperience = lazy(() => import('./room-experience.jsx'));
const STAGE_BACKGROUNDS = {
  pipe: 'Pipe_Room_demo_v1/assets/background/room_01_background_no_gameplay_components.webp',
  museum: BACKGROUND.url,
  escape: 'street-escape/street-night-loop-dark.webp',
};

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

function App() {
  const t = useGameText();
  const { stream: cameraStream, status: cameraStatus, errorName, enable: enableCamera, disable: disableCamera } = useGameCamera();
  const [stage, setStage] = useState('pipe');
  const [menuOpen, setMenuOpen] = useState(true);
  const [pendingStart, setPendingStart] = useState(() => {
    const requested = new URLSearchParams(location.search).get('stage');
    return ['pipe', 'museum', 'escape'].includes(requested) ? { next: requested, newGame: false } : null;
  });
  const cameraDialog = useRef(null);
  const confirmingCamera = useRef(false);
  useEffect(() => {
    if (pendingStart) cameraDialog.current?.showModal();
  }, [pendingStart]);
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
  useEffect(() => {
    if (menuOpen && !opening) return;
    const nextStage = stage === 'museum-exit' ? 'escape' : stage;
    const image = new Image();
    image.fetchPriority = opening || stage === 'museum-exit' ? 'low' : 'high';
    image.src = publicAsset(STAGE_BACKGROUNDS[nextStage]);
  }, [menuOpen, opening, stage]);

  useEffect(() => {
    if (!menuOpen && stage === 'escape' && !briefing && cameraStream) void warmVision('hand');
  }, [menuOpen, stage, briefing, cameraStream]);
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

  return <Suspense fallback={<main className="game-shell"><section className="stage-shell">
    <GameplayHud />
    <GalleryLoading />
  </section></main>}>
    <RoomExperience
      onRestart={restartGame}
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
    />
  </Suspense>;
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
  if (menuOpen) {
    const requesting = cameraStatus === 'requesting';
    const failed = cameraStatus === 'error';
    const denied = errorName === 'NotAllowedError' || errorName === 'SecurityError';
    const unavailable = errorName === 'NotReadableError' || errorName === 'AbortError';
    async function confirmCamera() {
      if (confirmingCamera.current) return;
      confirmingCamera.current = true;
      // Initialize audio while the confirmation still has browser user activation.
      if (pendingStart.newGame) openingAudio.current ??= createOpeningAudio();
      const ready = await enableCamera();
      confirmingCamera.current = false;
      if (!ready) {
        void openingAudio.current?.close().catch(() => {});
        openingAudio.current = null;
        return;
      }
      setStage(pendingStart.next);
      setPendingStart(null);
      if (pendingStart.newGame) setOpening(true);
      else setMenuOpen(false);
    }
    return <>
      <MainMenu onStart={(next, newGame) => setPendingStart({ next, newGame })} />
      {pendingStart && <dialog ref={cameraDialog} className="cover-dialog" aria-labelledby="camera-title"
        aria-describedby="camera-instructions" onCancel={event => event.preventDefault()}>
        <h2 id="camera-title">{t('需要摄像头', 'Camera required')}</h2>
        <p id="camera-instructions">{t(
          '游戏需要摄像头识别手势和姿势。点击确认，然后在浏览器提示中允许使用摄像头。',
          'This game needs your camera to detect hand gestures and poses. Select Confirm, then allow camera access in your browser.',
        )}</p>
        <p role="status">{requesting ? t('正在等待摄像头连接…', 'Waiting for camera access…')
          : failed && (denied ? t(
            '摄像头权限未开启。请在浏览器的网站设置中允许使用摄像头，然后重试。',
            'Camera access is blocked. Allow it in your browser’s site settings, then try again.',
          ) : unavailable ? t(
            '无法启动摄像头。请关闭可能正在使用摄像头的应用，然后重试。',
            'Could not start the camera. Close any other app using it, then try again.',
          ) : t(
            '未检测到可用摄像头。请检查摄像头是否已连接，然后重试。',
            'No available camera detected. Check that it is connected, then try again.',
          ))}</p>
        <button autoFocus aria-disabled={requesting} onClick={confirmCamera}>
          {failed ? t('重试', 'Try again') : t('确认', 'Confirm')}
        </button>
      </dialog>}
    </>;
  }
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
