// Topple Lab — input: pointer tools, toolbar, presets, actions, keys.
// One job: turn clicks, drags, buttons and keys into game actions.
import {
  STAGE_W, STAGE_H, SIZES, TOOLS, HINTS,
  PAINT_THROTTLE_MS, RAIN_COUNT,
} from './config.js';
import { clearDynamic } from './presets.js';

const Matter = window.Matter;

export function createInput(deps) {
  const { canvas, engine, spawners, sound, state, toast } = deps;
  const world = engine.world;

  let painting = false;
  let erasing = false;
  let lastPaint = 0;
  let grabConstraint = null;

  function toWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (STAGE_W / rect.width),
      y: (clientY - rect.top) * (STAGE_H / rect.height),
    };
  }

  function scale() {
    return SIZES[state.size];
  }

  function spawnAt(tool, x, y) {
    if (tool === 'block') spawners.spawnBlock(x, y, scale());
    else if (tool === 'ball') spawners.spawnBall(x, y, scale());
    else if (tool === 'plank') spawners.spawnPlank(x, y, scale());
    else if (tool === 'triangle') spawners.spawnTriangle(x, y, scale());
    else if (tool === 'bomb') spawners.spawnBomb(x, y);
  }

  // Grab & drag: a stiff Matter constraint from the pointer to the body
  // under it, so the player can pick up and fling parts around.
  function startGrab(point) {
    const hit = Matter.Query.point(
      Matter.Composite.allBodies(world), point,
    ).find((body) => !body.isStatic && !body.isSensor);
    if (!hit) return;
    const local = Matter.Vector.rotate(
      { x: point.x - hit.position.x, y: point.y - hit.position.y },
      -hit.angle,
    );
    grabConstraint = Matter.Constraint.create({
      pointA: { x: point.x, y: point.y },
      bodyB: hit,
      pointB: local,
      stiffness: 0.15,
      damping: 0.05,
      length: 0,
      render: { visible: false },
    });
    Matter.Composite.add(world, grabConstraint);
  }

  function endGrab() {
    if (!grabConstraint) return;
    Matter.Composite.remove(world, grabConstraint);
    grabConstraint = null;
  }

  function setTool(id) {
    state.tool = id;
    endGrab();
    document.querySelectorAll('[data-tool]').forEach((button) => {
      button.classList.toggle('active', button.dataset.tool === id);
    });
    const hint = document.getElementById('hint');
    if (hint) hint.textContent = HINTS[id];
  }

  function setSize(size) {
    state.size = size;
    document.querySelectorAll('[data-size]').forEach((button) => {
      button.classList.toggle('active', button.dataset.size === size);
    });
  }

  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    sound.unlock();
    const point = toWorld(event.clientX, event.clientY);
    if (state.tool === 'grab') {
      startGrab(point);
      return;
    }
    if (state.tool === 'eraser') {
      erasing = true;
      spawners.eraseAt(point.x, point.y);
      return;
    }
    painting = true;
    lastPaint = performance.now();
    spawnAt(state.tool, point.x, point.y);
  });

  canvas.addEventListener('pointermove', (event) => {
    const point = toWorld(event.clientX, event.clientY);
    if (grabConstraint) {
      grabConstraint.pointA = point;
      return;
    }
    if (!painting && !erasing) return;
    if (erasing) {
      spawners.eraseAt(point.x, point.y);
      return;
    }
    const now = performance.now();
    if (now - lastPaint < PAINT_THROTTLE_MS) return;
    lastPaint = now;
    spawnAt(state.tool, point.x, point.y);
  });

  function endStroke() {
    painting = false;
    erasing = false;
    endGrab();
  }
  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointerleave', endStroke);
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  document.querySelectorAll('[data-tool]').forEach((button) => {
    button.addEventListener('click', () => setTool(button.dataset.tool));
  });
  document.querySelectorAll('[data-size]').forEach((button) => {
    button.addEventListener('click', () => setSize(button.dataset.size));
  });

  document.querySelectorAll('[data-preset]').forEach((button) => {
    button.addEventListener('click', () => {
      const name = button.dataset.preset;
      clearDynamic(world);
      const line = deps.presets[name](spawners);
      toast(line);
    });
  });

  document.getElementById('btn-rain').addEventListener('click', () => {
    for (let i = 0; i < RAIN_COUNT; i++) {
      spawners.spawnBall(60 + Math.random() * (STAGE_W - 120), -30 - i * 14);
    }
    toast('Ball rain — heads up!');
  });

  document.getElementById('btn-shake').addEventListener('click', () => {
    for (const body of Matter.Composite.allBodies(world)) {
      if (body.isStatic || body.isSensor) continue;
      Matter.Body.applyForce(body, body.position, {
        x: (Math.random() - 0.5) * 0.05 * body.mass,
        y: -Math.random() * 0.03 * body.mass,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.4);
    }
    toast('Shake it!');
  });

  document.getElementById('btn-clear').addEventListener('click', () => {
    clearDynamic(world);
    toast('Cleared. Build something new!');
  });

  const pauseButton = document.getElementById('btn-pause');
  pauseButton.addEventListener('click', () => {
    state.paused = !state.paused;
    pauseButton.textContent = state.paused ? '▶ Resume' : '⏸ Pause';
  });

  const soundButton = document.getElementById('btn-sound');
  soundButton.addEventListener('click', () => {
    const on = sound.toggle();
    soundButton.textContent = on ? '🔊 Sound' : '🔇 Muted';
  });

  const gravityInput = document.getElementById('gravity');
  const gravityLabel = document.getElementById('gravity-label');
  const gravityPill = document.getElementById('stat-gravity');
  gravityInput.addEventListener('input', () => {
    const value = Number(gravityInput.value);
    engine.gravity.y = value;
    const text = `${value.toFixed(1)}×`;
    gravityLabel.textContent = text;
    gravityPill.textContent = text;
  });

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      event.preventDefault();
      pauseButton.click();
      return;
    }
    if (event.key === 'c' || event.key === 'C') {
      document.getElementById('btn-clear').click();
      return;
    }
    const tool = TOOLS.find((entry) => entry.key === event.key);
    if (tool) setTool(tool.id);
  });

  setTool('block');
  setSize('M');

  return { setTool, setSize };
}
