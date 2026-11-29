// Topple Lab — stats: FPS and object-count pills.
// One job: measure the frame rate and count the dynamic bodies, and
// refresh the header pills about once a second.
import { dynamicBodies } from './world.js';

export function createStats(engine, elements) {
  let frames = 0;
  let last = performance.now();
  let fps = 0;

  function tick() {
    frames++;
    const now = performance.now();
    if (now - last >= 1000) {
      fps = Math.round((frames * 1000) / (now - last));
      frames = 0;
      last = now;
      elements.fps.textContent = String(fps);
      elements.objects.textContent = String(dynamicBodies(engine.world).length);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  return {
    get fps() { return fps; },
    count() { return dynamicBodies(engine.world).length; },
  };
}
