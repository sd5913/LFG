import { STREET_PLAYER_SPAWN, STREET_SPEED } from './street-route.js';

const GUARD_ENTRY_DELAY = 3;
const GUARD_CATCH_DISTANCE = 60;
const GUARD_BODY_HEIGHT = 96;
const GUARD_STUN_SECONDS = 3;
export const STREET_MAX_ALERT = 100;
export const STREET_MAX_HEALTH = 3;
const CHALLENGE_LOSS_ALERT = 50;
const OBSTACLE_HIT_ALERT = 30;
const OBSTACLE_RECOVERY_SECONDS = 2;

export function createStreetGuard(route) {
  // Get within reach around 45% of the route at full speed, leaving room for an airborne thief to land by halfway.
  const approachDistance = (route.van.triggerX - STREET_PLAYER_SPAWN) * .45;
  const approachTime = approachDistance / STREET_SPEED;
  const speed = (approachDistance - GUARD_CATCH_DISTANCE) / (approachTime - GUARD_ENTRY_DELAY);
  return { x: null, speed };
}

function takeStreetDamage(runtime, alertAmount) {
  runtime.alertLevel = Math.min(STREET_MAX_ALERT, runtime.alertLevel + alertAmount);
  runtime.health = Math.max(0, runtime.health - 1);
  if (runtime.health === 0) runtime.phase = 'arrested';
}

export function stunStreetGuard(guard, elapsed) {
  guard.stunnedUntil = elapsed + GUARD_STUN_SECONDS;
}

export function settleStreetChallenge(runtime, outcome) {
  if (runtime.phase !== 'challenge' || (outcome !== 'win' && outcome !== 'lose')) return false;

  if (outcome === 'lose') {
    takeStreetDamage(runtime, CHALLENGE_LOSS_ALERT);
  }
  runtime.lastChallengeOutcome = outcome;
  if (runtime.health > 0) {
    // Give the player time to leave contact range before another challenge.
    stunStreetGuard(runtime.guard, runtime.elapsed);
    runtime.phase = 'running';
  }
  return true;
}

export function advanceStreetChase(guard, playerX, playerHeight, elapsed, waitAtContact = false) {
  const moveFrom = Math.max(GUARD_ENTRY_DELAY, guard.stunnedUntil ?? 0, guard.lastUpdated ?? 0);
  if (elapsed < moveFrom) return false;

  const fromX = guard.x ?? STREET_PLAYER_SPAWN;
  const nextX = fromX + (elapsed - moveFrom) * guard.speed;
  const nearEdge = playerX - GUARD_CATCH_DISTANCE;
  const farEdge = playerX + GUARD_CATCH_DISTANCE;
  guard.lastUpdated = elapsed;

  if ((waitAtContact || playerHeight >= GUARD_BODY_HEIGHT) && fromX <= farEdge && nextX >= nearEdge) {
    // Stay in reach during recovery or a high jump instead of running past the thief.
    guard.x = Math.max(fromX, nearEdge);
    return waitAtContact;
  }

  guard.x = nextX;
  return nextX >= nearEdge && nextX <= farEdge && playerHeight < GUARD_BODY_HEIGHT;
}

export function recoverFromStreetObstacle(runtime, collision) {
  if (runtime.phase !== 'running' || runtime.hitObstacle === collision) return false;
  takeStreetDamage(runtime, OBSTACLE_HIT_ALERT);
  runtime.hitObstacle = collision;
  runtime.recoveryUntil = runtime.elapsed + OBSTACLE_RECOVERY_SECONDS;
  runtime.y = 0;
  runtime.jump = null;
  runtime.crouching = false;
  if (runtime.health > 0) runtime.phase = 'recovering';
  return true;
}

export function advanceStreetPursuit(runtime) {
  if (runtime.phase !== 'running' && runtime.phase !== 'recovering') return;
  const recovering = runtime.phase === 'recovering';
  const caught = advanceStreetChase(runtime.guard, runtime.x, -runtime.y, runtime.elapsed, recovering);
  if (recovering) {
    if (runtime.elapsed < runtime.recoveryUntil) return;

    runtime.phase = caught ? 'challenge' : 'running';
  } else if (caught) {
    runtime.phase = 'challenge';
  }
}

// Presentation only: estimate pose from the guard's existing world position.
// Never use this height or crouch state in pursuit or capture calculations.
export function streetGuardPose(route, x) {
  if (x == null) return { action: 'run', height: 0 };
  for (const { collision } of route.modules) {
    const end = collision.x + collision.width;
    const jumps = collision.kind === 'barrier' || collision.kind === 'gap';
    const margin = jumps ? 82 : 47;
    if (x < collision.x - margin || x > end + margin) continue;
    if (!jumps) return { action: 'crouch', height: 0 };
    const progress = (x - collision.x + margin) / (collision.width + 2 * margin);
    const height = (collision.kind === 'gap' ? 130 : 92) * Math.sin(Math.PI * progress);
    return { action: 'jump', height: Math.max(0, height) };
  }
  return { action: 'run', height: 0 };
}
