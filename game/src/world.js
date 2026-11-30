// Lanternwood 世界生成与昼夜：固定种子生成树木、岩石、浆果丛、蘑菇、
// 亚麻草；提供昼夜阶段、环境光照与地面预渲染。

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateWorld() {
  const rnd = mulberry32(LW_CONFIG.WORLD_SEED);
  const nodes = [];
  const cx = LW_CONFIG.WORLD_W / 2;
  const cy = LW_CONFIG.WORLD_H / 2;
  const defs = [
    { type: 'tree', count: 78, r: 20 },
    { type: 'rock', count: 32, r: 22 },
    { type: 'bush', count: 26, r: 16 },
    { type: 'mushroom', count: 22, r: 12 },
    { type: 'fiber', count: 34, r: 12 },
  ];
  for (const def of defs) {
    let placed = 0;
    let tries = 0;
    while (placed < def.count && tries < def.count * 30) {
      tries++;
      const x = 60 + rnd() * (LW_CONFIG.WORLD_W - 120);
      const y = 60 + rnd() * (LW_CONFIG.WORLD_H - 120);
      // 出生点周围留一片空地。
      if (dist(x, y, cx, cy) < 150) continue;
      let ok = true;
      for (const n of nodes) {
        if (dist(x, y, n.x, n.y) < def.r + n.r + 14) { ok = false; break; }
      }
      if (!ok) continue;
      const d = LW_CONFIG.NODE_DEFS[def.type];
      nodes.push({
        type: def.type, x: x, y: y, r: def.r,
        hp: d.hits, maxHp: d.hits,
        wobble: 0, seed: rnd() * Math.PI * 2,
      });
      placed++;
    }
  }
  G.nodes = nodes;
  prerenderGround(rnd);
}

// 昼夜阶段：'day' 白天 | 'dusk' 黄昏 | 'night' 夜晚。
function dayPhase() {
  const t = G.dayTime;
  if (t < LW_CONFIG.DUSK_START) return 'day';
  if (t < LW_CONFIG.NIGHT_START) return 'dusk';
  return 'night';
}

// 环境光 0（漆黑）到 1（正午）：白天 1，黄昏渐暗，夜晚 0.12。
function ambientLight() {
  const t = G.dayTime;
  if (t < LW_CONFIG.DUSK_START) return 1;
  if (t < LW_CONFIG.NIGHT_START) {
    const k = (t - LW_CONFIG.DUSK_START) / (LW_CONFIG.NIGHT_START - LW_CONFIG.DUSK_START);
    return 1 - 0.88 * k;
  }
  return 0.12;
}

// 夜晚狼群数量随天数递增：第一夜 2 只，之后每天 +1，上限 7 只。
function wolvesTonight() {
  return Math.min(2 + (G.day - 1), 7);
}

function nearestNode(x, y, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const n of G.nodes) {
    const d = dist(x, y, n.x, n.y);
    if (d < bestD) { bestD = d; best = n; }
  }
  return best;
}

function nearestWolf(x, y, maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const w of G.wolves) {
    const d = dist(x, y, w.x, w.y);
    if (d < bestD) { bestD = d; best = w; }
  }
  return best;
}

// 地面预渲染到一张离屏画布：草地底色、草叶斑点、土路、碎石。
function prerenderGround(rnd) {
  const c = document.createElement('canvas');
  c.width = LW_CONFIG.WORLD_W;
  c.height = LW_CONFIG.WORLD_H;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#4a7a3d';
  ctx.fillRect(0, 0, c.width, c.height);
  // 大片色块，做出林地起伏。
  for (let i = 0; i < 260; i++) {
    const x = rnd() * c.width;
    const y = rnd() * c.height;
    const r = 40 + rnd() * 130;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(58,102,46,0.35)' : 'rgba(92,140,62,0.30)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // 草叶小点。
  for (let i = 0; i < 5200; i++) {
    const x = rnd() * c.width;
    const y = rnd() * c.height;
    ctx.fillStyle = rnd() < 0.5 ? 'rgba(30,70,28,0.5)' : 'rgba(140,190,90,0.45)';
    ctx.fillRect(x, y, 2, 4 + rnd() * 4);
  }
  // 中央营地土路：出生点一圈泥土。
  ctx.fillStyle = 'rgba(122,96,58,0.55)';
  ctx.beginPath();
  ctx.arc(LW_CONFIG.WORLD_W / 2, LW_CONFIG.WORLD_H / 2, 120, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2;
    const r = rnd() * 115;
    ctx.fillStyle = 'rgba(90,70,42,0.5)';
    ctx.beginPath();
    ctx.arc(LW_CONFIG.WORLD_W / 2 + Math.cos(a) * r, LW_CONFIG.WORLD_H / 2 + Math.sin(a) * r, 3 + rnd() * 6, 0, Math.PI * 2);
    ctx.fill();
  }
  G.groundCanvas = c;
}
