// Topple Lab — screenshot staging: ?shot=cover|collapse|bridge|dominoes.
// One job: build a deterministic scene from the real rules, so each
// screenshot is a genuine render of the game being played.
import { clearDynamic } from './presets.js';

export function stageShot(name, api) {
  const { engine, spawners, presets } = api;
  clearDynamic(engine.world);
  if (name === 'cover') {
    presets.pyramid(spawners);
    // Two balls resting on the pyramid's tip: dense, tidy, readable small.
    spawners.spawnBall(430, 150);
    spawners.spawnBall(492, 150);
  } else if (name === 'collapse') {
    presets.tower(spawners);
    // Bomb planted on the ground beside the tower's base, inside its blast.
    spawners.spawnBomb(622, 478);
  } else if (name === 'bridge') {
    presets.bridge(spawners);
  } else if (name === 'dominoes') {
    presets.dominoes(spawners);
  }
  return name;
}
