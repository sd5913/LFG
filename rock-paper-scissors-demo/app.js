import { installFramePause, isGamePaused, gameTimeout, gameInterval } from '../src/game-pause.js';
import {playSfx} from '../src/audio-manager.js';
installFramePause();
import { createFrameLocale } from '../src/game-locale.js';
import { GAME_CAMERA_EVENT, hasLiveVideo, requestGameCamera, stopGameCamera } from '../src/game-camera.js';
const $ = id => document.getElementById(id);
const {t, setText} = createFrameLocale();
const ROUND_PAUSE_MS = 3000;
const inStreetEscape = window.parent !== window;
const names = {rock:['石头','Rock'],paper:['布','Paper'],scissors:['剪刀','Scissors']};
const beats = {rock:'scissors',paper:'rock',scissors:'paper'};
const policeGestureArt = {
  rock: new URL('./assets/police-rock.png', import.meta.url).href,
  paper: new URL('./assets/police-paper.png', import.meta.url).href,
  scissors: new URL('./assets/police-scissors.png', import.meta.url).href,
};
const edges = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const state = {mode:'idle',stream:null,ownsStream:false,model:null,lastVideo:-1,detected:null,stable:null,frames:0,selected:'paper',timer:null,gestureTimer:null,revealTimer:null,roundPause:null,raf:0,round:0,playerWins:0,policeWins:0,history:[]};
const $video=$('camera'),$canvas=$('landmarks'),ctx=$canvas.getContext('2d');
let streetCameraStream;
let streetRoundStarted = false;
let cameraAttempt = 0;
function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function classify(p){
  if(!p?.length)return null;
  const open=[[8,6],[12,10],[16,14],[20,18]].map(([tip,pip])=>distance(p[tip],p[0])>distance(p[pip],p[0])*1.12);
  if(open.every(Boolean))return 'paper';
  if(open[0]&&open[1]&&!open[2]&&!open[3])return 'scissors';
  if(open.every(v=>!v))return 'rock';
  return null;
}
function draw(points){ctx.clearRect(0,0,$canvas.width,$canvas.height);if(!points)return;ctx.strokeStyle='#5cf4e9';ctx.fillStyle='#ffd56c';ctx.lineWidth=3;for(const [a,b] of edges){ctx.beginPath();ctx.moveTo(points[a].x*$canvas.width,points[a].y*$canvas.height);ctx.lineTo(points[b].x*$canvas.width,points[b].y*$canvas.height);ctx.stroke()}for(const p of points)ctx.fillRect(p.x*$canvas.width-3,p.y*$canvas.height-3,6,6)}
function showGesture(g){
  // The lower-left panel belongs only to the guard; the player's hand is shown in the scanner and under the thief portrait.
  if (g) setText('detected', `当前出拳：${names[g][0]}`, `Current gesture: ${names[g][1]}`);
  else setText('detected', '请将一只手放进扫描框', 'Place one hand inside the scan frame');
}
function highlightCountdownGesture(gesture){
  document.querySelectorAll('.hands>div').forEach(el=>el.classList.toggle('countdown-active',el.dataset.gesture===gesture));
}
function clearCountdownGesture(){document.querySelectorAll('.hands>div').forEach(el=>el.classList.remove('countdown-active'))}
function showPoliceGesture(g){
  const choice=$('police-choice');
  choice.replaceChildren();
  if(!g)return;
  const image=document.createElement('img');
  image.src=policeGestureArt[g];
  image.dataset.zhAlt=`保安出${names[g][0]}`;
  image.dataset.enAlt=`Guard plays ${names[g][1]}`;
  image.alt=t(image.dataset.zhAlt,image.dataset.enAlt);
  choice.append(image);
}
function showPlayerGesture(g){
  const choice=$('player-choice');
  choice.replaceChildren();
  if(!g)return;
  const image=document.createElement('img');
  image.src=policeGestureArt[g];
  image.dataset.zhAlt=`你出${names[g][0]}`;
  image.dataset.enAlt=`You play ${names[g][1]}`;
  image.alt=t(image.dataset.zhAlt,image.dataset.enAlt);
  choice.append(image);
}
function setResult(zh,en=zh,kind=''){setText('result',zh,en);$('result').className='result '+kind}
async function loadCamera(sharedStream, attempt){
  setText('camera-status', '加载识别中…', 'Loading detection…');
  const stream = inStreetEscape ? sharedStream : await requestGameCamera();
  if (attempt !== cameraAttempt) {
    if (!inStreetEscape) stopGameCamera(stream);
    return false;
  }
  state.ownsStream = !sharedStream;
  state.stream = stream;
  $video.srcObject = stream;
  await $video.play();
  if (attempt !== cameraAttempt) return false;
  $canvas.width = $video.videoWidth;
  $canvas.height = $video.videoHeight;
  const mp=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
  if (attempt !== cameraAttempt) return false;
  const vision=await mp.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
  if (attempt !== cameraAttempt) return false;
  const opts={baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',delegate:'GPU'},runningMode:'VIDEO',numHands:1};
  let model;
  try{
    model=await mp.HandLandmarker.createFromOptions(vision,opts);
  }catch{
    model=await mp.HandLandmarker.createFromOptions(vision,{...opts,baseOptions:{...opts.baseOptions,delegate:'CPU'}});
  }
  if (attempt !== cameraAttempt) { model.close(); return false; }
  state.model=model;
  state.mode='camera';setText('camera-status', '实时识别中', 'Live detection');document.querySelector('.preview').classList.add('ready');scan();
  return true;
}
function scan(){if(state.mode!=='camera')return;state.raf=requestAnimationFrame(scan);if(isGamePaused()||$video.readyState<2||$video.currentTime===state.lastVideo)return;state.lastVideo=$video.currentTime;try{const points=state.model.detectForVideo($video,performance.now()).landmarks?.[0];draw(points);const g=classify(points);state.frames=g&&g===state.detected?state.frames+1:1;state.detected=g;if(state.frames>=3)state.stable=g;showGesture(state.stable)}catch{setText('camera-status', '识别暂时中断', 'Detection interrupted')}}
function stopCamera() {
  cameraAttempt++;
  cancelAnimationFrame(state.raf);
  if (state.ownsStream) stopGameCamera(state.stream);
  state.stream = null;
  state.ownsStream = false;
  $video.srcObject = null;
  state.model?.close?.();
  state.model = null;
  document.querySelector('.preview').classList.remove('ready');
  ctx.clearRect(0, 0, $canvas.width, $canvas.height);
}
function renderScore(){
  const round=Math.min(state.round+1,3);
  setText('round-label', `第 ${round} / 3 回合`, `Round ${round} / 3`);
  setText('score', `你 ${state.playerWins} : ${state.policeWins} 保安`, `You ${state.playerWins} : ${state.policeWins} Guard`);
  document.querySelectorAll('#round-marks b').forEach((el,i)=>{el.textContent=state.history[i]==='win'?'✓':state.history[i]==='lose'?'×':state.history[i]==='tie'?'—':i+1;el.className=state.history[i]||''});
}
function reveal(player, police){
  playSfx('rpsReveal',{gain:.74,cooldown:180});
  if(!player){setText('count', '？');$('count').className='count outcome-lose';setText('phase', '没有识别到石头、剪刀或布', 'No rock, paper or scissors detected');setResult('本回合未出拳，请再试一次', 'No gesture this round. Try again.', 'lose');setText('retry', '重试本回合', 'Retry round');$('retry').hidden=false;return}
  showPoliceGesture(police);showPlayerGesture(player);setText('phase', '');
  const outcome=police===player?'tie':beats[player]===police?'win':'lose';
  gameTimeout(()=>playSfx(outcome==='win'?'rpsWin':outcome==='lose'?'rpsLose':'rpsTie',{gain:.75}),180);
  const outcomes={win:['胜利！','WIN'],lose:['失败！','LOSS'],tie:['平局！','TIE']};
  setText('count', ...outcomes[outcome]);
  $('count').className=`count outcome-${outcome}`;
  state.history.push(outcome);state.round++;if(outcome==='win')state.playerWins++;if(outcome==='lose')state.policeWins++;
  renderScore();
  if (state.round < 3) {
    setResult('3 秒后开始下一回合', 'Next round in 3 seconds');
    state.roundPause = gameTimeout(countdown, ROUND_PAUSE_MS);
    return;
  }
  stopCamera();state.mode='idle';setText('round-label', '三回合结束', 'Match finished');
  const difference = state.playerWins - state.policeWins;
  if (difference === 0) {
    setResult(`三回合 ${state.playerWins}:${state.policeWins} 平局，请重新挑战`, `Tied ${state.playerWins}:${state.policeWins} after three rounds. Play again.`);
  } else {
    const outcome = difference > 0 ? 'win' : 'lose';
    if (outcome === 'win') {
      setResult(inStreetEscape
        ? `你以 ${state.playerWins}:${state.policeWins} 获胜！保安将被制住 3 秒，准备继续逃跑。`
        : `三回合你以 ${state.playerWins}:${state.policeWins} 获胜，成功逃脱！`,
        inStreetEscape ? `You won ${state.playerWins}:${state.policeWins}! The guard is stunned for 3 seconds. Keep running.`
          : `You won ${state.playerWins}:${state.policeWins} and escaped!`, 'win');
    } else {
      setResult(inStreetEscape
        ? `保安以 ${state.policeWins}:${state.playerWins} 获胜，失去一颗生命！`
        : `保安以 ${state.policeWins}:${state.playerWins} 获胜，小偷被逮捕。`,
        inStreetEscape ? `The guard won ${state.policeWins}:${state.playerWins}. Lost one heart!`
          : `The guard won ${state.policeWins}:${state.playerWins} and caught you.`, 'lose');
    }
    if (inStreetEscape) {
      state.roundPause = gameTimeout(() => {
        window.parent.postMessage({ type: 'street-rps-result', outcome }, window.location.origin);
      }, ROUND_PAUSE_MS);
      return;
    }
  }
  setText('retry', '重新挑战', 'Play again');$('retry').hidden=false;
}
function countdown(){
  let n=3,spinIndex=0;
  const gestures=['rock','paper','scissors'];
  const police = gestures[Math.floor(Math.random() * gestures.length)];
  $('retry').hidden=true;$('start').hidden=true;$('demo').hidden=true;
  playSfx('rpsCount',{gain:.68,cooldown:240});
  showPoliceGesture(null);showPlayerGesture(null);$('count').className='count';setText('count', n);
  const spin=()=>highlightCountdownGesture(gestures[spinIndex++%gestures.length]);
  spin();
  state.gestureTimer=gameInterval(spin,130);
  setText('phase', `第 ${state.round+1} 回合：倒数结束时锁定手势`, `Round ${state.round+1}: Your gesture locks when the countdown ends`);setResult('');
  state.timer = gameInterval(() => {
    n--;
    if (n > 0) {
      playSfx('rpsCount',{gain:.68,cooldown:240});
      setText('count', n);
      $('count').classList.remove('tick');
      void $('count').offsetWidth;
      $('count').classList.add('tick');
      return;
    }

    clearInterval(state.timer);
    clearInterval(state.gestureTimer);
    const player = state.mode === 'demo' ? state.selected : state.stable;
    highlightCountdownGesture(police);
    state.revealTimer = gameTimeout(() => {
      clearCountdownGesture();
      reveal(player, police);
    }, 260);
  }, 1000);
}
function clearRoundTimers() {
  clearInterval(state.timer);
  clearInterval(state.gestureTimer);
  clearTimeout(state.revealTimer);
  clearTimeout(state.roundPause);
}
function reset() {
  clearRoundTimers();
  stopCamera();
  clearCountdownGesture();
  Object.assign(state, {
    mode: 'idle', detected: null, stable: null, frames: 0, lastVideo: -1,
    round: 0, playerWins: 0, policeWins: 0, history: [],
  });
  $('count').className = 'count';
  setText('count', '准备', 'Ready');
  setText('phase', '');
  showPoliceGesture(null);
  showPlayerGesture(null);
  setText('camera-status', '摄像头未启动', 'Camera off');
  $('retry').hidden = true;
  for (const button of [$('start'), $('demo')]) {
    button.hidden = inStreetEscape;
    button.disabled = false;
  }
  setResult('准备好后开始挑战', 'Start when ready');
  showGesture(null);
  renderScore();
}

function useDemoInput(status = ['演示模式 · 摄像头已关闭', 'Demo mode · Camera off']) {
  state.mode = 'demo';
  showGesture(state.selected);
  setText('camera-cover', '在左下角选择要出的拳', 'Choose a gesture in the lower-left panel');
  setText('camera-status', ...status);
}

function startDemo() {
  reset();
  useDemoInput();
  countdown();
}

async function startCamera() {
  reset();
  const attempt = cameraAttempt;
  $('start').disabled = true;
  $('demo').disabled = true;
  setText('camera-cover', '请露出一只完整的手', 'Keep one whole hand in view');
  setResult('正在启动摄像头与手势识别…', 'Starting the camera and gesture detection…');
  try {
    if (await loadCamera(null, attempt)) countdown();
  } catch (error) {
    if (attempt !== cameraAttempt) return;
    stopCamera();
    console.error(error);
    setResult('手势识别启动失败，请检查摄像头权限与网络。', 'Could not start gesture detection. Check camera permissions and network access.', 'lose');
    setText('camera-status', '启动失败', 'Could not start');
    $('start').disabled = false;
    $('demo').disabled = false;
  }
}

function beginStreetRound() {
  if (!streetRoundStarted) {
    streetRoundStarted = true;
    countdown();
  }
}

async function syncStreetInput(stream) {
  if (state.round >= 3) return;
  // Keep the current round, score and countdown when the global camera changes.
  stopCamera();
  Object.assign(state, { detected: null, stable: null, frames: 0, lastVideo: -1 });
  if (!hasLiveVideo(stream)) {
    useDemoInput();
    beginStreetRound();
    return;
  }
  const attempt = cameraAttempt;
  state.mode = 'loading';
  showGesture(null);
  setText('camera-cover', '请露出一只完整的手', 'Keep one whole hand in view');
  try {
    if (await loadCamera(stream, attempt)) beginStreetRound();
  } catch {
    if (attempt !== cameraAttempt) return;
    stopCamera();
    useDemoInput(['手势识别暂不可用，已切换为演示模式', 'Gesture detection unavailable. Switched to demo mode.']);
    beginStreetRound();
  }
}

if (inStreetEscape) {
  document.documentElement.classList.add('rps-in-escape');
  window.addEventListener(GAME_CAMERA_EVENT, ({detail: stream}) => {
    if (streetCameraStream === stream) return;
    streetCameraStream = stream;
    void syncStreetInput(stream);
  });
} else {
  $('start').hidden = false;
  $('demo').hidden = false;
  $('start').onclick = () => startCamera();
  $('demo').onclick = () => startDemo();
}
$('retry').onclick = () => {
  if (state.round < 3 && state.mode !== 'idle') countdown();
  else if (inStreetEscape) {
    reset();
    streetRoundStarted = false;
    void syncStreetInput(streetCameraStream);
  }
  else reset();
};
document.querySelectorAll('.hands>div').forEach(el=>el.onclick=()=>{if(state.mode==='camera')return;state.selected=el.dataset.gesture;showGesture(state.selected)});
window.addEventListener('beforeunload', () => {
  clearRoundTimers();
  stopCamera();
});
