import { palmRotation } from './gesture-valve.js';

const CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12], [9, 13], [13, 14], [14, 15],
  [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
];

export function createValveView(scene, setText) {
  const canvas = scene.querySelector('#hand-overlay');
  const context = canvas.getContext('2d');
  const meter = scene.querySelector('#gesture-meter');
  const readout = scene.querySelector('#gesture-readout');
  let gesture = null;
  let simulation = 0;
  let wheelAngle = 0;

  function renderProgress() {
    const turning = gesture && gesture.phase !== 'grip';
    const progress = simulation || (turning ? gesture.turnProgress : gesture?.gripProgress ?? 0);
    const percent = Math.round(progress * 100);
    meter.style.setProperty('--fill', `${progress * 100}%`);
    meter.setAttribute('aria-valuenow', percent);
    readout.textContent = turning && !simulation ? `${Math.min(38, gesture.angle)}° / 38°` : `${percent}%`;
    scene.style.setProperty('--wheel-angle', `${simulation ? simulation * 38 : wheelAngle}deg`);
  }

  function drawHand(points, videoAspect) {
    const { width, height } = canvas;
    context.clearRect(0, 0, width, height);
    scene.toggleAttribute('data-hand-visible', Boolean(points));
    if (!points) return;

    const drawWidth = Math.min(width, height * videoAspect);
    const drawHeight = Math.min(height, width / videoAspect);
    const joints = points.map(({ x, y }) => [
      Math.round((width - drawWidth) / 2 + (1 - x) * drawWidth),
      Math.round((height - drawHeight) / 2 + y * drawHeight),
    ]);
    context.strokeStyle = '#6ceac2';
    context.lineWidth = 2;
    context.beginPath();
    for (const [from, to] of CONNECTIONS) {
      context.moveTo(...joints[from]);
      context.lineTo(...joints[to]);
    }
    context.stroke();
    context.fillStyle = '#9bffdb';
    for (const [x, y] of joints) {
      context.beginPath();
      context.arc(x, y, 3, 0, 2 * Math.PI);
      context.fill();
    }
  }

  function setCamera(mode) {
    scene.dataset.camera = mode;
    if (mode === 'active') {
      setText('camera-empty', '未检测到手', 'NO HAND DETECTED');
    } else if (mode === 'loading') {
      setText('camera-empty', '正在开启摄像头…', 'STARTING CAMERA…');
    } else {
      setText('camera-empty', '摄像头未开启', 'CAMERA OFF');
      reset();
    }
  }

  function reset() {
    scene.dataset.phase = 'grip';
    gesture = null;
    simulation = 0;
    wheelAngle = 0;
    drawHand(null);
    renderProgress();
  }

  function renderGesture(next, points, video, baseline) {
    gesture = next;
    scene.dataset.phase = next.phase;
    if (next.phase === 'grip') {
      wheelAngle = 0;
      setText('gesture-status', '将手放入识别框，握拳保持 0.55 秒', 'KEEP YOUR HAND IN VIEW AND HOLD A FIST FOR 0.55 S');
    } else if (next.phase === 'turn') {
      setText('gesture-status', '保持握拳，向左或向右慢慢倾斜', 'KEEP YOUR FIST CLOSED AND TILT LEFT OR RIGHT');
    }

    if (next.phase !== 'grip' && next.fist && baseline != null) {
      const angle = palmRotation(points);
      if (angle != null) {
        const relative = angle - baseline;
        // The scanner is mirrored, so the valve follows the direction shown on screen.
        wheelAngle = -Math.atan2(Math.sin(relative), Math.cos(relative)) * 180 / Math.PI;
      }
    }
    drawHand(points, video.videoHeight ? video.videoWidth / video.videoHeight : 4 / 3);
    renderProgress();
  }

  function renderSimulation(progress) {
    if (simulation === progress) return;
    simulation = progress;
    renderProgress();
  }

  return { reset, setCamera, renderGesture, renderSimulation };
}
