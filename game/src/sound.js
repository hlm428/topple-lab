// Topple Lab — sound: tiny synthesized collision blips.
// One job: WebAudio, nothing else. The context is created on the first
// player gesture, blips are rate-limited, and the toggle silences all.
const Matter = window.Matter;

export function createSound() {
  let context = null;
  let enabled = true;
  let windowStart = 0;
  let windowCount = 0;

  function ensureContext() {
    if (!context) {
      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        context = new AudioContextClass();
      } catch {
        context = null;
      }
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }

  function blip(strength) {
    if (!enabled) return;
    const audio = ensureContext();
    if (!audio) return;
    const now = performance.now();
    if (now - windowStart > 120) {
      windowStart = now;
      windowCount = 0;
    }
    if (windowCount >= 6) return;
    windowCount++;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'triangle';
    osc.frequency.value = 180 + Math.min(1, strength) * 320;
    gain.gain.setValueAtTime(0.12, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.09);
    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + 0.1);
  }

  function attachCollisions(engine) {
    Matter.Events.on(engine, 'collisionStart', (event) => {
      for (const pair of event.pairs) {
        const a = pair.bodyA;
        const b = pair.bodyB;
        const relative = Math.hypot(
          a.velocity.x - b.velocity.x, a.velocity.y - b.velocity.y,
        );
        if (relative > 3) blip(relative / 12);
      }
    });
  }

  function toggle() {
    enabled = !enabled;
    return enabled;
  }

  // Call from a pointer gesture so the browser allows audio afterwards.
  function unlock() {
    ensureContext();
  }

  return {
    blip, attachCollisions, toggle, unlock,
    get enabled() { return enabled; },
  };
}
