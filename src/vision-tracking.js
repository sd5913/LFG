import handModel from './vision-models/hand.task?url';
import poseModel from './vision-models/pose-lite.task?url';

const resources = new Map();
// These are the existing MediaPipe hand and pose-lite float16 v1 models.
const modelUrls = { hand: handModel, pose: poseModel };
let initialization = Promise.resolve();

function loadOnce(key, load) {
  if (!resources.has(key)) {
    resources.set(key, load().catch(error => {
      resources.delete(key);
      throw error;
    }));
  }
  return resources.get(key);
}

async function fetchBytes(url) {
  const cache = import.meta.env.PROD ? 'force-cache' : 'default';
  if (import.meta.env.PROD && typeof DecompressionStream === 'function') {
    try {
      const compressed = await fetch(`${url}.gz`, { cache });
      if (compressed.ok) {
        const bytes = await compressed.arrayBuffer();
        const signature = new Uint8Array(bytes, 0, Math.min(2, bytes.byteLength));
        if (signature[0] === 0x1f && signature[1] === 0x8b) {
          const body = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
          return await new Response(body).arrayBuffer();
        }
        // Some static servers set Content-Encoding and the browser decodes the response.
        if (compressed.headers.has('content-encoding')) return bytes;
      }
    } catch { /* The standard assets remain available on hosts without gzip files. */ }
  }
  const response = await fetch(url, { cache });
  if (!response.ok) throw new Error(`Could not load recognition asset (${response.status})`);
  return response.arrayBuffer();
}

function visionRuntime() {
  return loadOnce('runtime', async () => {
    const { FilesetResolver, HandLandmarker, PoseLandmarker } = await import('@mediapipe/tasks-vision');
    const simd = await FilesetResolver.isSimdSupported();
    // These scripts are loaded as classic scripts by MediaPipe.
    const wasmLoaderPath = simd
      ? new URL('../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.js', import.meta.url).href
      : new URL('../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.js', import.meta.url).href;
    const wasmUrl = simd
      ? new URL('../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_internal.wasm', import.meta.url).href
      : new URL('../node_modules/@mediapipe/tasks-vision/wasm/vision_wasm_nosimd_internal.wasm', import.meta.url).href;
    const binary = await fetchBytes(wasmUrl);
    const wasmBinaryPath = URL.createObjectURL(new Blob([binary], { type: 'application/wasm' }));
    return { fileset: { wasmLoaderPath, wasmBinaryPath }, hand: HandLandmarker, pose: PoseLandmarker };
  });
}

function modelBytes(kind) {
  return loadOnce(kind, async () => new Uint8Array(await fetchBytes(modelUrls[kind])));
}

export function warmVision(kind) {
  return Promise.all([visionRuntime(), modelBytes(kind)]).catch(() => {});
}

export async function createLandmarker(kind, options, isCurrent) {
  const [runtime, modelAssetBuffer] = await Promise.all([visionRuntime(), modelBytes(kind)]);
  const create = async () => {
    if (!isCurrent()) return null;
    const baseOptions = { modelAssetBuffer, delegate: 'GPU' };
    let model;
    try {
      model = await runtime[kind].createFromOptions(runtime.fileset, { ...options, baseOptions, runningMode: 'VIDEO' });
    } catch {
      if (!isCurrent()) return null;
      model = await runtime[kind].createFromOptions(runtime.fileset, {
        ...options, baseOptions: { ...baseOptions, delegate: 'CPU' }, runningMode: 'VIDEO',
      });
    }
    if (isCurrent()) return model;
    model.close();
    return null;
  };
  // MediaPipe 0.10.14 uses a shared global WASM factory during initialization.
  const result = initialization.then(create);
  initialization = result.catch(() => {});
  return result;
}
