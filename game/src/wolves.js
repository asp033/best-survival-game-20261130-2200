// Lanternwood 狼群：夜晚在玩家远处刷新，追逐撕咬；怕营火的光，
// 会被木栅栏挡住；天数越多，数量与速度越快。

function spawnWolvesForNight() {
  const p = G.player;
  const count = wolvesTonight();
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const d = LW_CONFIG.WOLF_SPAWN_DIST_MIN + Math.random() * (LW_CONFIG.WOLF_SPAWN_DIST_MAX - LW_CONFIG.WOLF_SPAWN_DIST_MIN);
    const x = clamp(p.x + Math.cos(angle) * d, 40, LW_CONFIG.WORLD_W - 40);
    const y = clamp(p.y + Math.sin(angle) * d, 40, LW_CONFIG.WORLD_H - 40);
    G.wolves.push({
      x: x, y: y,
      hp: LW_CONFIG.WOLF_BASE_HP + (G.day - 1) * 6,
      maxHp: LW_CONFIG.WOLF_BASE_HP + (G.day - 1) * 6,
      speed: LW_CONFIG.WOLF_BASE_SPEED + (G.day - 1) * LW_CONFIG.WOLF_SPEED_PER_DAY,
      biteCooldown: 0,
      dirX: 0, dirY: 1,
      walkCycle: Math.random() * 6,
      growlCooldown: 2 + Math.random() * 4,
    });
  }
  addFloater(p.x, p.y - 44, '狼群来了！' + count + ' 只', '#ff8a7a');
  sfx('howl');
}

function updateWolves(dt) {
  const p = G.player;
  for (let i = G.wolves.length - 1; i >= 0; i--) {
    const w = G.wolves[i];
    w.biteCooldown = Math.max(0, w.biteCooldown - dt);
    w.growlCooldown -= dt;
    if (w.growlCooldown <= 0) {
      w.growlCooldown = 6 + Math.random() * 6;
      if (dist(w.x, w.y, p.x, p.y) < 420) sfx('growl');
    }
    const d = dist(w.x, w.y, p.x, p.y);
    let tx = p.x;
    let ty = p.y;
    // 营火驱狼：进入驱赶半径就绕开。
    let repelled = false;
    for (const s of G.structures) {
      if (s.type !== 'campfire') continue;
      if (dist(w.x, w.y, s.x, s.y) < LW_CONFIG.CAMPFIRE_REPEL) {
        const away = Math.atan2(w.y - s.y, w.x - s.x);
        tx = w.x + Math.cos(away) * 200;
        ty = w.y + Math.sin(away) * 200;
        repelled = true;
        break;
      }
    }
    const dx = tx - w.x;
    const dy = ty - w.y;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    // 白天狼会撤退（残留的狼在天亮时逃离）。
    const fleeing = dayPhase() !== 'night';
    const speed = fleeing ? w.speed * 1.15 : w.speed;
    const stepX = (dx / len) * speed * dt * (fleeing ? -1 : 1);
    const stepY = (dy / len) * speed * dt * (fleeing ? -1 : 1);
    w.x = clamp(w.x + stepX, 30, LW_CONFIG.WORLD_W - 30);
    w.y = clamp(w.y + stepY, 30, LW_CONFIG.WORLD_H - 30);
    w.dirX = dx / len;
    w.dirY = dy / len;
    w.walkCycle += dt * 9;
    // 狼与狼之间保持距离。
    for (const o of G.wolves) {
      if (o === w) continue;
      const od = dist(w.x, w.y, o.x, o.y);
      if (od < 34 && od > 0.01) {
        w.x += (w.x - o.x) / od * (34 - od) * 0.5;
        w.y += (w.y - o.y) / od * (34 - od) * 0.5;
      }
    }
    // 木栅栏挡住狼。
    for (const s of G.structures) {
      if (s.type !== 'fence') continue;
      const sd = dist(w.x, w.y, s.x, s.y);
      const min = s.radius + 14;
      if (sd < min && sd > 0.01) {
        w.x = s.x + (w.x - s.x) / sd * min;
        w.y = s.y + (w.y - s.y) / sd * min;
      }
    }
    // 撕咬：贴身且冷却完毕。
    if (!repelled && !fleeing && d < 30 && w.biteCooldown <= 0) {
      w.biteCooldown = LW_CONFIG.WOLF_BITE_COOLDOWN;
      hurtPlayer(LW_CONFIG.WOLF_BITE_DAMAGE, '被狼咬伤');
    }
    // 天亮逃出世界边缘后消失。
    if (fleeing && (w.x <= 32 || w.x >= LW_CONFIG.WORLD_W - 32 || w.y <= 32 || w.y >= LW_CONFIG.WORLD_H - 32)) {
      G.wolves.splice(i, 1);
    }
  }
}

function damageWolf(wolf, amount, attacker) {
  wolf.hp -= amount;
  sfx('wolfHit');
  addShake(2);
  // 击退。
  const d = dist(wolf.x, wolf.y, attacker.x, attacker.y) || 1;
  wolf.x = clamp(wolf.x + (wolf.x - attacker.x) / d * 26, 30, LW_CONFIG.WORLD_W - 30);
  wolf.y = clamp(wolf.y + (wolf.y - attacker.y) / d * 26, 30, LW_CONFIG.WORLD_H - 30);
  addFloater(wolf.x, wolf.y - 24, '-' + amount, '#ffd76a');
  if (wolf.hp <= 0) {
    G.wolves.splice(G.wolves.indexOf(wolf), 1);
    G.stats.slain += 1;
    const p = G.player;
    p.inv.fiber = (p.inv.fiber || 0) + 3;
    G.stats.gathered += 3;
    addFloater(wolf.x, wolf.y - 30, '击杀！+3 纤维', '#8dff9a');
    sfx('wolfDie');
  }
}
