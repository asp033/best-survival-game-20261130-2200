// Lanternwood 渲染：世界、角色、狼群、光照、HUD、菜单与各画面。
// 全部 Canvas 手绘，无图片资源；光照用离屏画布做“挖洞”式黑暗遮罩。

let ctx = null;
let lightCanvas = null;
let lightCtx = null;

function setupRender(canvas) {
  ctx = canvas.getContext('2d');
  lightCanvas = document.createElement('canvas');
  lightCanvas.width = LW_CONFIG.VIEW_W;
  lightCanvas.height = LW_CONFIG.VIEW_H;
  lightCtx = lightCanvas.getContext('2d');
}

function updateEffects(dt) {
  // 飘字上浮淡出。
  for (let i = G.floaters.length - 1; i >= 0; i--) {
    const f = G.floaters[i];
    f.life -= dt;
    f.y -= 34 * dt;
    if (f.life <= 0) G.floaters.splice(i, 1);
  }
  // 屏幕震动衰减。
  if (G.shake > 0) {
    G.shake = Math.max(0, G.shake - dt * 26);
    G.shakeX = (Math.random() * 2 - 1) * G.shake;
    G.shakeY = (Math.random() * 2 - 1) * G.shake;
  } else {
    G.shakeX = 0;
    G.shakeY = 0;
  }
  // 环境粒子：夜晚萤火虫，白天落叶。
  const phase = dayPhase();
  if (G.mode === 'playing' && Math.random() < dt * 6) {
    const p = G.player;
    const x = p.x + (Math.random() - 0.5) * 900;
    const y = p.y + (Math.random() - 0.5) * 600;
    if (phase === 'night') {
      G.particles.push({ kind: 'firefly', x: x, y: y, life: 3 + Math.random() * 2, maxLife: 5, vx: (Math.random() - 0.5) * 14, vy: (Math.random() - 0.5) * 14 });
    } else {
      G.particles.push({ kind: 'leaf', x: x, y: y, life: 4, maxLife: 4, vx: -12 - Math.random() * 18, vy: 22 + Math.random() * 20, rot: Math.random() * Math.PI * 2 });
    }
  }
  for (let i = G.particles.length - 1; i >= 0; i--) {
    const pt = G.particles[i];
    pt.life -= dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.life <= 0) G.particles.splice(i, 1);
  }
  // 节点受击摇晃衰减。
  for (const n of G.nodes) n.wobble = Math.max(0, n.wobble - dt * 2);
}

function render() {
  if (!ctx) return;
  ctx.clearRect(0, 0, LW_CONFIG.VIEW_W, LW_CONFIG.VIEW_H);
  if (G.mode === 'title') {
    drawTitle();
    return;
  }
  ctx.save();
  ctx.translate(-G.camera.x + G.shakeX, -G.camera.y + G.shakeY);
  drawGround();
  drawStructures();
  drawNodes();
  drawParticles();
  drawWolves();
  drawPlayer();
  drawFloaters();
  if (G.build.open) drawGhost();
  ctx.restore();
  drawLighting();
  drawHUD();
  if (G.build.open) drawBuildMenu();
  if (G.mode === 'paused') drawPaused();
  if (G.mode === 'gameover') drawGameOver();
  if (G.player && G.player.hurtFlash > 0) {
    ctx.fillStyle = 'rgba(200,30,20,' + (G.player.hurtFlash * 0.35) + ')';
    ctx.fillRect(0, 0, LW_CONFIG.VIEW_W, LW_CONFIG.VIEW_H);
  }
}

function drawGround() {
  if (G.groundCanvas) {
    ctx.drawImage(G.groundCanvas, 0, 0);
  }
}

function drawNodes() {
  for (const n of G.nodes) {
    const wob = n.wobble > 0 ? Math.sin(G.elapsed * 30 + n.seed) * n.wobble * 4 : 0;
    ctx.save();
    ctx.translate(n.x + wob, n.y);
    if (n.type === 'tree') drawTree(n);
    else if (n.type === 'rock') drawRock(n);
    else if (n.type === 'bush') drawBush(n);
    else if (n.type === 'mushroom') drawMushroom(n);
    else if (n.type === 'fiber') drawFiber(n);
    ctx.restore();
    // 受击血条（只在被砍过时显示）。
    if (n.hp < n.maxHp) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(n.x - 16, n.y - n.r - 14, 32, 5);
      ctx.fillStyle = '#ffd76a';
      ctx.fillRect(n.x - 15, n.y - n.r - 13, 30 * (n.hp / n.maxHp), 3);
    }
  }
}

function drawTree(n) {
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(-5, -6, 10, 22);
  const sway = Math.sin(G.elapsed * 0.8 + n.seed) * 2;
  ctx.fillStyle = '#2e6b2f';
  ctx.beginPath();
  ctx.moveTo(-26, 6); ctx.lineTo(sway, -52); ctx.lineTo(26, 6); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a8038';
  ctx.beginPath();
  ctx.moveTo(-20, -14); ctx.lineTo(sway, -58); ctx.lineTo(20, -14); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4c9a45';
  ctx.beginPath();
  ctx.moveTo(-13, -32); ctx.lineTo(sway, -64); ctx.lineTo(13, -32); ctx.closePath();
  ctx.fill();
}

function drawRock(n) {
  ctx.fillStyle = '#7d838c';
  ctx.beginPath();
  ctx.moveTo(-20, 8); ctx.lineTo(-14, -14); ctx.lineTo(4, -20); ctx.lineTo(20, -6); ctx.lineTo(16, 10); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9aa3ad';
  ctx.beginPath();
  ctx.moveTo(-12, -8); ctx.lineTo(-4, -16); ctx.lineTo(8, -12); ctx.lineTo(2, -4); ctx.closePath();
  ctx.fill();
}

function drawBush(n) {
  ctx.fillStyle = '#2f6b33';
  ctx.beginPath();
  ctx.arc(-10, 2, 12, 0, Math.PI * 2);
  ctx.arc(8, -2, 13, 0, Math.PI * 2);
  ctx.arc(0, -10, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e05a7a';
  ctx.beginPath();
  ctx.arc(-8, -6, 3.5, 0, Math.PI * 2);
  ctx.arc(7, -8, 3.5, 0, Math.PI * 2);
  ctx.arc(1, 2, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawMushroom(n) {
  ctx.fillStyle = '#efe3c8';
  ctx.fillRect(-3, -6, 6, 12);
  ctx.fillStyle = '#d84a35';
  ctx.beginPath();
  ctx.arc(0, -6, 11, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-5, -10, 2, 0, Math.PI * 2);
  ctx.arc(4, -13, 2, 0, Math.PI * 2);
  ctx.fill();
}

function drawFiber(n) {
  ctx.strokeStyle = '#b7c26a';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 4, 6);
    ctx.quadraticCurveTo(i * 5, -8, i * 7, -14 - Math.abs(i));
    ctx.stroke();
  }
}

function drawStructures() {
  for (const s of G.structures) {
    ctx.save();
    ctx.translate(s.x, s.y);
    if (s.type === 'campfire') drawCampfire(s);
    else if (s.type === 'fence') drawFence(s);
    else if (s.type === 'shelter') drawShelter(s);
    else if (s.type === 'torch') drawTorch(s);
    ctx.restore();
  }
}

function drawCampfire(s) {
  // 石圈。
  ctx.fillStyle = '#8a8f96';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 20, Math.sin(a) * 14, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  // 木柴。
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-12, 8); ctx.lineTo(12, -8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(12, 8); ctx.lineTo(-12, -8); ctx.stroke();
  // 火焰（跳动）。
  const flick = Math.sin(G.elapsed * 9 + s.seed) * 3 + Math.sin(G.elapsed * 17 + s.seed * 2) * 2;
  ctx.fillStyle = '#ff7b2f';
  ctx.beginPath();
  ctx.moveTo(-11, 4);
  ctx.quadraticCurveTo(-14, -16, 0, -26 - flick);
  ctx.quadraticCurveTo(14, -16, 11, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(-6, 4);
  ctx.quadraticCurveTo(-7, -10, 0, -17 - flick);
  ctx.quadraticCurveTo(7, -10, 6, 4);
  ctx.closePath();
  ctx.fill();
}

function drawFence(s) {
  ctx.strokeStyle = '#8a6a3f';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(-18, -6); ctx.lineTo(18, -6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, 6); ctx.lineTo(18, 6); ctx.stroke();
  ctx.fillStyle = '#6b4a2b';
  ctx.fillRect(-20, -14, 6, 30);
  ctx.fillRect(14, -14, 6, 30);
}

function drawShelter(s) {
  ctx.fillStyle = '#7a5c38';
  ctx.beginPath();
  ctx.moveTo(-34, 16); ctx.lineTo(0, -30); ctx.lineTo(34, 16); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9a7a4e';
  ctx.beginPath();
  ctx.moveTo(-22, 16); ctx.lineTo(0, -18); ctx.lineTo(22, 16); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b1d12';
  ctx.beginPath();
  ctx.moveTo(-9, 16); ctx.lineTo(0, -4); ctx.lineTo(9, 16); ctx.closePath();
  ctx.fill();
}

function drawTorch(s) {
  ctx.strokeStyle = '#6b4a2b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -8); ctx.stroke();
  const flick = Math.sin(G.elapsed * 11 + s.seed) * 2;
  ctx.fillStyle = '#ff9a2f';
  ctx.beginPath();
  ctx.arc(0, -13 - flick * 0.4, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(0, -12 - flick * 0.4, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawParticles() {
  for (const pt of G.particles) {
    if (pt.kind === 'firefly') {
      const a = 0.4 + 0.6 * Math.abs(Math.sin(G.elapsed * 3 + pt.x));
      ctx.fillStyle = 'rgba(220,255,130,' + a.toFixed(2) + ')';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot + G.elapsed * 0.5);
      ctx.fillStyle = 'rgba(120,170,70,0.8)';
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }
  }
}

function drawWolves() {
  for (const w of G.wolves) {
    ctx.save();
    ctx.translate(w.x, w.y);
    const bob = Math.sin(w.walkCycle) * 2;
    const flip = w.dirX < 0 ? -1 : 1;
    ctx.scale(flip, 1);
    // 尾巴。
    ctx.strokeStyle = '#5c6068';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-16, -4);
    ctx.quadraticCurveTo(-26, -8 + bob, -24, 2 + bob);
    ctx.stroke();
    // 身体。
    ctx.fillStyle = '#6f747c';
    ctx.beginPath();
    ctx.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // 头。
    ctx.fillStyle = '#7d828a';
    ctx.beginPath();
    ctx.arc(16, -6 + bob * 0.3, 10, 0, Math.PI * 2);
    ctx.fill();
    // 耳朵。
    ctx.beginPath();
    ctx.moveTo(10, -13); ctx.lineTo(13, -22); ctx.lineTo(17, -13); ctx.closePath();
    ctx.moveTo(18, -14); ctx.lineTo(21, -23); ctx.lineTo(25, -13); ctx.closePath();
    ctx.fill();
    // 吻部。
    ctx.fillStyle = '#5c6068';
    ctx.beginPath();
    ctx.ellipse(25, -3 + bob * 0.3, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // 眼睛：夜里发红光。
    ctx.fillStyle = dayPhase() === 'night' ? '#ff5040' : '#ffd76a';
    ctx.beginPath();
    ctx.arc(19, -8 + bob * 0.3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    // 腿。
    ctx.strokeStyle = '#5c6068';
    ctx.lineWidth = 4;
    const legSwing = Math.sin(w.walkCycle) * 4;
    ctx.beginPath(); ctx.moveTo(-10, 8); ctx.lineTo(-10 + legSwing, 16); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(10, 8); ctx.lineTo(10 - legSwing, 16); ctx.stroke();
    ctx.restore();
    // 血条。
    if (w.hp < w.maxHp) {
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(w.x - 18, w.y - 30, 36, 5);
      ctx.fillStyle = '#ff5a4a';
      ctx.fillRect(w.x - 17, w.y - 29, 34 * (w.hp / w.maxHp), 3);
    }
  }
}

function drawPlayer() {
  const p = G.player;
  if (!p) return;
  ctx.save();
  ctx.translate(p.x, p.y);
  const bob = p.moving ? Math.abs(Math.sin(p.walkCycle)) * 2 : 0;
  const flip = p.dirX < 0 ? -1 : 1;
  ctx.scale(flip, 1);
  // 影子。
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // 斗篷。
  ctx.fillStyle = '#3d5a80';
  ctx.beginPath();
  ctx.moveTo(-13, 12 - bob);
  ctx.quadraticCurveTo(-15, -6, -6, -12);
  ctx.quadraticCurveTo(0, -16, 6, -12);
  ctx.quadraticCurveTo(15, -6, 13, 12 - bob);
  ctx.closePath();
  ctx.fill();
  // 兜帽。
  ctx.fillStyle = '#2c4560';
  ctx.beginPath();
  ctx.arc(0, -12, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(3, -12, 4.5, 0, Math.PI * 2);
  ctx.fill();
  // 提灯（右手）。
  const swing = p.moving ? Math.sin(p.walkCycle) * 3 : Math.sin(G.elapsed * 2) * 1.5;
  ctx.strokeStyle = '#2c4560';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(10, -2);
  ctx.lineTo(18, 4 + swing * 0.4);
  ctx.stroke();
  ctx.fillStyle = '#8a6a3f';
  ctx.fillRect(15, 2 + swing * 0.4, 7, 9);
  ctx.fillStyle = '#ffe9a8';
  ctx.fillRect(16.5, 4 + swing * 0.4, 4, 5);
  // 挥砍动作：一把小斧头的弧线。
  if (p.swing > 0) {
    const k = 1 - p.swing / 0.22;
    const a = -0.9 + k * 2.2;
    ctx.save();
    ctx.translate(-8, -4);
    ctx.rotate(a);
    ctx.strokeStyle = '#6b4a2b';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-14, -16); ctx.stroke();
    ctx.fillStyle = '#c8ccd2';
    ctx.beginPath(); ctx.moveTo(-14, -16); ctx.lineTo(-22, -10); ctx.lineTo(-14, -8); ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawFloaters() {
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  for (const f of G.floaters) {
    const a = clamp(f.life / f.maxLife, 0, 1);
    ctx.globalAlpha = a;
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

function drawGhost() {
  const r = currentRecipe();
  // 已在世界坐标系内（render 的 translate 之后），直接用世界坐标。
  const gx = G.build.ghostX;
  const gy = G.build.ghostY;
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = G.build.valid ? '#8dff9a' : '#ff6b5e';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 4]);
  ctx.beginPath();
  ctx.arc(gx, gy, r.radius + 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = G.build.valid ? '#8dff9a' : '#ff6b5e';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(r.name, gx, gy - r.radius - 12);
  ctx.restore();
}

// 夜晚遮罩：按环境光铺暗色，再在每个光源处“挖”出光圈。
function drawLighting() {
  const amb = ambientLight();
  const dark = (1 - amb) * 0.93;
  if (dark <= 0.02) return;
  lightCtx.clearRect(0, 0, LW_CONFIG.VIEW_W, LW_CONFIG.VIEW_H);
  lightCtx.globalCompositeOperation = 'source-over';
  lightCtx.fillStyle = 'rgba(6,10,26,' + dark.toFixed(3) + ')';
  lightCtx.fillRect(0, 0, LW_CONFIG.VIEW_W, LW_CONFIG.VIEW_H);
  lightCtx.globalCompositeOperation = 'destination-out';
  const holes = [];
  const p = G.player;
  if (p) holes.push({ x: p.x - G.camera.x, y: p.y - G.camera.y, r: LW_CONFIG.LANTERN_LIGHT });
  for (const s of G.structures) {
    if (s.type === 'campfire') holes.push({ x: s.x - G.camera.x, y: s.y - G.camera.y, r: LW_CONFIG.CAMPFIRE_LIGHT });
    else if (s.type === 'torch') holes.push({ x: s.x - G.camera.x, y: s.y - G.camera.y, r: LW_CONFIG.TORCH_LIGHT });
  }
  for (const h of holes) {
    const g = lightCtx.createRadialGradient(h.x, h.y, h.r * 0.15, h.x, h.y, h.r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.75)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lightCtx.fillStyle = g;
    lightCtx.beginPath();
    lightCtx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
    lightCtx.fill();
  }
  ctx.drawImage(lightCanvas, 0, 0);
}
