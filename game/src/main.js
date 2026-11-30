// Lanternwood 主循环：画面尺寸、帧更新、昼夜推进、狼群夜袭触发、
// 标题/暂停/结束画面的按键与点击。游戏入口从这里启动。

let canvas = null;
let lastTime = 0;
let titleTime = 0;

function startGame() {
  canvas = document.getElementById('game');
  setupRender(canvas);
  setupInput(canvas);
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  resetGame();
  G.mode = 'title';
  lastTime = performance.now();
  requestAnimationFrame(frame);
}

// 画布内部固定 1280x720，CSS 等比缩放铺满窗口。
function fitCanvas() {
  const scale = Math.min(window.innerWidth / LW_CONFIG.VIEW_W, window.innerHeight / LW_CONFIG.VIEW_H);
  canvas.style.width = Math.floor(LW_CONFIG.VIEW_W * scale) + 'px';
  canvas.style.height = Math.floor(LW_CONFIG.VIEW_H * scale) + 'px';
}

function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastTime) / 1000;
  lastTime = now;
  if (dt > 0.05) dt = 0.05; // 切后台回来不跳变
  if (dt <= 0) return;
  update(dt);
  render();
}

function update(dt) {
  // 标题画面也走时间，供标题呼吸灯动画用。
  if (G.mode === 'title') {
    titleTime += dt;
    G.elapsed = titleTime;
    const click = consumeClick();
    if (click) {
      initAudio();
      resetGame();
      G.mode = 'playing';
      sfx('day');
    }
    return;
  }

  if (G.mode === 'gameover') {
    G.elapsed += dt;
    const click = consumeClick();
    if (click || keyEdge('r')) {
      resetGame();
      G.mode = 'playing';
      sfx('day');
    }
    return;
  }

  // P 暂停 / 继续。
  if (keyEdge('p')) {
    if (G.mode === 'playing') { G.mode = 'paused'; sfx('click'); }
    else if (G.mode === 'paused') { G.mode = 'playing'; sfx('click'); }
    consumeClick();
    return;
  }
  if (G.mode === 'paused') {
    consumeClick();
    return;
  }

  // 正常游玩。
  G.elapsed += dt;
  const prevPhase = dayPhase();
  G.dayTime += dt;
  if (G.dayTime >= LW_CONFIG.DAY_LENGTH) {
    G.dayTime -= LW_CONFIG.DAY_LENGTH;
    G.day += 1;
    G.nightAnnounced = false;
    G.duskAnnounced = false;
    sfx('day');
    addFloater(G.player.x, G.player.y - 44, '第 ' + G.day + ' 天', '#ffe9a8');
  }
  const phase = dayPhase();
  if (phase === 'dusk' && prevPhase === 'day' && !G.duskAnnounced) {
    G.duskAnnounced = true;
    addFloater(G.player.x, G.player.y - 44, '黄昏了，狼群将至', '#ffb27a');
    sfx('night');
  }
  if (phase === 'night' && prevPhase !== 'night' && !G.nightAnnounced) {
    G.nightAnnounced = true;
    spawnWolvesForNight();
  }

  // 建造菜单打开时，1-4 选配方，虚影跟随鼠标（鼠标未动过时留在预设位置）。
  if (G.build.open) {
    for (let i = 0; i < LW_RECIPES.length; i++) {
      if (keyEdge(String(i + 1))) selectRecipe(i);
    }
    if (mouse.moved) {
      G.build.ghostX = mouse.wx;
      G.build.ghostY = mouse.wy;
    }
    updateGhostValidity();
    if (keyEdge('escape')) toggleBuildMenu();
  }

  updatePlayer(dt);
  updateWolves(dt);
  updateEffects(dt);
  centerCamera();

  // 鼠标点击：采集 / 攻击 / 放置。
  const click = consumeClick();
  if (click) handlePlayerClick(click.x, click.y);
  if (consumeRightClick() && G.build.open) toggleBuildMenu();
}

document.addEventListener('DOMContentLoaded', startGame);
