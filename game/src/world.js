// Topple Lab — physics world: engine, renderer, static bounds, backdrop.
// One job: own the Matter engine and everything drawn behind the bodies.
import { STAGE_W, STAGE_H, GROUND_H, GROUND_TOP } from './config.js';

const Matter = window.Matter;

export function createWorld(canvas) {
  const engine = Matter.Engine.create();
  engine.gravity.y = 1;

  const render = Matter.Render.create({
    canvas,
    engine,
    options: {
      width: STAGE_W,
      height: STAGE_H,
      wireframes: false,
      background: 'transparent',
      pixelRatio: 1,
    },
  });

  // Static bounds: ground plus side walls and a ceiling, all invisible —
  // the ground strip itself is painted by the backdrop below.
  const ground = Matter.Bodies.rectangle(
    STAGE_W / 2, STAGE_H - GROUND_H / 2, STAGE_W + 80, GROUND_H,
    { isStatic: true, render: { visible: false } },
  );
  const leftWall = Matter.Bodies.rectangle(
    -20, STAGE_H / 2, 40, STAGE_H * 2,
    { isStatic: true, render: { visible: false } },
  );
  const rightWall = Matter.Bodies.rectangle(
    STAGE_W + 20, STAGE_H / 2, 40, STAGE_H * 2,
    { isStatic: true, render: { visible: false } },
  );
  const ceiling = Matter.Bodies.rectangle(
    STAGE_W / 2, -20, STAGE_W + 80, 40,
    { isStatic: true, render: { visible: false } },
  );
  Matter.Composite.add(engine.world, [ground, leftWall, rightWall, ceiling]);

  // Backdrop, painted after the renderer's own clear and before the
  // bodies: sky-to-sand gradient, dotted grid, brown ground strip.
  Matter.Events.on(render, 'beforeRender', () => {
    const ctx = render.context;
    ctx.save();
    ctx.clearRect(0, 0, STAGE_W, STAGE_H);
    const sky = ctx.createLinearGradient(0, 0, 0, STAGE_H);
    sky.addColorStop(0, '#DCEEFF');
    sky.addColorStop(0.62, '#FFF3D6');
    sky.addColorStop(1, '#FFE9B8');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, STAGE_W, STAGE_H);
    ctx.fillStyle = 'rgba(120, 130, 160, 0.20)';
    for (let gx = 24; gx < STAGE_W; gx += 28) {
      for (let gy = 24; gy < GROUND_TOP; gy += 28) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#8D6E63';
    ctx.fillRect(0, GROUND_TOP, STAGE_W, GROUND_H);
    ctx.fillStyle = '#A1887F';
    ctx.fillRect(0, GROUND_TOP, STAGE_W, 5);
    ctx.restore();
  });

  Matter.Render.run(render);

  return { engine, render };
}

// Every body the player can see and touch: all non-static bodies.
export function dynamicBodies(world) {
  return Matter.Composite.allBodies(world).filter((body) => !body.isStatic);
}
