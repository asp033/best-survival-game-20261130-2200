# 灯笼林 Lanternwood

[![make.fun bounty](https://make.fun/badge/best-survival-game-20261130-2200.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://make.fun/badge/best-survival-game-20261130-2200/asp033/best-survival-game-20261130-2200/rank.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://make.fun/badge/best-survival-game-20261130-2200/asp033/best-survival-game-20261130-2200/reward.svg)](https://make.fun/bounty/best-survival-game-20261130-2200)

原创 2D 俯视生存游戏：你是一名提灯人，独自走进一片灯笼林。白天砍树采石、采浆果蘑菇；入夜后狼群出没，只有营火的光能驱赶它们。点亮营火、搭起庇护所，活过一个又一个夜晚。

## 玩法

- **昼夜循环**：完整一天约 150 秒。白天安全采集，黄昏狼群将至，夜晚视野变暗，只有营火、火把与你的提灯照亮周围。
- **移动与战斗**：WASD / 方向键移动，鼠标点击砍树、采石、攻击狼群，空格冲刺。
- **采集**：木头（砍树）、石头（采石）、浆果（灌木，可吃）、蘑菇、纤维。
- **建造（B 打开菜单，1–4 选配方，左键放置）**：营火（照明、取暖、驱狼）、木栅栏（挡狼）、庇护所（附近回血）、火把（照明）。
- **生存数值**：生命、饥饿、暖意三条状态。饥饿归零掉血，夜里远离营火会失温，生命归零游戏结束。
- **难度递增**：天数越多，夜里狼群数量与速度越快。
- **物品栏**：1–5 切换，E 吃掉选中的食物（浆果回饥饿，蘑菇回饥饿与生命）。

## 运行

用任意静态服务器打开 `game/index.html` 即可游玩，无网络请求、无外部资源：

```sh
cd game && python3 -m http.server 8080
```

## 技术

- Canvas 手绘美术 + WebAudio 合成音效，零外部资源。
- `game/src/` 按职责分文件：`config`（数值）、`state`（状态）、`world`（世界生成与昼夜）、`input`（输入）、`player`（玩家）、`wolves`（狼群 AI）、`crafting`（建造）、`audio`（音效）、`render`（渲染与光照）、`hud`（HUD 与画面）、`scenes`（调试场景）、`main`（主循环）。
- 调试场景：`window.LANTERNWOOD.setScene('title' | 'day' | 'night' | 'build')`。

## 参赛

`main.ts`（Node 22 标准库 only）把 `game/` 与 `screenshots/` 复制到 `/output` 并用 `vendor/makefun-game.ts` 写 `dossier.json`。
