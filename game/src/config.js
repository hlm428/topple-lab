// Topple Lab — shared constants.
// One job: every number the other modules agree on lives here, so a tweak
// in one place retunes the whole sandbox.
export const STAGE_W = 920;
export const STAGE_H = 540;
export const GROUND_H = 36;
export const GROUND_TOP = STAGE_H - GROUND_H;

export const PALETTE = [
  '#FF6B6B', '#FFA94D', '#FFD43B', '#69DB7C',
  '#38D9A9', '#4DABF7', '#9775FA', '#F783AC',
];
export const WOOD = '#C98A4B';
export const WOOD_DARK = '#A96F35';
export const BOMB_FILL = '#2B2B33';
export const BOMB_RING = '#EF4444';

export const SIZES = { S: 0.7, M: 1, L: 1.4 };

export const BLOCK = 62;
export const BALL_R = 26;
export const PLANK_W = 116;
export const PLANK_H = 18;
export const TRI_R = 42;
export const BOMB_R = 24;

export const BOMB_FUSE_MS = 700;
export const BOMB_RADIUS = 280;
export const BOMB_SPARKS = 14;
export const SPARK_LIFE_MS = 650;
export const SPARK_R = 5;

export const PAINT_THROTTLE_MS = 90;
export const RAIN_COUNT = 16;

export const TOOLS = [
  { id: 'block', key: '1', icon: '🧱', name: 'Block' },
  { id: 'ball', key: '2', icon: '⚽', name: 'Ball' },
  { id: 'plank', key: '3', icon: '🪵', name: 'Plank' },
  { id: 'triangle', key: '4', icon: '🔺', name: 'Triangle' },
  { id: 'bomb', key: '5', icon: '💣', name: 'Bomb' },
  { id: 'grab', key: '6', icon: '🧲', name: 'Grab' },
  { id: 'eraser', key: '7', icon: '🧽', name: 'Eraser' },
];

export const HINTS = {
  block: 'Click or drag to stack blocks. They tumble, roll and topple.',
  ball: 'Click to drop a bouncy ball. Great for knocking things over.',
  plank: 'Click to place a wooden plank. Bridge gaps with them.',
  triangle: 'Click to drop a triangle. It wedges under things nicely.',
  bomb: 'Click to plant a bomb — it blows up after a short fuse.',
  grab: 'Drag any part to pick it up and fling it around.',
  eraser: 'Drag over parts to remove them from the scene.',
};

export function pickColor() {
  return PALETTE[Math.floor(Math.random() * PALETTE.length)];
}
