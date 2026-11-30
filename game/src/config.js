// Lanternwood 配置：世界尺寸、昼夜长度、数值平衡、合成配方。
// 全部数值集中在此，方便调参；游戏逻辑不硬编码数字。

const LW_CONFIG = {
  VIEW_W: 1280,
  VIEW_H: 720,
  WORLD_W: 2600,
  WORLD_H: 1900,
  // 一天 150 秒：白天 0-75 秒，黄昏 75-95 秒，夜晚 95-150 秒。
  DAY_LENGTH: 150,
  DUSK_START: 75,
  NIGHT_START: 95,
  WORLD_SEED: 20261130,

  PLAYER_SPEED: 195,
  PLAYER_RADIUS: 16,
  PLAYER_MAX_HP: 100,
  PLAYER_MAX_HUNGER: 100,
  PLAYER_MAX_WARMTH: 100,

  DASH_MULT: 2.3,
  DASH_TIME: 0.18,
  DASH_COOLDOWN: 1.2,

  ATTACK_RANGE: 82,
  ATTACK_DAMAGE: 12,
  ATTACK_COOLDOWN: 0.35,
  GATHER_RANGE: 115,

  HUNGER_DRAIN_DAY: 0.30,
  HUNGER_DRAIN_NIGHT: 0.45,
  STARVE_DAMAGE: 2.0,
  WARMTH_DRAIN_NIGHT: 1.1,
  WARMTH_REGEN_FIRE: 4.0,
  COLD_DAMAGE: 1.0,
  SHELTER_HEAL: 2.5,

  WOLF_BITE_DAMAGE: 8,
  WOLF_BITE_COOLDOWN: 1.0,
  WOLF_BASE_SPEED: 72,
  WOLF_SPEED_PER_DAY: 6,
  WOLF_BASE_HP: 36,
  WOLF_SPAWN_DIST_MIN: 520,
  WOLF_SPAWN_DIST_MAX: 720,

  CAMPFIRE_LIGHT: 290,
  CAMPFIRE_REPEL: 160,
  CAMPFIRE_WARMTH: 280,
  TORCH_LIGHT: 150,
  LANTERN_LIGHT: 175,
  SHELTER_RADIUS: 130,
  BUILD_RANGE: 280,

  // 采集节点：敲击次数与每次掉落。
  NODE_DEFS: {
    tree:     { hits: 3, yield: { wood: 1 },   fellBonus: { wood: 2 }, name: '松树' },
    rock:     { hits: 3, yield: { stone: 1 },  fellBonus: { stone: 2 }, name: '岩石' },
    bush:     { hits: 1, yield: { berry: 2 },  fellBonus: {},           name: '浆果丛' },
    mushroom: { hits: 1, yield: { mushroom: 1 }, fellBonus: {},        name: '蘑菇' },
    fiber:    { hits: 1, yield: { fiber: 2 },  fellBonus: {},           name: '亚麻草' },
  },
};

// 物品栏顺序（1-5 键切换）：木头、石头、浆果、蘑菇、纤维。
const LW_ITEMS = {
  wood:     { name: '木头', color: '#c98f4e', eat: 0,  heal: 0 },
  stone:    { name: '石头', color: '#9aa3ad', eat: 0,  heal: 0 },
  berry:    { name: '浆果', color: '#e05a7a', eat: 26, heal: 0 },
  mushroom: { name: '蘑菇', color: '#e8b04b', eat: 14, heal: 6 },
  fiber:    { name: '纤维', color: '#b7c26a', eat: 0,  heal: 0 },
};
const LW_HOTBAR = ['wood', 'stone', 'berry', 'mushroom', 'fiber'];

// 建造配方（B 打开建造菜单，1-4 选择，鼠标点击放置）。
const LW_RECIPES = [
  { id: 'campfire', name: '营火',   key: '1', cost: { wood: 5, stone: 3 }, desc: '照明、取暖、驱赶狼群', radius: 26 },
  { id: 'fence',    name: '木栅栏', key: '2', cost: { wood: 3 },            desc: '阻挡狼群靠近',       radius: 20 },
  { id: 'shelter',  name: '庇护所', key: '3', cost: { wood: 8, fiber: 4 },  desc: '附近缓慢恢复生命',   radius: 34 },
  { id: 'torch',    name: '火把',   key: '4', cost: { wood: 2, fiber: 1 },  desc: '小范围照明',         radius: 12 },
];
