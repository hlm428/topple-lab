// Topple Lab — spawners: make parts, blow up bombs, erase bodies.
// One job: everything that adds or removes a body, plus the spark
// particles and white flash a bomb leaves behind.
import {
  STAGE_W, STAGE_H, GROUND_TOP, BLOCK, BALL_R, PLANK_W, PLANK_H, TRI_R, BOMB_R,
  WOOD, WOOD_DARK, BOMB_FILL, BOMB_RING,
  BOMB_FUSE_MS, BOMB_RADIUS, BOMB_SPARKS, SPARK_LIFE_MS, SPARK_R,
  pickColor,
} from './config.js';

const Matter = window.Matter;

export function createSpawners(engine) {
  const world = engine.world;
  const sparks = []; // { body, born } — sensor dots that fade out
  let flash = 0; // 0..1, white overlay strength, decays every frame

  function clampX(x) {
    return Math.max(24, Math.min(STAGE_W - 24, x));
  }

  function clampY(y) {
    // Parts may start above the stage (ball rain) but never under the ground.
    return Math.min(y, GROUND_TOP - 24);
  }

  // options.angle pins a part upright (presets need stable stacks);
  // a freehand click gets a slight random tilt instead.
  function spawnBlock(x, y, scale = 1, options = {}) {
    const side = BLOCK * scale;
    const body = Matter.Bodies.rectangle(clampX(x), clampY(y), side, side, {
      chamfer: { radius: Math.max(4, 8 * scale) },
      angle: options.angle ?? (Math.random() - 0.5) * 0.12,
      render: {
        fillStyle: pickColor(),
        strokeStyle: 'rgba(0, 0, 0, 0.18)',
        lineWidth: 2,
      },
    });
    Matter.Composite.add(world, body);
    return body;
  }

  function spawnBall(x, y, scale = 1) {
    const body = Matter.Bodies.circle(clampX(x), clampY(y), BALL_R * scale, {
      restitution: 0.62,
      friction: 0.05,
      frictionStatic: 0.1,
      render: {
        fillStyle: pickColor(),
        strokeStyle: 'rgba(0, 0, 0, 0.18)',
        lineWidth: 2,
      },
    });
    Matter.Composite.add(world, body);
    return body;
  }

  function spawnPlank(x, y, scale = 1, options = {}) {
    const body = Matter.Bodies.rectangle(
      clampX(x), clampY(y), PLANK_W * scale, PLANK_H * scale,
      {
        chamfer: { radius: 4 },
        angle: options.angle ?? (Math.random() - 0.5) * 0.06,
        render: { fillStyle: WOOD, strokeStyle: WOOD_DARK, lineWidth: 2 },
      },
    );
    Matter.Composite.add(world, body);
    return body;
  }

  function spawnTriangle(x, y, scale = 1) {
    const body = Matter.Bodies.polygon(clampX(x), clampY(y), 3, TRI_R * scale, {
      angle: (Math.random() - 0.5) * 0.3,
      render: {
        fillStyle: pickColor(),
        strokeStyle: 'rgba(0, 0, 0, 0.18)',
        lineWidth: 2,
      },
    });
    Matter.Composite.add(world, body);
    return body;
  }

  function spawnBomb(x, y) {
    const body = Matter.Bodies.circle(clampX(x), clampY(y), BOMB_R, {
      restitution: 0.2,
      render: { fillStyle: BOMB_FILL, strokeStyle: BOMB_RING, lineWidth: 3 },
    });
    Matter.Composite.add(world, body);
    setTimeout(() => {
      // Only blow up if the player has not erased or cleared it meanwhile.
      if (Matter.Composite.allBodies(world).includes(body)) explode(body);
    }, BOMB_FUSE_MS);
    return body;
  }

  function explode(bomb) {
    const { x, y } = bomb.position;
    Matter.Composite.remove(world, bomb);
    for (const body of Matter.Composite.allBodies(world)) {
      if (body.isStatic || body.isSensor) continue;
      const dx = body.position.x - x;
      const dy = body.position.y - y;
      const distance = Math.hypot(dx, dy);
      if (distance > BOMB_RADIUS || distance < 1) continue;
      const power = (1 - distance / BOMB_RADIUS) * 0.055 * body.mass;
      Matter.Body.applyForce(body, body.position, {
        x: (dx / distance) * power,
        y: (dy / distance) * power - 0.02 * body.mass,
      });
      Matter.Body.setAngularVelocity(
        body, body.angularVelocity + (Math.random() - 0.5) * 0.35,
      );
    }
    flash = 1;
    for (let i = 0; i < BOMB_SPARKS; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 6;
      const spark = Matter.Bodies.circle(x, y, SPARK_R * (0.6 + Math.random() * 0.8), {
        isSensor: true,
        collisionFilter: { group: -1, category: 0, mask: 0 },
        render: { fillStyle: 'rgba(255, 190, 60, 1)' },
      });
      Matter.Body.setVelocity(spark, {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed - 2,
      });
      Matter.Composite.add(world, spark);
      sparks.push({ body: spark, born: performance.now() });
    }
  }

  // Fade sparks out and drop them once their life is spent.
  function tickSparks(now) {
    for (let i = sparks.length - 1; i >= 0; i--) {
      const spark = sparks[i];
      const age = now - spark.born;
      if (age >= SPARK_LIFE_MS) {
        Matter.Composite.remove(world, spark.body);
        sparks.splice(i, 1);
      } else {
        const alpha = 1 - age / SPARK_LIFE_MS;
        spark.body.render.fillStyle = `rgba(255, 190, 60, ${alpha.toFixed(3)})`;
      }
    }
  }

  // White flash overlay, drawn on top of the scene after the bodies.
  function drawEffects(ctx) {
    if (flash <= 0) return;
    ctx.save();
    ctx.fillStyle = `rgba(255, 255, 255, ${(flash * 0.55).toFixed(3)})`;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.restore();
    flash = Math.max(0, flash - 0.05);
  }

  function eraseAt(x, y) {
    const hit = Matter.Query.point(
      Matter.Composite.allBodies(world), { x, y },
    ).filter((body) => !body.isStatic);
    for (const body of hit) {
      Matter.Composite.remove(world, body);
      const sparkIndex = sparks.findIndex((s) => s.body === body);
      if (sparkIndex !== -1) sparks.splice(sparkIndex, 1);
    }
    return hit.length;
  }

  // Add a body the caller built itself (dominoes are built in presets).
  function addBody(body) {
    Matter.Composite.add(world, body);
    return body;
  }

  // Link two bodies with a stiff distance constraint (a bridge deck's
  // planks are separate parts, so they need joints to span a gap as a beam).
  function linkBodies(bodyA, bodyB, length) {
    const c = Matter.Constraint.create({
      bodyA,
      bodyB,
      pointA: { x: 0, y: 0 },
      pointB: { x: 0, y: 0 },
      length,
      stiffness: 1,
      damping: 0.1,
      render: { visible: false },
    });
    Matter.Composite.add(world, c);
    return c;
  }

  // Rigidly joint two edge-to-edge planks: one constraint at the shared
  // edge's top and one at its bottom, so the joint cannot rotate and the
  // deck acts as a single beam. (A single centre link lets the planks
  // pivot and the deck collapses.) halfW/halfH are the plank's half
  // dimensions (58/9 at scale 1).
  function linkPlanks(bodyA, bodyB, halfW = 58, halfH = 9) {
    for (const y of [-halfH, halfH]) {
      const c = Matter.Constraint.create({
        bodyA,
        bodyB,
        pointA: { x: halfW, y },
        pointB: { x: -halfW, y },
        length: 0,
        stiffness: 1,
        damping: 0.1,
        render: { visible: false },
      });
      Matter.Composite.add(world, c);
    }
  }

  return {
    spawnBlock, spawnBall, spawnPlank, spawnTriangle, spawnBomb,
    eraseAt, tickSparks, drawEffects, addBody, linkBodies, linkPlanks,
  };
}
