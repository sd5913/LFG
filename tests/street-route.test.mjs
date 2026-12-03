import assert from 'node:assert/strict';
import test from 'node:test';
import { MODULE_TYPES, SAFE_LEAD_SECONDS, SHORT_BARRICADE_ART_WIDTH, STREET_PLAYER_SPAWN, STREET_SPEED, createStreetRoute, fallsIntoStreetGap, firstStreetObstaclesByType, streetObstacleHintState, validateStreetRoute } from '../src/street-route.js';
import { advanceStreetJump, allowsStreetJump, isStreetCrouching, jumpOnSpacePress, pressStreetCrouch } from '../src/street-jump.js';
import { advanceStreetChase, advanceStreetPursuit, advanceStreetResumeCountdown, createStreetGuard, recoverFromStreetObstacle, settleStreetChallenge, stunStreetGuard, streetGuardPose, streetResumeCount } from '../src/street-chase.js';

test('a gap only fails grounded travel or a landing inside its opening', () => {
  const { collision: gap } = createStreetRoute(1).modules.find(({ type }) => type === MODULE_TYPES.LONG_JUMP);
  const left = gap.x;
  const right = left + gap.width;
  const middle = (left + right) / 2;
  assert.equal(fallsIntoStreetGap(gap, left - 10, left, false), false);
  assert.equal(fallsIntoStreetGap(gap, right, right + 10, false), false);
  assert.equal(fallsIntoStreetGap(gap, left, middle, true), false);
  assert.equal(fallsIntoStreetGap(gap, middle, right + 10, true), false);
  assert.equal(fallsIntoStreetGap(gap, middle, middle, false), true);
  assert.equal(fallsIntoStreetGap(gap, left - 10, right + 10, false), true);
  assert.equal(fallsIntoStreetGap(gap, right + 10, left - 10, false), true);
});

test('a small jump from the lip lands in the widened pit, while a lower double-tap jump clears it', () => {
  const { collision: gap } = createStreetRoute(5913).modules.find(({ type }) => type === MODULE_TYPES.LONG_JUMP);
  const farLip = gap.x + gap.width;
  const small = jumpOnSpacePress({ jump: null, y: 0 });
  const shortLanding = gap.x + advanceStreetJump(small, small.duration, 1).distance;
  assert.ok(fallsIntoStreetGap(gap, shortLanding, shortLanding, false));

  const takeoff = gap.x - 75;
  const player = { jump: jumpOnSpacePress({ jump: null, y: 0 }), y: 0 };
  const firstTap = advanceStreetJump(player.jump, .12, 1);
  player.y = -firstTap.height;
  const big = jumpOnSpacePress(player);
  assert.equal(big.big, true);
  const halfJump = advanceStreetJump(big, big.duration / 2, 1);
  const secondHalf = advanceStreetJump(big, big.duration / 2, 1);
  const longLanding = takeoff + firstTap.distance + halfJump.distance + secondHalf.distance;
  assert.ok(halfJump.height > 85 && halfJump.height < 175);
  assert.ok(longLanding > farLip);
  assert.equal(fallsIntoStreetGap(gap, longLanding, longLanding, false), false);
});

test('a second tap after 450 ms clears the gap and lands before the following obstacle in either direction', () => {
  const gap = { kind: 'gap', x: 600, width: 282 };
  const before = { kind: 'barrier', x: 300, width: 55 };
  const after = { kind: 'awning', x: 1180, width: 100 };
  for (const [direction, takeoff] of [[1, gap.x], [-1, gap.x + gap.width]]) {
    const player = { jump: null, y: 0 };
    player.jump = jumpOnSpacePress(player);
    assert.equal(player.jump.big, false);
    const smallStep = advanceStreetJump(player.jump, .45, direction);
    player.y = -smallStep.height;
    const big = jumpOnSpacePress(player);
    assert.equal(big.big, true);
    const landing = takeoff + smallStep.distance + advanceStreetJump(big, big.duration, direction).distance;
    if (direction > 0) assert.ok(landing >= gap.x + gap.width && landing < after.x);
    else assert.ok(landing <= gap.x && landing > before.x + before.width);
  }
});

test('Space can upgrade a small jump until landing and rapid taps queue only one follow-up', () => {
  const player = { jump: null, y: 0 };
  player.jump = jumpOnSpacePress(player);
  const descending = advanceStreetJump(player.jump, 1.35, 1);
  assert.equal(descending.landed, false);
  player.y = -descending.height;
  player.jump = jumpOnSpacePress(player);
  assert.equal(player.jump.big, true);
  advanceStreetJump(player.jump, .1, 1);

  const activeJump = player.jump;
  for (let tap = 0; tap < 5; tap += 1) {
    assert.equal(jumpOnSpacePress(player), activeJump);
  }
  assert.equal(activeJump.elapsed, .1);
  assert.equal(activeJump.nextJumpQueued, true);
});

test('holding Space counts as one press even after landing', () => {
  const held = { controlHeld: false, crouchOnLanding: false };
  const player = { jump: null, y: 0 };
  const keyDown = (repeated) => {
    if (allowsStreetJump(held, repeated)) player.jump = jumpOnSpacePress(player);
  };

  keyDown(false);
  player.y = -advanceStreetJump(player.jump, .5, 1).height;
  keyDown(true);
  assert.equal(player.jump.big, false);
  assert.equal(advanceStreetJump(player.jump, player.jump.duration, 1).landed, true);
  player.jump = null;
  player.y = 0;
  keyDown(true);
  assert.equal(player.jump, null);

  keyDown(false);
  keyDown(false);
  assert.equal(player.jump.big, true);
  keyDown(true);
  assert.equal(player.jump.nextJumpQueued, undefined);
});

test('a midair crouch tap replaces a queued rebound and takes effect after landing', () => {
  const held = { controlHeld: false, crouchOnLanding: false, crouchUntil: 0 };
  const player = { jump: jumpOnSpacePress({ jump: null, y: 0 }), y: 0 };
  player.jump = jumpOnSpacePress(player);
  jumpOnSpacePress(player);
  assert.equal(player.jump.nextJumpQueued, true);

  pressStreetCrouch(held, player.jump, 1000);
  assert.equal(player.jump.nextJumpQueued, false);
  assert.equal(allowsStreetJump(held, false), false);
  held.controlHeld = false;
  assert.equal(allowsStreetJump(held, true), false);
  assert.equal(isStreetCrouching(held, player.jump, 1900), false);
  assert.equal(isStreetCrouching(held, null, 2000), true);
  assert.equal(isStreetCrouching(held, null, 2619), true);
  assert.equal(isStreetCrouching(held, null, 2620), false);
  assert.equal(allowsStreetJump(held, true), false);
  assert.equal(allowsStreetJump(held, false), true);
});

const chaseRoute = createStreetRoute(1);

test('the guard leaves the shared starting point after five seconds and catches on first contact', () => {
  const guard = createStreetGuard(chaseRoute);
  const stoppedPlayer = STREET_PLAYER_SPAWN + STREET_SPEED;
  assert.equal(advanceStreetChase(guard, stoppedPlayer, 0, 4.999), false);
  assert.equal(guard.x, null);
  assert.equal(advanceStreetChase(guard, stoppedPlayer, 0, 5), false);
  assert.equal(guard.x, STREET_PLAYER_SPAWN);
  assert.equal(advanceStreetChase(guard, stoppedPlayer, 0, 5.5), false);
  assert.equal(advanceStreetChase(guard, stoppedPlayer, 0, 5.6), false);
  assert.equal(advanceStreetChase(guard, stoppedPlayer, 138, 5.8), false);
  assert.equal(advanceStreetChase(guard, stoppedPlayer, 0, 5.8), true);
});

test('after a challenge the guard waits six gameplay seconds, then resumes pursuit from the same spot', () => {
  const guard = createStreetGuard(chaseRoute);
  const playerX = STREET_PLAYER_SPAWN + STREET_SPEED;
  assert.equal(advanceStreetChase(guard, playerX, 0, 6), true);
  const catchX = guard.x;

  for (const catchTime of [6, 12]) {
    stunStreetGuard(guard, catchTime);
    assert.equal(advanceStreetChase(guard, playerX, 0, catchTime + 5.999), false);
    assert.equal(guard.x, catchX);
    assert.equal(advanceStreetChase(guard, playerX, 0, catchTime + 6), true);
    assert.equal(guard.x, catchX);
  }

  assert.equal(advanceStreetChase(guard, playerX + 600, 0, 19), false);
  assert.ok(guard.x > catchX);
});

test('each nonfatal challenge ends with a 3-2-1 countdown before the pursuit clock can resume', () => {
  for (const outcome of ['win', 'lose']) {
    const guard = createStreetGuard(chaseRoute);
    const x = STREET_PLAYER_SPAWN + STREET_SPEED;
    advanceStreetChase(guard, x, 0, 6);
    const caughtX = guard.x;
    const runtime = { phase: 'challenge', guard, x, y: 0, health: 2, alertLevel: 0, elapsed: 6 };

    assert.equal(settleStreetChallenge(runtime, outcome, 8000), true);
    assert.equal(runtime.phase, 'countdown');
    assert.equal(guard.stunnedUntil, 12);
    for (const [now, count] of [[8000, 3], [8999, 3], [9000, 2], [10000, 1], [10999, 1]]) {
      assert.equal(advanceStreetResumeCountdown(runtime, now), false);
      assert.equal(streetResumeCount(runtime, now), count);
      advanceStreetPursuit(runtime);
      assert.equal(guard.x, caughtX);
      assert.equal(runtime.elapsed, 6);
    }
    assert.equal(advanceStreetResumeCountdown(runtime, 11000), true);
    assert.equal(runtime.phase, 'running');
    assert.equal(streetResumeCount(runtime, 11000), 0);
    assert.equal(runtime.elapsed, 6);
  }
});

test('a challenge loss costs one heart, even when inherited alert is already high', () => {
  const runtime = { phase: 'challenge', health: 3, alertLevel: 0, elapsed: 4, guard: { x: STREET_PLAYER_SPAWN } };
  assert.equal(settleStreetChallenge(runtime, 'lose', 8000), true);
  assert.equal(runtime.alertLevel, 50);
  assert.equal(runtime.health, 2);
  assert.equal(runtime.phase, 'countdown');
  assert.equal(runtime.guard.stunnedUntil, 10);

  assert.equal(settleStreetChallenge(runtime, 'lose', 8100), false);
  assert.equal(runtime.alertLevel, 50);

  runtime.phase = 'challenge';
  assert.equal(settleStreetChallenge(runtime, 'win', 12000), true);
  assert.equal(runtime.alertLevel, 50);
  assert.equal(runtime.phase, 'countdown');

  runtime.phase = 'challenge';
  assert.equal(settleStreetChallenge(runtime, 'lose', 16000), true);
  assert.equal(runtime.alertLevel, 100);
  assert.equal(runtime.health, 1);
  assert.equal(runtime.phase, 'countdown');
  runtime.phase = 'challenge';
  assert.equal(settleStreetChallenge(runtime, 'lose', 20000), true);
  assert.equal(runtime.health, 0);
  assert.equal(runtime.phase, 'arrested');
  assert.equal(streetResumeCount(runtime, 20000), 0);

  const inheritedAlert = { phase: 'challenge', health: 3, alertLevel: 65, elapsed: 4, guard: {} };
  assert.equal(settleStreetChallenge(inheritedAlert, 'lose', 8000), true);
  assert.equal(inheritedAlert.alertLevel, 100);
  assert.equal(inheritedAlert.health, 2);
  assert.equal(inheritedAlert.phase, 'countdown');
});

test('after an obstacle hit, the guard runs to the player and waits at contact until recovery ends', () => {
  const x = STREET_PLAYER_SPAWN + 260;
  const obstacle = { kind: 'barrier', x, width: 54 };
  const runtime = { x, y: -20, jump: {}, phase: 'running', health: 3, alertLevel: 0, elapsed: 5.5, guard: createStreetGuard(chaseRoute) };
  recoverFromStreetObstacle(runtime, obstacle);
  assert.equal(runtime.phase, 'recovering');
  assert.equal(runtime.alertLevel, 30);
  assert.equal(runtime.health, 2);
  assert.equal(recoverFromStreetObstacle(runtime, obstacle), false);
  assert.equal(runtime.health, 2);
  assert.equal(runtime.recoveryUntil, 7.5);
  assert.equal(runtime.hitObstacle, obstacle);
  assert.equal(runtime.y, 0);
  assert.equal(runtime.jump, null);

  runtime.elapsed = 5.6;
  advanceStreetPursuit(runtime);
  const approachX = runtime.guard.x;
  runtime.elapsed = 6;
  advanceStreetPursuit(runtime);
  assert.ok(runtime.guard.x > approachX);
  assert.equal(runtime.phase, 'recovering');

  runtime.elapsed = 6.2;
  advanceStreetPursuit(runtime);
  const contactX = runtime.guard.x;
  assert.ok(contactX > approachX);
  assert.ok(contactX < x);
  assert.equal(runtime.phase, 'recovering');

  runtime.elapsed = 7.499;
  advanceStreetPursuit(runtime);
  assert.equal(runtime.guard.x, contactX);
  assert.equal(runtime.phase, 'recovering');
  assert.equal(runtime.x, x);

  runtime.elapsed = 7.5;
  advanceStreetPursuit(runtime);
  assert.equal(runtime.phase, 'challenge');
  assert.equal(runtime.alertLevel, 30);

  settleStreetChallenge(runtime, 'win', 10000);
  advanceStreetResumeCountdown(runtime, 13000);
  runtime.x += 300;
  runtime.elapsed = 13.5;
  advanceStreetPursuit(runtime);
  assert.equal(runtime.guard.x, contactX);
  runtime.elapsed = 13.6;
  advanceStreetPursuit(runtime);
  assert.ok(Math.abs(runtime.guard.x - contactX - runtime.guard.speed * .1) < 1e-9);
  assert.equal(runtime.phase, 'running');
});

test('obstacle recovery preserves remaining hearts and freezes immediately on the last hit', () => {
  const x = STREET_PLAYER_SPAWN + 900;
  const obstacle = { kind: 'awning', x, width: 100 };
  const runtime = { x, y: 0, phase: 'running', health: 2, alertLevel: 90, elapsed: 3, guard: createStreetGuard(chaseRoute) };
  assert.equal(recoverFromStreetObstacle(runtime, obstacle), true);
  assert.equal(runtime.health, 1);
  assert.equal(runtime.alertLevel, 100);
  runtime.elapsed = 5;
  advanceStreetPursuit(runtime);
  assert.equal(runtime.phase, 'running');
  assert.equal(recoverFromStreetObstacle(runtime, obstacle), false);
  assert.equal(runtime.health, 1);
  assert.equal(recoverFromStreetObstacle(runtime, { ...obstacle, x: x + 200 }), true);
  assert.equal(runtime.health, 0);
  assert.equal(runtime.phase, 'arrested');
  const guardX = runtime.guard.x;
  runtime.elapsed = 10;
  advanceStreetPursuit(runtime);
  assert.equal(runtime.guard.x, guardX);
});

test('guard visuals correspond to all four obstacle kinds without changing chase state', () => {
  for (const { collision } of chaseRoute.modules) {
    const middle = collision.x + collision.width / 2;
    const pose = streetGuardPose(chaseRoute, middle);
    if (collision.kind === 'barrier' || collision.kind === 'gap') {
      assert.equal(pose.action, 'jump');
      assert.ok(pose.height > 0);
    } else {
      assert.deepEqual(pose, { action: 'crouch', height: 0 });
    }
  }
  assert.deepEqual(streetGuardPose(chaseRoute, null), { action: 'run', height: 0 });
  assert.deepEqual(streetGuardPose(chaseRoute, STREET_PLAYER_SPAWN), { action: 'run', height: 0 });
});

test('the guard is slightly faster than the thief, whose head start lets a clean run reach the van', () => {
  for (const seed of [1, 42, 5913, 20261119, 0xffffffff]) {
    const route = createStreetRoute(seed);
    const duration = (route.van.triggerX - STREET_PLAYER_SPAWN) / STREET_SPEED;
    const oldCatchDistance = (route.van.triggerX - STREET_PLAYER_SPAWN) * .45;
    const oldSpeed = (oldCatchDistance - 60) / (duration * .45 - 5);
    const { speed } = createStreetGuard(route);
    assert.ok(Math.abs(speed - oldSpeed * .88) < 1e-9);
    assert.ok(speed > STREET_SPEED && speed < STREET_SPEED * 1.1);
    for (const step of [1 / 120, 1 / 60, .05]) {
      const guard = createStreetGuard(route);
      for (let elapsed = 0; elapsed <= duration; elapsed += step) {
        const playerX = STREET_PLAYER_SPAWN + STREET_SPEED * elapsed;
        assert.equal(advanceStreetChase(guard, playerX, 0, elapsed), false);
      }
    }
  }
});

test('air movement follows A/D at the ground speed and small jump range remains 1.5 barriers', () => {
  for (const delta of [1 / 120, 1 / 60, .05]) {
    for (const direction of [1, 0, -1]) {
      const jump = jumpOnSpacePress({ jump: null, y: 0 });
      let distance = 0;
      let step;
      do {
        step = advanceStreetJump(jump, delta, direction);
        distance += step.distance;
      } while (!step.landed);
      assert.ok(Math.abs(distance - direction * 1.5 * SHORT_BARRICADE_ART_WIDTH) < 1e-9);
      assert.equal(step.height, 0);
      assert.ok(step.groundTime >= 0 && step.groundTime < delta);
    }
  }

  const small = jumpOnSpacePress({ jump: null, y: 0 });
  const step = advanceStreetJump(small, .2, 1);
  assert.equal(step.distance, STREET_SPEED * .2);
  const big = jumpOnSpacePress({ jump: small, y: -step.height });
  assert.equal(advanceStreetJump(big, .2, 1).distance, STREET_SPEED * .2);
  assert.equal(advanceStreetJump(big, .2, 0).distance, 0);
  assert.equal(advanceStreetJump(big, .2, -1).distance, -STREET_SPEED * .2);
});

test('street escape route is deterministic and takes about a minute at the same ground and air speed', () => {
  for (const seed of [1, 42, 5913, 20261119, 0xffffffff]) {
    const route = createStreetRoute(seed);
    assert.deepEqual(route, createStreetRoute(seed));
    assert.equal(validateStreetRoute(route), true);
    assert.equal(route.safeLead, SAFE_LEAD_SECONDS * STREET_SPEED);
    const runSeconds = (route.van.triggerX - STREET_PLAYER_SPAWN) / STREET_SPEED;
    assert.ok(runSeconds >= 55 && runSeconds <= 65, `seed ${seed}: ${runSeconds}s`);
  }
});

test('opening routes mix all four obstacles within the first six and vary between seeds', () => {
  const openers = new Set();
  for (let seed = 1; seed <= 128; seed += 1) {
    const route = createStreetRoute(seed);
    assert.ok(validateStreetRoute(route));
    const opening = route.modules.slice(0, 6).map(({ type }) => type);
    assert.equal(new Set(opening).size, 4);
    openers.add(opening.join(','));
    for (let index = 6; index < route.modules.length; index += 6) {
      assert.equal(new Set(route.modules.slice(index, index + 6).map(({ type }) => type)).size, 4);
    }
  }
  assert.ok(openers.size >= 20);
});

test('each obstacle type gets a hint at its first route occurrence only', () => {
  for (const seed of [1, 42, 5913, 20261203]) {
    const { modules } = createStreetRoute(seed);
    const hinted = firstStreetObstaclesByType(modules);
    assert.equal(hinted.length, 4);
    assert.equal(new Set(hinted.map(({ type }) => type)).size, 4);
    for (const obstacle of hinted) {
      assert.equal(obstacle, modules.find(({ type }) => type === obstacle.type));
    }
  }
});

test('the starting view shows no hints before the player approaches an obstacle', () => {
  for (let seed = 1; seed <= 128; seed += 1) {
    const { modules } = createStreetRoute(seed);
    const distance = modules[0].collision.x - STREET_PLAYER_SPAWN;
    assert.equal(streetObstacleHintState(undefined, { started: false, visible: true, distance }), 'unseen');
  }
});

test('a hint appears only when the obstacle is visible and near, and does not return on backtracking', () => {
  const distant = { started: true, visible: true, distance: 501 };
  const approaching = { started: true, visible: true, distance: 500 };
  const unseen = streetObstacleHintState(undefined, distant);
  assert.equal(unseen, 'unseen');
  assert.equal(streetObstacleHintState(unseen, { ...approaching, visible: false }), 'unseen');
  const firstSight = streetObstacleHintState(unseen, approaching);
  assert.equal(firstSight, 'visible');
  assert.equal(streetObstacleHintState(firstSight, { ...approaching, distance: 30 }), 'visible');
  for (const after of [distant, { ...approaching, distance: 0 }]) {
    const dismissed = streetObstacleHintState(firstSight, after);
    assert.equal(dismissed, 'dismissed');
    assert.equal(streetObstacleHintState(dismissed, approaching), 'dismissed');
  }
});

test('obstacles have tighter spacing with recovery runway after long challenges', () => {
  for (const seed of [1, 12, 404, 911, 5913]) {
    const route = createStreetRoute(seed);
    for (const [index, module] of route.modules.entries()) {
      const { collision, type } = module;
      const collisionEnd = collision.x + collision.width;
      assert.ok(collision.x >= module.x, `${module.type}: collision starts before its art`);
      assert.ok(collisionEnd <= module.x + module.width, `${module.type}: collision exceeds its art`);
      const long = type === MODULE_TYPES.LONG_JUMP || type === MODULE_TYPES.LONG_CROUCH;
      if (long) {
        const runway = (module.x + module.width - collisionEnd) / STREET_SPEED;
        assert.ok(runway >= 1.5 && runway <= 2);
      }
      const next = route.modules[index + 1];
      if (next) {
        const gap = (next.collision.x - collisionEnd) / STREET_SPEED;
        assert.ok(gap >= 1.5 && gap <= 3.4, `${type} to ${next.type}: ${gap}s without obstacles`);
      }
    }
  }
});
