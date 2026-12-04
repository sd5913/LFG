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
