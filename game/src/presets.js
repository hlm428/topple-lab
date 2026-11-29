// Topple Lab — build presets: Tower, Pyramid, Bridge, Dominoes.
// One job: turn a named preset into a scene of parts. Every preset
// clears the scene first, then builds, and returns its toast line.
import { STAGE_W, GROUND_TOP } from './config.js';

const Matter = window.Matter;

export function clearDynamic(world) {
  for (const body of Matter.Composite.allBodies(world)) {
    if (!body.isStatic) Matter.Composite.remove(world, body);
  }
  // Drop any joints too (bridge-deck links, grab constraint) so a preset
  // change or Clear never leaves a constraint pointing at a removed body.
  for (const c of Matter.Composite.allConstraints(world)) {
    Matter.Composite.remove(world, c);
  }
}

function rowOfBlocks(spawn, count, rowIndex, blockSize, centerX) {
  const y = GROUND_TOP - blockSize / 2 - rowIndex * blockSize;
  for (let j = 0; j < count; j++) {
    const x = centerX + (j - (count - 1) / 2) * blockSize;
    spawn.spawnBlock(x, y, blockSize / 62, { angle: 0 });
  }
}

export function buildTower(spawn) {
  const rows = [5, 5, 4, 4, 3, 3];
  rows.forEach((count, i) => rowOfBlocks(spawn, count, i, 58, STAGE_W / 2));
  spawn.spawnBall(430, 70);
  spawn.spawnBall(500, 46);
  return 'Tower built — now knock it down!';
}

export function buildPyramid(spawn) {
  const rows = [6, 5, 4, 3, 2, 1];
  rows.forEach((count, i) => rowOfBlocks(spawn, count, i, 56, STAGE_W / 2));
  return 'Pyramid built — drop a bomb on it!';
}

export function buildBridge(spawn) {
  const leftX = Math.round(STAGE_W * 0.22);
  const rightX = Math.round(STAGE_W * 0.78);
  for (let i = 0; i < 4; i++) {
    rowOfBlocks(spawn, 1, i, 58, leftX);
    rowOfBlocks(spawn, 1, i, 58, rightX);
  }
  const pillarTop = GROUND_TOP - 4 * 58;
  // Deck: 3 wide planks (scale 1.5 → 174×27), centres 280/454/628,
  // edge-to-edge. Five thin planks need 4 joints and the iterative
  // solver cannot hold the chain rigid — it sags and collapses in ~3s.
  // Three thick planks need only 2 joints, so the beam stays flat and
  // the bridge holds; the ball can still knock it down.
  const planks = [];
  for (let k = 0; k < 3; k++) {
    planks.push(spawn.spawnPlank(280 + k * 174, pillarTop - 13.5, 1.5, { angle: 0 }));
  }
  for (let k = 0; k < planks.length - 1; k++) {
    spawn.linkPlanks(planks[k], planks[k + 1], 87, 13.5);
  }
  spawn.spawnBall(STAGE_W / 2, 60);
  return 'Bridge built — will it hold?';
}

export function buildDominoes(spawn) {
  // 40px spacing (was 46): the fallen domino (56 long) hits the next one
  // sooner and harder, so the chain propagates instead of stalling after
  // two. Ball velocity 14 (was 7/12) so it keeps pushing through.
  for (let k = 0; k < 12; k++) {
    const body = Matter.Bodies.rectangle(
      320 + k * 40, GROUND_TOP - 28, 14, 56,
      {
        chamfer: { radius: 2 },
        // Low friction so the chain tips freely instead of grinding to a
        // halt after three or four.
        friction: 0.1,
        render: {
          fillStyle: ['#FF6B6B', '#FFA94D', '#FFD43B', '#69DB7C'][k % 4],
          strokeStyle: 'rgba(0, 0, 0, 0.18)',
          lineWidth: 2,
        },
      },
    );
    // Dominoes need the engine to place them; the caller adds them via spawn.
    spawn.addBody(body);
    // The first domino gets a nudge so the chain starts on its own: the
    // rolling ball alone stalls in the gap after the first one or two,
    // and a domino chain should propagate by contact, not by the ball
    // shoving each one individually.
    if (k === 0) Matter.Body.setAngularVelocity(body, 1.0);
  }
  // Small fast ball (scale 0.6, radius ~16): a full-size ball wedges
  // between the fallen domino and the next standing one and stalls the
  // chain after two or three. The small ball rolls through the gaps.
  const ball = spawn.spawnBall(110, GROUND_TOP - 16, 0.6);
  Matter.Body.setVelocity(ball, { x: 16, y: -1 });
  return 'Dominoes set — watch them fall!';
}
