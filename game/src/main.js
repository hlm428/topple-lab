// Topple Lab — main: wire the modules together and start the game.
// One job: build the world, hook up sound/input/stats, run the loop,
// stage the starter scene (or a ?shot= scene), and expose the test hook.
import { createWorld, dynamicBodies } from './world.js';
import { createSpawners } from './spawners.js';
import {
  buildTower, buildPyramid, buildBridge, buildDominoes, clearDynamic,
} from './presets.js';
import { createSound } from './sound.js';
import { createInput } from './input.js';
import { createStats } from './stats.js';
import { stageShot } from './shots.js';

const Matter = window.Matter;

const canvas = document.getElementById('game-canvas');
const { engine, render } = createWorld(canvas);
const spawners = createSpawners(engine);
const sound = createSound();
sound.attachCollisions(engine);

// Bomb flash and sparks are drawn over the scene after the bodies.
Matter.Events.on(render, 'afterRender', () => {
  spawners.drawEffects(render.context);
});

const state = { tool: 'block', size: 'M', paused: false };

const toastElement = document.getElementById('toast');
let toastTimer = 0;
function toast(line) {
  toastElement.textContent = line;
  toastElement.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastElement.classList.remove('show');
  }, 2600);
}

const presets = {
  tower: (spawn) => buildTower(spawn),
  pyramid: (spawn) => buildPyramid(spawn),
  bridge: (spawn) => buildBridge(spawn),
  dominoes: (spawn) => buildDominoes(spawn),
};

const input = createInput({
  canvas, engine, spawners, sound, state, toast, presets,
});

const stats = createStats(engine, {
  fps: document.getElementById('stat-fps'),
  objects: document.getElementById('stat-objects'),
});

// Fixed-step physics loop; the renderer draws on its own frame clock.
function loop() {
  if (!state.paused) {
    Matter.Engine.update(engine, 1000 / 60);
    spawners.tickSparks(performance.now());
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Starter scene: a pyramid, with the Block tool selected.
buildPyramid(spawners);
input.setTool('block');

// Screenshot staging (?shot=cover|collapse|bridge|dominoes) rebuilds the
// scene from the same presets and spawners the player uses.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) stageShot(shot, { engine, spawners, presets });

// Test hook for automated play-testing (harmless in production).
window.__topple = {
  engine,
  world: engine.world,
  spawners,
  presets,
  stats,
  state,
  clear: () => clearDynamic(engine.world),
  count: () => dynamicBodies(engine.world).length,
  setGravity: (value) => {
    engine.gravity.y = value;
    const label = `${Number(value).toFixed(1)}×`;
    document.getElementById('gravity-label').textContent = label;
    document.getElementById('stat-gravity').textContent = label;
    document.getElementById('gravity').value = String(value);
  },
  setPaused: (paused) => {
    state.paused = paused;
    document.getElementById('btn-pause').textContent = paused ? '▶ Resume' : '⏸ Pause';
  },
  isPaused: () => state.paused,
  setTool: (tool) => input.setTool(tool),
};
