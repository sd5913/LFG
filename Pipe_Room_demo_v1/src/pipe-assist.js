import { SEGMENTS, HAZARDS, VALVES, DIR_OPPOSITE, routeAt } from './route.js';

export const isLadder = segment => ['up', 'down'].includes(segment?.forward);

// A ladder exit adopts the next horizontal segment's direction immediately,
// even when the player stops at the junction without pressing another key.
export function poseAfterMove(from, to, motion, facing) {
  const current = routeAt(to);
  if (Math.abs(to - from) <= .001 || !motion.segment) return { facing, segment: current };
  const segment = motion.segment;
  if (!isLadder(segment)) {
    return { facing: motion.delta > 0 ? segment.forward : DIR_OPPOSITE[segment.forward], segment: current };
  }
  if (Math.abs(to - motion.limit) < 1e-6) {
    const next = SEGMENTS[SEGMENTS.findIndex(item => item.id === segment.id) + motion.delta];
    if (next && !isLadder(next)) {
      return { facing: motion.delta > 0 ? next.forward : DIR_OPPOSITE[next.forward], segment: { ...current, ...next } };
    }
  }
  return { facing, segment: current };
}

// Use actual displacement and the segment being traversed, not held keys.
export function movementAudioMode(from, to, motion) {
  if (Math.abs(to - from) <= .001) return 'idle';
  return isLadder(motion.segment) ? 'ladder' : 'crawl';
}

export const TUTORIALS = {
  steam: { title: ['蒸汽断口', 'STEAM GAP'], body: ['蒸汽停止时，按 SPACE + 方向键跳过断口。', 'Wait for steam to stop, then press SPACE + a direction to jump across.'] },
  rat: { title: ['老鼠来袭', 'RAT APPROACHING'], body: ['老鼠靠近时，按 SPACE 跳跃闪避。', 'Press SPACE to jump over the rat as it approaches.'] },
  ladder: { title: ['梯子', 'LADDER'], body: ['按 W / ↑ 向上爬，S / ↓ 向下爬。', 'Use W / ↑ to climb up and S / ↓ to climb down.'] },
  valve: { title: ['锁住的阀门', 'LOCKED VALVE'], body: ['靠近阀门后，按 E 进入开阀界面。', 'Move close to the valve and press E to open the valve panel.'] },
  gesture: { title: ['手势交互', 'GESTURE CONTROL'], body: ['握拳 0.55 秒，再向左或右倾斜；也可长按 ENTER。', 'Hold a fist for 0.55 s, then tilt left or right; or hold ENTER.'] },
};

export const TUTORIAL_DURATION = 4800;
export const GESTURE_TUTORIAL_DURATION = 6500;

// Per run, per obstacle type. Multiple first encounters may coexist, without
// replacing each other or blocking movement. All timing uses the game clock.
export class FirstEncounterTips {
  constructor() { this.reset(); }
  reset() { this.seen = new Set(); this.active = new Map(); }
  show(id, now) {
    if (!TUTORIALS[id] || this.seen.has(id)) return false;
    this.seen.add(id);
    this.active.set(id, now + (id === 'gesture' ? GESTURE_TUTORIAL_DURATION : TUTORIAL_DURATION));
    return true;
  }
  dismiss(id) { this.active.delete(id); }
  visible(now) {
    for (const [id, until] of this.active) if (now >= until) this.active.delete(id);
    return [...this.active.keys()];
  }
}

export function nearbyTutorials(s, rats, opened) {
  const result = [];
  // Route distance avoids teaching about another floor through a wall.
  if (HAZARDS.some(({ opening: [a, b] }) => s >= a - 190 && s <= b + 190)) result.push('steam');
  if (rats.some(rat => Math.abs(rat.s - s) <= 310)) result.push('rat');
  if (SEGMENTS.some(seg => isLadder(seg) && s >= seg.start - 140 && s <= seg.end + 140)) result.push('ladder');
  if (VALVES.some(valve => !opened[valve.id] && Math.abs(s - valve.at) < 139)) result.push('valve');
  return result;
}
