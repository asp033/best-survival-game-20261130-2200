// Lanternwood 全局状态：游戏模式、玩家、世界、统计、镜头、飘字。
// 所有模块共享同一个 G 对象；resetGame() 开一局新游戏。

const G = {
  mode: 'title', // title | playing | paused | gameover
  elapsed: 0,    // 本局总秒数
  day: 1,
  dayTime: 0,    // 当天已过秒数（0 到 DAY_LENGTH）
  player: null,
  wolves: [],
  structures: [],
  nodes: [],
  floaters: [],
  particles: [],
  stats: { gathered: 0, built: 0, slain: 0, treesFelled: 0 },
  build: { open: false, recipe: 0, ghostX: 0, ghostY: 0, valid: false },
  camera: { x: 0, y: 0 },
  shake: 0,
  shakeX: 0,
  shakeY: 0,
  nightAnnounced: false,
  duskAnnounced: false,
  gameOverReason: '',
  groundCanvas: null,
};

function newPlayer(x, y) {
  return {
    x: x, y: y,
    dirX: 0, dirY: 1,
    hp: LW_CONFIG.PLAYER_MAX_HP,
    hunger: LW_CONFIG.PLAYER_MAX_HUNGER,
    warmth: LW_CONFIG.PLAYER_MAX_WARMTH,
    inv: { wood: 0, stone: 0, berry: 0, mushroom: 0, fiber: 0 },
    selected: 0, // LW_HOTBAR 下标
    dashTime: 0,
    dashCooldown: 0,
    attackCooldown: 0,
    swing: 0, // 挥砍动画计时
    hurtFlash: 0,
    walkCycle: 0,
    moving: false,
  };
}

function resetGame() {
  G.elapsed = 0;
  G.day = 1;
  G.dayTime = 0;
  G.wolves = [];
  G.structures = [];
  G.floaters = [];
  G.particles = [];
  G.stats = { gathered: 0, built: 0, slain: 0, treesFelled: 0 };
  G.build = { open: false, recipe: 0, ghostX: 0, ghostY: 0, valid: false };
  G.shake = 0;
  G.nightAnnounced = false;
  G.duskAnnounced = false;
  G.gameOverReason = '';
  G.player = newPlayer(LW_CONFIG.WORLD_W / 2, LW_CONFIG.WORLD_H / 2);
  generateWorld();
  centerCamera();
}

function addFloater(x, y, text, color) {
  G.floaters.push({ x: x, y: y, text: text, color: color || '#ffffff', life: 1.1, maxLife: 1.1 });
}

function addShake(amount) {
  G.shake = Math.min(10, G.shake + amount);
}

function clamp(v, lo, hi) {
  return v < lo ? lo : (v > hi ? hi : v);
}

function dist(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return Math.sqrt(dx * dx + dy * dy);
}

function centerCamera() {
  const p = G.player;
  G.camera.x = clamp(p.x - LW_CONFIG.VIEW_W / 2, 0, LW_CONFIG.WORLD_W - LW_CONFIG.VIEW_W);
  G.camera.y = clamp(p.y - LW_CONFIG.VIEW_H / 2, 0, LW_CONFIG.WORLD_H - LW_CONFIG.VIEW_H);
}
