// Lanternwood（灯笼林）参赛入口程序：Node 22 标准库 only。
// 把本目录的 game/ 与 screenshots/ 复制到 /output（MAKEFUN_OUTPUT_DIR
// 优先，默认 /output），再用 vendored 的 make.fun 库写 /output/dossier.json。
// 只清空 /output 目录里的内容，绝不删除 /output 目录本身：评测容器里
// /output 的父目录只读，删目录会报 EACCES、退出码 1。
//
// 本地运行：
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// 复制前预检：入口页必须存在；截图最多 4 张。提前失败比等
// buildDossier 拒绝更清楚，也避免把半成品写进 /output。
function preflight(): void {
  if (!existsSync(join(here, 'game', 'index.html'))) {
    console.error('main.ts: game/index.html is missing, nothing to hand in.');
    process.exit(1);
  }
  const shotsDir = join(here, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
    if (shots.length > 4) {
      console.error(`main.ts: screenshots/ holds ${shots.length} files (max 4).`);
      process.exit(1);
    }
  }
}

preflight();

// 只清空输出目录的内容：逐项删除其子项，目录本身保留。
function emptyOutputDir(dir: string): void {
  mkdirSync(dir, { recursive: true });
  for (const name of readdirSync(dir)) {
    rmSync(join(dir, name), { recursive: true, force: true });
  }
}

emptyOutputDir(out);
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// 评分器的 caps：文本上限 160 KiB；截图最多 4 张、每张 ≤256 KiB；
// game/ 最多 993 项、总计 ≤48 MiB、路径 ≤1000 字节。
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`main.ts: wrote ${join(out, 'dossier.json')}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
