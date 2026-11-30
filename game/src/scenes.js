// Lanternwood 调试场景接口：window.LANTERNWOOD.setScene(name)。
// 只改游戏状态、方便截图；不作弊、不影响正常玩法流程。
// 场景：'title' 标题画面；'day' 白天林间；'night' 夜晚营火与狼群；'build' 建造菜单。

function applySceneDay() {
  resetGame();
  G.mode = 'playing';
  G.dayTime = 30; // 正午左右
  const p = G.player;
  p.inv = { wood: 12, stone: 8, berry: 6, mushroom: 3, fiber: 5 };
  G.structures.push({ type: 'campfire', x: p.x + 90, y: p.y + 50, radius: 26, seed: 1.2 });
  G.structures.push({ type: 'fence', x: p.x + 150, y: p.y - 30, radius: 20, seed: 0.4 });
  G.structures.push({ type: 'fence', x: p.x + 150, y: p.y + 30, radius: 20, seed: 2.1 });
  G.structures.push({ type: 'shelter', x: p.x - 130, y: p.y + 70, radius: 34, seed: 0.9 });
  G.stats.gathered = 31;
  G.stats.built = 4;
  // 一只狼在远处林间。
  G.wolves.push({
    x: p.x + 320, y: p.y - 160, hp: 36, maxHp: 36,
    speed: 72, biteCooldown: 0, dirX: -1, dirY: 0, walkCycle: 1, growlCooldown: 5,
  });
  centerCamera();
}

function applySceneNight() {
  resetGame();
  G.mode = 'playing';
  G.day = 2;
  G.dayTime = 120; // 深夜
  const p = G.player;
  p.hp = 70;
  p.hunger = 30;
  p.warmth = 55;
  p.inv = { wood: 6, stone: 4, berry: 2, mushroom: 1, fiber: 3 };
  G.structures.push({ type: 'campfire', x: p.x + 70, y: p.y + 40, radius: 26, seed: 1.2 });
  G.structures.push({ type: 'torch', x: p.x - 80, y: p.y - 50, radius: 12, seed: 0.7 });
  G.stats.gathered = 48;
  G.stats.built = 3;
  G.stats.slain = 2;
  // 两只狼逼近。
  G.wolves.push(
    { x: p.x + 190, y: p.y - 90, hp: 30, maxHp: 36, speed: 78, biteCooldown: 0, dirX: -1, dirY: 0.3, walkCycle: 2, growlCooldown: 3 },
    { x: p.x + 240, y: p.y + 120, hp: 36, maxHp: 36, speed: 78, biteCooldown: 0, dirX: -1, dirY: -0.2, walkCycle: 4, growlCooldown: 4 },
  );
  centerCamera();
}

function applySceneBuild() {
  applySceneDay();
  G.build.open = true;
  G.build.recipe = 1; // 木栅栏
  G.build.ghostX = G.player.x + 180;
  G.build.ghostY = G.player.y + 120;
  updateGhostValidity();
}

function setScene(name) {
  if (name === 'title') {
    G.mode = 'title';
    G.elapsed = 0;
    return;
  }
  if (name === 'day') { applySceneDay(); return; }
  if (name === 'night') { applySceneNight(); return; }
  if (name === 'build') { applySceneBuild(); return; }
}

window.LANTERNWOOD = {
  setScene: setScene,
  state: function () { return G; },
};
