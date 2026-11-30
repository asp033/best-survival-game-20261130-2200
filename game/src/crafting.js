// Lanternwood 建造与合成：营火、木栅栏、庇护所、火把。
// B 打开菜单，1-4 选配方，鼠标移动虚影，左键放置（扣资源）。

function toggleBuildMenu() {
  G.build.open = !G.build.open;
  if (G.build.open) {
    G.build.ghostX = G.player.x + 60;
    G.build.ghostY = G.player.y + 40;
    updateGhostValidity();
    sfx('click');
  } else {
    sfx('click');
  }
}

function selectRecipe(i) {
  if (i < 0 || i >= LW_RECIPES.length) return;
  G.build.recipe = i;
  updateGhostValidity();
  sfx('click');
}

function currentRecipe() {
  return LW_RECIPES[G.build.recipe];
}

function canAfford(recipe) {
  const p = G.player;
  for (const item in recipe.cost) {
    if ((p.inv[item] || 0) < recipe.cost[item]) return false;
  }
  return true;
}

function costText(recipe) {
  return Object.keys(recipe.cost).map((k) => recipe.cost[k] + LW_ITEMS[k].name).join(' + ');
}

function updateGhostValidity() {
  const p = G.player;
  const r = currentRecipe();
  const d = dist(G.build.ghostX, G.build.ghostY, p.x, p.y);
  let ok = d <= LW_CONFIG.BUILD_RANGE && canAfford(r);
  if (ok) {
    for (const s of G.structures) {
      if (dist(G.build.ghostX, G.build.ghostY, s.x, s.y) < s.radius + r.radius + 6) { ok = false; break; }
    }
  }
  if (ok) {
    for (const n of G.nodes) {
      if (dist(G.build.ghostX, G.build.ghostY, n.x, n.y) < n.r * 0.6 + r.radius) { ok = false; break; }
    }
  }
  G.build.valid = ok;
}

function tryPlaceStructure(wx, wy) {
  const p = G.player;
  const r = currentRecipe();
  G.build.ghostX = wx;
  G.build.ghostY = wy;
  updateGhostValidity();
  if (!G.build.valid) {
    if (!canAfford(r)) {
      sfx('denied');
      addFloater(p.x, p.y - 30, '资源不足：需要 ' + costText(r), '#ff9a7a');
    } else {
      sfx('denied');
      addFloater(wx, wy - 20, '这里放不下', '#cccccc');
    }
    return;
  }
  for (const item in r.cost) p.inv[item] -= r.cost[item];
  G.structures.push({ type: r.id, x: wx, y: wy, radius: r.radius, seed: Math.random() * Math.PI * 2 });
  G.stats.built += 1;
  sfx('build');
  addFloater(wx, wy - r.radius - 10, r.name + '已建造', '#8dff9a');
  // 建好一个后保持菜单打开，方便连续建造。
  updateGhostValidity();
}
