// Lanternwood 玩家：移动、冲刺、采集/攻击、进食、饥饿与体温。
// 采集与攻击共用鼠标点击：优先打身边的狼，其次砍最近的资源节点。

function updatePlayer(dt) {
  const p = G.player;
  if (!p) return;

  // 移动：WASD 或方向键。
  let mx = 0;
  let my = 0;
  if (keyPressed('w') || keyPressed('arrowup')) my -= 1;
  if (keyPressed('s') || keyPressed('arrowdown')) my += 1;
  if (keyPressed('a') || keyPressed('arrowleft')) mx -= 1;
  if (keyPressed('d') || keyPressed('arrowright')) mx += 1;
  const len = Math.sqrt(mx * mx + my * my);
  if (len > 0) {
    mx /= len;
    my /= len;
    p.dirX = mx;
    p.dirY = my;
    p.moving = true;
    p.walkCycle += dt * 11;
  } else {
    p.moving = false;
  }

  // 冲刺：空格，短暂加速，有冷却。
  if (keyEdge(' ') && p.dashCooldown <= 0 && len > 0) {
    p.dashTime = LW_CONFIG.DASH_TIME;
    p.dashCooldown = LW_CONFIG.DASH_COOLDOWN;
    sfx('dash');
  }
  p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  p.attackCooldown = Math.max(0, p.attackCooldown - dt);
  p.swing = Math.max(0, p.swing - dt);
  p.hurtFlash = Math.max(0, p.hurtFlash - dt);

  let speed = LW_CONFIG.PLAYER_SPEED;
  if (p.dashTime > 0) {
    p.dashTime -= dt;
    speed *= LW_CONFIG.DASH_MULT;
  }
  moveWithCollision(p, mx * speed * dt, my * speed * dt);

  // 饥饿与体温。
  const phase = dayPhase();
  const hungerDrain = phase === 'night' ? LW_CONFIG.HUNGER_DRAIN_NIGHT : LW_CONFIG.HUNGER_DRAIN_DAY;
  p.hunger = Math.max(0, p.hunger - hungerDrain * dt);
  if (p.hunger <= 0) {
    p.hp -= LW_CONFIG.STARVE_DAMAGE * dt;
    if (Math.random() < dt * 0.5) addFloater(p.x, p.y - 30, '饥饿！', '#ff9a7a');
  }
  if (phase === 'night') {
    if (nearFire(p.x, p.y)) {
      p.warmth = Math.min(100, p.warmth + LW_CONFIG.WARMTH_REGEN_FIRE * dt);
    } else {
      p.warmth = Math.max(0, p.warmth - LW_CONFIG.WARMTH_DRAIN_NIGHT * dt);
    }
    if (p.warmth <= 0) p.hp -= LW_CONFIG.COLD_DAMAGE * dt;
    else if (p.warmth < 30 && Math.random() < dt * 0.3) addFloater(p.x, p.y - 30, '好冷…', '#9fc4ff');
  } else {
    p.warmth = Math.min(100, p.warmth + 2 * dt);
  }

  // 庇护所附近缓慢回血。
  if (nearShelter(p.x, p.y) && p.hp < LW_CONFIG.PLAYER_MAX_HP) {
    p.hp = Math.min(LW_CONFIG.PLAYER_MAX_HP, p.hp + LW_CONFIG.SHELTER_HEAL * dt);
  }

  // 数字键 1-5 切换物品栏。
  for (let i = 0; i < LW_HOTBAR.length; i++) {
    if (keyEdge(String(i + 1))) p.selected = i;
  }
  // E 进食选中的食物。
  if (keyEdge('e')) eatSelected();
  // B 开关建造菜单。
  if (keyEdge('b')) toggleBuildMenu();

  if (p.hp <= 0) {
    p.hp = 0;
    gameOver('生命值归零');
  }
}

// 移动并处理碰撞：世界边界、建筑、资源节点（软推开）。
function moveWithCollision(p, dx, dy) {
  p.x = clamp(p.x + dx, 24, LW_CONFIG.WORLD_W - 24);
  p.y = clamp(p.y + dy, 24, LW_CONFIG.WORLD_H - 24);
  for (const s of G.structures) {
    const d = dist(p.x, p.y, s.x, s.y);
    const min = s.radius + LW_CONFIG.PLAYER_RADIUS - 4;
    if (d < min && d > 0.01) {
      p.x = s.x + (p.x - s.x) / d * min;
      p.y = s.y + (p.y - s.y) / d * min;
    }
  }
  for (const n of G.nodes) {
    if (n.type !== 'tree' && n.type !== 'rock') continue;
    const d = dist(p.x, p.y, n.x, n.y);
    const min = n.r * 0.55 + LW_CONFIG.PLAYER_RADIUS - 4;
    if (d < min && d > 0.01) {
      p.x = n.x + (p.x - n.x) / d * min;
      p.y = n.y + (p.y - n.y) / d * min;
    }
  }
}

// 鼠标点击：建造模式下放置建筑，否则攻击狼或采集节点。
function handlePlayerClick(wx, wy) {
  const p = G.player;
  if (G.build.open) {
    tryPlaceStructure(wx, wy);
    return;
  }
  if (p.attackCooldown > 0) return;
  p.attackCooldown = LW_CONFIG.ATTACK_COOLDOWN;
  p.swing = 0.22;
  sfx('swing');
  // 优先攻击身边的狼。
  const wolf = nearestWolf(p.x, p.y, LW_CONFIG.ATTACK_RANGE);
  if (wolf) {
    damageWolf(wolf, LW_CONFIG.ATTACK_DAMAGE, p);
    return;
  }
  // 其次采集最近的资源节点。
  const node = nearestNode(p.x, p.y, LW_CONFIG.GATHER_RANGE);
  if (node) gatherNode(node);
}

function gatherNode(node) {
  const p = G.player;
  const def = LW_CONFIG.NODE_DEFS[node.type];
  node.hp -= 1;
  node.wobble = 0.35;
  if (node.type === 'rock') sfx('stone'); else sfx('chop');
  const got = {};
  for (const item in def.yield) {
    p.inv[item] = (p.inv[item] || 0) + def.yield[item];
    got[item] = def.yield[item];
    G.stats.gathered += def.yield[item];
  }
  const label = Object.keys(got).map((k) => '+' + got[k] + LW_ITEMS[k].name).join(' ');
  addFloater(node.x, node.y - node.r - 8, label, '#ffe9a8');
  if (node.hp <= 0) {
    for (const item in def.fellBonus) {
      p.inv[item] = (p.inv[item] || 0) + def.fellBonus[item];
      G.stats.gathered += def.fellBonus[item];
      addFloater(node.x, node.y - node.r - 26, '+' + def.fellBonus[item] + LW_ITEMS[item].name, '#ffd76a');
    }
    if (node.type === 'tree') G.stats.treesFelled += 1;
    sfx('pickup');
    G.nodes.splice(G.nodes.indexOf(node), 1);
  }
}

function eatSelected() {
  const p = G.player;
  const key = LW_HOTBAR[p.selected];
  const item = LW_ITEMS[key];
  if (!item || item.eat <= 0) {
    sfx('denied');
    addFloater(p.x, p.y - 30, '不能吃这个', '#cccccc');
    return;
  }
  if ((p.inv[key] || 0) <= 0) {
    sfx('denied');
    addFloater(p.x, p.y - 30, '没有' + item.name, '#cccccc');
    return;
  }
  p.inv[key] -= 1;
  p.hunger = Math.min(100, p.hunger + item.eat);
  p.hp = Math.min(100, p.hp + item.heal);
  sfx('eat');
  addFloater(p.x, p.y - 30, '+' + item.eat + ' 饥饿' + (item.heal ? ' +' + item.heal + ' 生命' : ''), '#8dff9a');
}

function hurtPlayer(amount, reason) {
  const p = G.player;
  if (!p || G.mode !== 'playing') return;
  p.hp -= amount;
  p.hurtFlash = 0.35;
  addShake(5);
  sfx('hurt');
  addFloater(p.x, p.y - 30, '-' + amount + ' 生命', '#ff6b5e');
  if (p.hp <= 0) {
    p.hp = 0;
    gameOver(reason || '生命值归零');
  }
}

function nearFire(x, y) {
  for (const s of G.structures) {
    if (s.type === 'campfire' || s.type === 'torch') {
      const r = s.type === 'campfire' ? LW_CONFIG.CAMPFIRE_WARMTH : 130;
      if (dist(x, y, s.x, s.y) < r) return true;
    }
  }
  return false;
}

function nearShelter(x, y) {
  for (const s of G.structures) {
    if (s.type === 'shelter' && dist(x, y, s.x, s.y) < LW_CONFIG.SHELTER_RADIUS) return true;
  }
  return false;
}

function gameOver(reason) {
  if (G.mode === 'gameover') return;
  G.mode = 'gameover';
  G.gameOverReason = reason;
  sfx('gameover');
}
