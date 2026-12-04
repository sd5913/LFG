import test from 'node:test';
import assert from 'node:assert/strict';
import {SEGMENTS, HAZARDS, VALVES, movementForKey, routeAt} from '../src/route.js';
import {poseAfterMove, movementAudioMode, FirstEncounterTips, nearbyTutorials, TUTORIAL_DURATION, GESTURE_TUTORIAL_DURATION} from '../src/pipe-assist.js';

for (const [index, direction, facing] of [[1, 'up', 'left'], [3, 'up', 'right'], [1, 'down', 'left'], [3, 'down', 'right'], [5, 'up', 'left']]) {
  const ladder = SEGMENTS[index];
  test(`${ladder.id} ${direction} exit immediately faces ${facing}`, () => {
    const forward = direction === ladder.forward;
    const from = forward ? ladder.end - 2 : ladder.start + 2;
    const motion = movementForKey(from, direction);
    const end = forward ? ladder.end : ladder.start;
    const pose = poseAfterMove(from, end, motion, facing === 'left' ? 'right' : 'left');
    assert.equal(pose.facing, facing);
    assert.equal(pose.segment.id, SEGMENTS[index + (forward ? 1 : -1)].id);
    assert.deepEqual([pose.segment.x, pose.segment.y], [routeAt(end).x, routeAt(end).y]);
  });
}
test('horizontal reversal uses actual travel direction; a stopped move does not change facing', () => {
  const from = SEGMENTS[2].start + 50;
  const move = movementForKey(from, 'right');
  assert.equal(poseAfterMove(from, from - 5, move, 'left').facing, 'right');
  assert.equal(poseAfterMove(from, from, move, 'left').facing, 'left');
});
test('audio mode follows movement on all three ladders, in both directions, and stops at rest', () => {
  for (const index of [1, 3, 5]) {
    const segment = SEGMENTS[index];
    const from = segment.start + 50;
    for (const key of ['up', 'down']) {
      const move = movementForKey(from, key);
      assert.equal(movementAudioMode(from, from + move.delta * 2, move), 'ladder');
      assert.equal(movementAudioMode(from, from, move), 'idle');
    }
  }
  assert.equal(movementAudioMode(10, 12, movementForKey(10, 'right')), 'crawl');
  assert.equal(movementAudioMode(10, 10, movementForKey(10, 'up')), 'idle');
});
test('tips are one-time per category, may overlap, expire, and reset on a new run', () => {
  const tips = new FirstEncounterTips();
  assert.equal(tips.show('steam', 100), true);
  assert.equal(tips.show('rat', 200), true);
  assert.deepEqual(tips.visible(300), ['steam', 'rat']);
  assert.deepEqual(tips.visible(100 + TUTORIAL_DURATION), ['rat']);
  assert.equal(tips.show('steam', 6000), false);
  assert.equal(tips.show('gesture', 6000), true);
  assert.deepEqual(tips.visible(6000 + GESTURE_TUTORIAL_DURATION - 1), ['gesture']);
  assert.deepEqual(tips.visible(6000 + GESTURE_TUTORIAL_DURATION), []);
  tips.reset();
  assert.equal(tips.show('steam', 0), true);
});
test('tips trigger before contact, along the actual route, and ignore unlocked valves', () => {
  assert.deepEqual(nearbyTutorials(0, [], {}), []);
  assert.ok(nearbyTutorials(HAZARDS[0].opening[0] - 180, [], {}).includes('steam'));
  assert.ok(nearbyTutorials(100, [{s: 400}], {}).includes('rat'));
  assert.ok(!nearbyTutorials(100, [{s: 411}], {}).includes('rat'));
  assert.ok(nearbyTutorials(SEGMENTS[1].start - 135, [], {}).includes('ladder'));
  assert.ok(nearbyTutorials(VALVES[0].at - 130, [], {}).includes('valve'));
  assert.ok(!nearbyTutorials(VALVES[0].at, [], {left:true}).includes('valve'));
});

import {RAT_ZONES,RAT_RIM_CLEARANCE,ratZoneAt,advanceRat,ratFacing,spawnRatForPlayer,nearbyTutorialTargets,tutorialAnchor,tutorialExclusions,placeTutorial} from '../src/pipe-assist.js';

test('each steam gap is a permanent patrol boundary with body clearance',()=>{
 assert.equal(RAT_ZONES.length,4);
 for(const [i,h] of HAZARDS.entries()){
  assert.equal(RAT_ZONES[i].max,h.opening[0]-RAT_RIM_CLEARANCE);
  assert.equal(RAT_ZONES[i+1].min,h.opening[1]+RAT_RIM_CLEARANCE);
  assert.equal(ratZoneAt(h.center),undefined);
  for(const [zone,dir,edge] of [[RAT_ZONES[i],1,'max'],[RAT_ZONES[i+1],-1,'min']]){
   const rat={s:zone[edge]-dir*2,dir,zoneId:zone.id};
   const next=advanceRat(rat,10);
   assert.equal(next.dir,-dir);
   assert.ok(Math.abs(next.s-(zone[edge]-dir*8))<1e-7);
  }
 }
});
test('patrols stay in their region for long frames and turn at both ends',()=>{
 for(const z of RAT_ZONES){
  let rat={s:z.min,dir:1,zoneId:z.id};
  for(let i=0;i<1000;i++){rat=advanceRat(rat,248*(i%3===0?5:.016));assert.ok(rat.s>=z.min-1e-8&&rat.s<=z.max+1e-8);}
  assert.equal(advanceRat({s:z.min+1,dir:-1,zoneId:z.id},1).dir,1);
 }
});
test('rat art follows its reflected direction on horizontal pipe and ladder',()=>{
 for(const seg of SEGMENTS){const s=seg.start+seg.length/2;assert.equal(ratFacing({s,dir:1}),seg.forward);assert.equal(ratFacing({s,dir:-1}),({left:'right',right:'left',up:'down',down:'up'})[seg.forward]);}
});
test('each accessible stretch can spawn a rat without stacking or spawning inside the player',()=>{
 const rats=[];
 for(const z of RAT_ZONES){const p=(z.min+z.max)/2;const r=spawnRatForPlayer(p,rats,z.id);assert.ok(r);assert.ok(Math.abs(p-r.s)>=180);assert.equal(ratZoneAt(r.s).id,z.id);rats.push(r);assert.equal(spawnRatForPlayer(p,rats,50),null);}
 assert.equal(spawnRatForPlayer(HAZARDS[0].center,rats,99),null);
});
test('crawl loop mode stops when airborne or stationary; ladder mode is preserved',()=>{
 const move=movementForKey(100,'right');assert.equal(movementAudioMode(100,105,move),'crawl');assert.equal(movementAudioMode(100,105,move,true),'idle');assert.equal(movementAudioMode(100,100,move),'idle');
});
test('first tutorial retains the actual encountered target and ignores rats across gaps',()=>{
 const h=HAZARDS[0],rat={id:1,s:h.opening[1]+40};
 const items=nearbyTutorialTargets(h.opening[0]-40,[rat],{});assert.ok(!items.some(x=>x.id==='rat'));
 const steam=items.find(x=>x.id==='steam');assert.equal(steam.target,h);
 const tips=new FirstEncounterTips();tips.show(steam.id,0,steam.target);tips.show('steam',10,HAZARDS[1]);assert.equal(tips.targets.get('steam'),h);tips.visible(TUTORIAL_DURATION);assert.equal(tips.targets.has('steam'),false);
});
test('local tips can be placed beside each obstacle without covering protected geometry',()=>{
 const overlap=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
 const entries=[...HAZARDS.map(target=>['steam',target,target.opening[0]-150]),...SEGMENTS.filter(s=>['up','down'].includes(s.forward)).map(target=>['ladder',target,target.start]),...VALVES.map(target=>['valve',target,target.at-100]),...RAT_ZONES.map(z=>['rat',{s:(z.min+z.max)/2},z.min])];
 for(const [id,target,s] of entries){const anchor=tutorialAnchor(id,target,s),excluded=tutorialExclusions(s,id==='rat'?[target]:[]);const pos=placeTutorial(anchor,280,64,excluded);assert.ok(pos,`${id} ${target.id??target.s}`);assert.ok(!excluded.some(x=>overlap(x,pos)));assert.ok(Math.hypot(pos.x+140-anchor.x,pos.y+32-anchor.y)<360);}
});
test('multiple active tips avoid one another and do not cover gameplay if no safe space exists',()=>{
 const a=tutorialAnchor('steam',HAZARDS[0]);const exclusions=tutorialExclusions(400,[]);const first=placeTutorial(a,280,64,exclusions);assert.ok(first);const second=placeTutorial(a,280,64,[...exclusions,first]);assert.ok(second);assert.notDeepEqual(first,second);assert.equal(placeTutorial(a,280,64,[{x:0,y:0,w:1671,h:941}]),null);
});
