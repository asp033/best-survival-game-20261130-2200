// Lanternwood HUD 与画面：生命/饥饿/暖意条、昼夜表盘、物品栏、
// 建造菜单、标题画面、暂停与游戏结束画面。

function drawBar(x, y, w, h, frac, color, label, valueText) {
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  roundRect(x - 2, y - 2, w + 4, h + 4, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(x, y, Math.max(0, w * clamp(frac, 0, 1)), h, 4);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label + ' ' + valueText, x + 6, y + h - 4);
}

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawHUD() {
  const p = G.player;
  if (!p) return;
  // 左上三条状态。
  drawBar(16, 16, 210, 18, p.hp / 100, '#e0483e', '生命', Math.ceil(p.hp) + '');
  drawBar(16, 42, 210, 18, p.hunger / 100, '#e08a3c', '饥饿', Math.ceil(p.hunger) + '');
  drawBar(16, 68, 210, 18, p.warmth / 100, '#4a90d9', '暖意', Math.ceil(p.warmth) + '');
  if (p.hunger <= 0) {
    ctx.fillStyle = '#ff6b5e';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('饥饿！生命在流失', 16, 104);
  }
  if (p.warmth <= 0 && dayPhase() === 'night') {
    ctx.fillStyle = '#9fc4ff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('冻伤！靠近营火取暖', 16, 122);
  }

  // 顶部中央昼夜表盘。
  const cx = LW_CONFIG.VIEW_W / 2;
  const cy = 34;
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const phase = dayPhase();
  const frac = G.dayTime / LW_CONFIG.DAY_LENGTH;
  const ang = -Math.PI / 2 + frac * Math.PI * 2;
  const sx = cx + Math.cos(ang) * 22;
  const sy = cy + Math.sin(ang) * 22;
  ctx.fillStyle = phase === 'night' ? '#e8e4c8' : '#ffd76a';
  ctx.beginPath();
  ctx.arc(sx, sy, 8, 0, Math.PI * 2);
  ctx.fill();
  if (phase === 'night') {
    ctx.fillStyle = 'rgba(6,10,26,0.85)';
    ctx.beginPath();
    ctx.arc(sx + 3, sy - 2, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  const phaseName = phase === 'day' ? '白天' : (phase === 'dusk' ? '黄昏' : '夜晚');
  ctx.fillText('第 ' + G.day + ' 天 · ' + phaseName, cx, cy + 52);

  // 右上统计。
  ctx.textAlign = 'right';
  ctx.font = '13px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.fillText('采集 ' + G.stats.gathered + '   建造 ' + G.stats.built + '   击杀 ' + G.stats.slain, LW_CONFIG.VIEW_W - 16, 24);
  ctx.fillText('狼群今夜 ' + wolvesTonight() + ' 只', LW_CONFIG.VIEW_W - 16, 44);

  // 底部物品栏（5 格）。
  const slotW = 64;
  const slotH = 56;
  const totalW = slotW * 5 + 8 * 4;
  const startX = (LW_CONFIG.VIEW_W - totalW) / 2;
  const startY = LW_CONFIG.VIEW_H - slotH - 12;
  for (let i = 0; i < LW_HOTBAR.length; i++) {
    const key = LW_HOTBAR[i];
    const x = startX + i * (slotW + 8);
    const selected = p.selected === i;
    ctx.fillStyle = selected ? 'rgba(255,215,106,0.9)' : 'rgba(0,0,0,0.55)';
    roundRect(x - 2, startY - 2, slotW + 4, slotH + 4, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(20,26,20,0.85)';
    roundRect(x, startY, slotW, slotH, 6);
    ctx.fill();
    drawItemIcon(key, x + slotW / 2, startY + 20);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(LW_ITEMS[key].name, x + slotW / 2, startY + 38);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('×' + (p.inv[key] || 0), x + slotW / 2, startY + 52);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), x + 5, startY + 13);
  }
  // 操作提示。
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('WASD 移动 · 点击采集/攻击 · E 进食 · B 建造 · 空格冲刺 · P 暂停', 16, LW_CONFIG.VIEW_H - 16);
}

function drawItemIcon(key, x, y) {
  if (key === 'wood') {
    ctx.fillStyle = '#6b4a2b';
    ctx.fillRect(x - 9, y - 3, 18, 6);
    ctx.fillStyle = '#c98f4e';
    ctx.beginPath();
    ctx.arc(x + 9, y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === 'stone') {
    ctx.fillStyle = '#9aa3ad';
    ctx.beginPath();
    ctx.moveTo(x - 8, y + 4); ctx.lineTo(x - 5, y - 6); ctx.lineTo(x + 5, y - 6); ctx.lineTo(x + 8, y + 4); ctx.closePath();
    ctx.fill();
  } else if (key === 'berry') {
    ctx.fillStyle = '#e05a7a';
    ctx.beginPath();
    ctx.arc(x - 4, y + 1, 4.5, 0, Math.PI * 2);
    ctx.arc(x + 4, y + 1, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (key === 'mushroom') {
    ctx.fillStyle = '#d84a35';
    ctx.beginPath();
    ctx.arc(x, y - 1, 8, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#efe3c8';
    ctx.fillRect(x - 2, y - 1, 4, 6);
  } else if (key === 'fiber') {
    ctx.strokeStyle = '#b7c26a';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * 5, y + 6);
      ctx.quadraticCurveTo(x + i * 6, y - 4, x + i * 8, y - 8);
      ctx.stroke();
    }
  }
}

function drawBuildMenu() {
  const x = LW_CONFIG.VIEW_W - 268;
  const y = 70;
  const w = 252;
  const h = 52 + LW_RECIPES.length * 62;
  ctx.fillStyle = 'rgba(10,16,12,0.88)';
  roundRect(x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.6)';
  ctx.lineWidth = 1.5;
  roundRect(x, y, w, h, 10);
  ctx.stroke();
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('建造菜单（B 关闭）', x + 14, y + 24);
  for (let i = 0; i < LW_RECIPES.length; i++) {
    const r = LW_RECIPES[i];
    const ry = y + 34 + i * 62;
    const afford = canAfford(r);
    if (G.build.recipe === i) {
      ctx.fillStyle = 'rgba(255,215,106,0.18)';
      roundRect(x + 8, ry, w - 16, 54, 6);
      ctx.fill();
    }
    ctx.fillStyle = afford ? '#fff' : '#8a8a8a';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(r.key + '. ' + r.name + '  （' + costText(r) + '）', x + 16, ry + 20);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '12px sans-serif';
    ctx.fillText(r.desc, x + 16, ry + 40);
    if (!afford) {
      ctx.fillStyle = '#ff9a7a';
      ctx.fillText('资源不足', x + w - 66, ry + 20);
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '12px sans-serif';
  ctx.fillText('选配方后，移动鼠标看虚影，左键放置', x + 14, y + h - 10);
}

function drawTitle() {
  const grad = ctx.createLinearGradient(0, 0, 0, LW_CONFIG.VIEW_H);
  grad.addColorStop(0, '#0d1f14');
  grad.addColorStop(0.6, '#1c3a22');
  grad.addColorStop(1, '#0a140d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, LW_CONFIG.VIEW_W, LW_CONFIG.VIEW_H);
  // 剪影树林。
  ctx.fillStyle = 'rgba(8,20,10,0.85)';
  for (let i = 0; i < 24; i++) {
    const x = i * 56 + (i % 3) * 18;
    const h = 150 + ((i * 37) % 130);
    ctx.beginPath();
    ctx.moveTo(x, LW_CONFIG.VIEW_H);
    ctx.lineTo(x + 26, LW_CONFIG.VIEW_H - h);
    ctx.lineTo(x + 52, LW_CONFIG.VIEW_H);
    ctx.closePath();
    ctx.fill();
  }
  // 提灯光晕。
  const glow = ctx.createRadialGradient(640, 300, 10, 640, 300, 260);
  glow.addColorStop(0, 'rgba(255,215,106,0.35)');
  glow.addColorStop(1, 'rgba(255,215,106,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(380, 40, 520, 520);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 84px Georgia, serif';
  ctx.fillText('灯笼林', 640, 260);
  ctx.fillStyle = '#e8f0d8';
  ctx.font = '24px Georgia, serif';
  ctx.fillText('L A N T E R N W O O D', 640, 300);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '17px sans-serif';
  ctx.fillText('白天采集、夜晚防守。点亮营火，活过一个又一个夜晚。', 640, 350);
  ctx.font = '15px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fillText('WASD / 方向键移动 · 鼠标点击砍树采石、攻击狼群 · E 进食 · B 建造 · 空格冲刺', 640, 392);
  ctx.fillText('营火取暖驱狼 · 庇护所回血 · 饥饿归零会掉血 · 生命归零游戏结束', 640, 418);
  const pulse = 0.65 + 0.35 * Math.sin(G.elapsed * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('— 点击开始 —', 640, 500);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '13px sans-serif';
  ctx.fillText('原创 2D 生存游戏 · 昼夜循环 · 采集建造 · 狼群夜袭', 640, 640);
}

function drawPaused() {
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(0, 0, LW_CONFIG.VIEW_W, LW_CONFIG.VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('已暂停', 640, 330);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('按 P 继续 · 第 ' + G.day + ' 天', 640, 372);
}

function drawGameOver() {
  ctx.fillStyle = 'rgba(10,0,0,0.72)';
  ctx.fillRect(0, 0, LW_CONFIG.VIEW_W, LW_CONFIG.VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b5e';
  ctx.font = 'bold 52px sans-serif';
  ctx.fillText('你在灯笼林中倒下了', 640, 280);
  ctx.fillStyle = '#fff';
  ctx.font = '19px sans-serif';
  ctx.fillText(G.gameOverReason + ' · 存活 ' + G.day + ' 天', 640, 326);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('采集 ' + G.stats.gathered + '   建造 ' + G.stats.built + '   击杀 ' + G.stats.slain + '   砍树 ' + G.stats.treesFelled, 640, 362);
  const pulse = 0.65 + 0.35 * Math.sin(G.elapsed * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('— 按 R 或点击重新开始 —', 640, 430);
  ctx.globalAlpha = 1;
}
