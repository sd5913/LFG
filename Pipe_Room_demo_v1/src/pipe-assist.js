import { SEGMENTS, HAZARDS, VALVES, DIR_OPPOSITE, TOTAL_LENGTH, routeAt, clamp } from './route.js';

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
export function movementAudioMode(from, to, motion, jumping = false) {
  if (Math.abs(to - from) <= .001) return 'idle';
  return isLadder(motion.segment) ? 'ladder' : jumping ? 'idle' : 'crawl';
}

export const TUTORIALS = {
  steam: { title: ['蒸汽断口', 'STEAM GAP'], body: ['蒸汽停止时：SPACE + 方向键跳过', 'Steam off: SPACE + direction to jump'] },
  rat: { title: ['老鼠来袭', 'RAT APPROACHING'], body: ['SPACE 跳跃闪避', 'SPACE to dodge'] },
  ladder: { title: ['梯子', 'LADDER'], body: ['W / ↑ 上爬 · S / ↓ 下爬', 'W / ↑ up · S / ↓ down'] },
  valve: { title: ['锁住的阀门', 'LOCKED VALVE'], body: ['E 打开阀门界面', 'E to open valve panel'] },
  gesture: { title: ['手势交互', 'GESTURE CONTROL'], body: ['握拳 0.55 秒，再向左或右倾斜；也可长按 ENTER。', 'Hold a fist for 0.55 s, then tilt left or right; or hold ENTER.'] },
};

export const TUTORIAL_DURATION = 4800;
export const GESTURE_TUTORIAL_DURATION = 6500;

// Per run, per obstacle type. Multiple first encounters may coexist, without
// replacing each other or blocking movement. All timing uses the game clock.
export class FirstEncounterTips {
  constructor() { this.reset(); }
  reset() { this.seen = new Set(); this.active = new Map(); this.targets = new Map(); }
  show(id, now, target = null) {
    if (!TUTORIALS[id] || this.seen.has(id)) return false;
    this.seen.add(id);
    this.targets.set(id, target);
    this.active.set(id, now + (id === 'gesture' ? GESTURE_TUTORIAL_DURATION : TUTORIAL_DURATION));
    return true;
  }
  dismiss(id) { this.active.delete(id); this.targets.delete(id); }
  visible(now) {
    for (const [id, until] of this.active) if (now >= until) this.dismiss(id);
    return [...this.active.keys()];
  }
}

// Keep each first encounter attached to the particular obstacle that triggered it.
export function nearbyTutorialTargets(s, rats, opened) {
  const result = [];
  const nearest = (items, distance) => items.reduce((best, item) => !best || distance(item) < distance(best) ? item : best, null);
  const steam = nearest(HAZARDS.filter(({opening:[a,b]}) => s >= a-190 && s <= b+190), h => Math.abs(s-h.center));
  if (steam) result.push({id:'steam', target:steam});
  const rat = nearest(rats.filter(r => Math.abs(r.s-s)<=310 && ratZoneAt(r.s)?.id === ratZoneAt(s)?.id), r => Math.abs(r.s-s));
  if (rat) result.push({id:'rat', target:rat});
  const ladder = nearest(SEGMENTS.filter(seg => isLadder(seg) && s>=seg.start-140 && s<=seg.end+140), seg => Math.abs(s-clamp(s,seg.start,seg.end)));
  if (ladder) result.push({id:'ladder', target:ladder});
  const valve = nearest(VALVES.filter(v => !opened[v.id] && Math.abs(s-v.at)<139), v => Math.abs(s-v.at));
  if (valve) result.push({id:'valve', target:valve});
  return result;
}
export function nearbyTutorials(s, rats, opened) {
  return nearbyTutorialTargets(s,rats,opened).map(item => item.id);
}

// A steam opening is a physical break in the pipe even when the steam is off.
// Keep the rat's body clear of the rim, not just its centre.
export const RAT_RIM_CLEARANCE = 36;
const ratZones = [];
let zoneStart = 0;
for (const hazard of [...HAZARDS].sort((a,b)=>a.opening[0]-b.opening[0])) {
  ratZones.push({id:ratZones.length, min:zoneStart, max:hazard.opening[0]-RAT_RIM_CLEARANCE});
  zoneStart = hazard.opening[1]+RAT_RIM_CLEARANCE;
}
ratZones.push({id:ratZones.length,min:zoneStart,max:TOTAL_LENGTH});
export const RAT_ZONES = Object.freeze(ratZones.map(Object.freeze));
export function ratZoneAt(s) { return RAT_ZONES.find(z => s>=z.min && s<=z.max); }
// Spawn in the player's accessible stretch so early levels still have rats.
// A single rat per stretch keeps the new persistent patrols from accumulating.
export function spawnRatForPlayer(playerS,rats,id) {
  const zone = ratZoneAt(playerS);
  if (!zone || rats.some(r => r.zoneId === zone.id || ratZoneAt(r.s)?.id === zone.id)) return null;
  const ahead=zone.max-playerS, behind=playerS-zone.min;
  const dir=ahead>=Math.min(360,behind) ? -1 : 1;
  const s=clamp(playerS-dir*440,zone.min,zone.max);
  if (Math.abs(s-playerS)<180) return null;
  return {id,s,dir,zoneId:zone.id,warned:false};
}
export function advanceRat(rat,distance) {
  const zone=RAT_ZONES[rat.zoneId] ?? ratZoneAt(rat.s);
  if (!zone) return null;
  const length=zone.max-zone.min;
  const current=clamp(rat.s,zone.min,zone.max)-zone.min;
  const initial=rat.dir===1 ? current : 2*length-current;
  const phase=((initial+Math.max(0,distance))%(2*length)+2*length)%(2*length);
  return {...rat,zoneId:zone.id,s:zone.min+(phase<=length?phase:2*length-phase),dir:phase<length?1:-1};
}
export function ratFacing(rat) {
  const dir=rat.dir===1?1:-1;
  const segment=routeAt(rat.s+dir*.001);
  return dir===1?segment.forward:DIR_OPPOSITE[segment.forward];
}

const rect = (x,y,w,h) => ({x,y,w,h});
const centered = (x,y,w,h) => rect(x-w/2,y-h/2,w,h);
const intersects = (a,b) => a.x < b.x+b.w && a.x+a.w > b.x && a.y < b.y+b.h && a.y+a.h > b.y;
// Reserve all traversal lanes, the full steam plume, valve art, and entry/exit.
const staticNoCover = [
  ...SEGMENTS.map(seg=>rect(Math.min(seg.from[0],seg.to[0])-59,Math.min(seg.from[1],seg.to[1])-59,Math.abs(seg.to[0]-seg.from[0])+118,Math.abs(seg.to[1]-seg.from[1])+118)),
  ...HAZARDS.map(h=>{const p=routeAt(h.center);return rect(p.x-100,p.y-185,200,245);}),
  ...VALVES.map(v=>rect(v.position[0]-95,v.position[1]-110,190,200)),
  centered(123,812,140,145),centered(1538,790,170,150),
];
export function tutorialAnchor(id,target,playerS) {
  if (!target) return null;
  if (id==='steam') return routeAt(target.center);
  if (id==='rat') return routeAt(target.s);
  if (id==='ladder') return routeAt((target.start+target.end)/2);
  if (id==='valve') return {x:target.position[0],y:target.position[1]};
  return null;
}
export function tutorialExclusions(playerS,rats,placed=[]) {
  const player=routeAt(playerS);
  return [...staticNoCover,centered(player.x,player.y-35,120,160),...rats.map(r=>{const p=routeAt(r.s);return centered(p.x,p.y,100,95);}),...placed];
}
// Position measured cards in the nearest available space outside every obstacle.
// If no safe location exists, don't cover gameplay just to force a hint onscreen.
export function placeTutorial(anchor,w,h,exclusions,previous=null) {
  if (!anchor || w<=0 || h<=0) return null;
  const safe=r=>r.x>=26&&r.y>=115&&r.x+r.w<=1645&&r.y+r.h<=895&&!exclusions.some(b=>intersects(r,b));
  if(previous && safe(previous) && Math.hypot(previous.x+w/2-anchor.x,previous.y+h/2-anchor.y)<225 && Math.abs(previous.w-w)<1 && Math.abs(previous.h-h)<1) return previous;
  let best=null,score=Infinity;
  // Search nearby open space rather than pinning the box over the object.
  for(let dx=-360;dx<=360;dx+=20) for(let dy=-280;dy<=280;dy+=20){
    const r=centered(anchor.x+dx,anchor.y+dy,w,h);
    const cost=Math.hypot(dx,dy);
    if(cost<score&&safe(r)){best=r;score=cost;}
  }
  return best;
}
