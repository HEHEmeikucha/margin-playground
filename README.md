# MARGIN

**让想法，跑出边界。**\
*The Colorful Side of Ideas — an independent digital creative playground.*

MARGIN 是一本可以进去玩的数字创意刊物。首页是封面，实验室收录正在成形的作品，灵感便签留给还没有答案的念头。你可以翻一翻，也可以走进展厅、写一个小故事，或做一次自我探索。

![MARGIN English cover: “Ideas don’t stay inside the lines” beside the original Ink Bloom illustration](./docs/images/english-ui/cover.webp)

<sub>ENGLISH EDITION / COVER 01 · INK BLOOM</sub>

## 互动作品 / Projects

目前有 **9 件可体验作品**：2 件已发布在 **Playground**，7 件是 **Lab** 原型。下表列出英文入口；去掉 `/en` 前缀即可打开中文版。路径对应本地运行的 MARGIN 站点。

| 作品 / Project | 栏目 | 玩法 | English route |
| --- | --- | --- | --- |
| **01 · The Museum of Almost** / 差一点博物馆 | Lab | 打开四件展品，读那些差一点发生的故事。 | `/en/lab/museum-of-almost` |
| **02 · Word Playground** / 词语游乐场 | Lab | 用三个随机词写一个 60 秒小故事；两刊都使用英文词汇。 | `/en/lab/word-playground` |
| **03 · Seven Deadly Sins × Seven Virtues** / 七宗罪 × 七美德 | Playground | 回答 56 道题，查看 14 维报告，导出分享卡。 | `/en/play/seven-sins-seven-virtues` |
| **04 · Memory Match** / 记忆翻牌 | Lab | 从三档难度中挑一档，翻牌配对，记录步数与用时。 | `/en/lab/memory-match` |
| **05 · The Archive** / 不存在的档案馆 | Lab | 调查《最后一卷录音带》：查档案、访谈证人、关联证据并提交结案。 | `/en/lab/the-archive` |
| **06 · 2048: Number Sediment** / 数字沉积 | Playground | 在 4 × 4 棋盘滑动并合并数字，挑战 2048。 | `/en/play/2048` |
| **07 · Logic Grid** / 逻辑推理格 | Lab | 阅读线索，在三张关系表中排除组合，推断人物、地点和物品。 | `/en/lab/logic-grid` |
| **08 · Shadow Theatre** / 影子剧场 | Lab | 移动和旋转两件物体，让一盏灯在两面幕上投出不同轮廓。 | `/en/lab/shadow-theatre` |
| **09 · Rule Breaker** / 规则之外 | Lab | 推动纸棋盘上的词块，改写墙是否挡路的规则。 | `/en/lab/rule-breaker` |

更多细节见[作品规格索引](./docs/governance/features/FEATURE_INDEX.md)。七宗罪 × 七美德用于娱乐与自我反思，不是心理诊断；另见[评分与存档说明](./docs/governance/features/SEVEN_SINS_SEVEN_VIRTUES.md)和[英文分享卡示例](./docs/images/seven-sins-share-card.webp)。

## English UI Gallery

截图均来自当前英文刊。点击任一截图可查看原尺寸。

| **Lab — experiment posters** | **Shadow Theatre — two-screen stage** |
| --- | --- |
| [![English Lab with illustrated experiment cards](./docs/images/english-ui/lab.webp)](./docs/images/english-ui/lab.webp) | [![Shadow Theatre’s front screen, side screen and shared stage](./docs/images/english-ui/shadow-theatre.webp)](./docs/images/english-ui/shadow-theatre.webp) |
| **2048 — Number Sediment** | **Rule Breaker — The Wall That Wasn’t** |
| [![2048 tile board, score and how-to panel](./docs/images/english-ui/2048.webp)](./docs/images/english-ui/2048.webp) | [![Rule Breaker’s paper board, word tiles and rule inspector](./docs/images/english-ui/rule-breaker.webp)](./docs/images/english-ui/rule-breaker.webp) |
| **Logic Grid — deduction workbench** | **The Archive — investigation desk** |
| [![Logic Grid’s English clues and deduction matrix](./docs/images/english-ui/logic-grid.webp)](./docs/images/english-ui/logic-grid.webp) | [![The Archive’s location tabs and document inventory](./docs/images/english-ui/the-archive.webp)](./docs/images/english-ui/the-archive.webp) |
| **The Museum of Almost — exhibit labels** | **Word Playground — timed writing** |
| [![Four museum exhibits and the English label for the selected clock](./docs/images/english-ui/museum-of-almost.webp)](./docs/images/english-ui/museum-of-almost.webp) | [![Three English word prompts, a countdown and the story editor](./docs/images/english-ui/word-playground.webp)](./docs/images/english-ui/word-playground.webp) |
| **Memory Match — card board** | **Seven Deadly Sins × Seven Virtues — test cover** |
| [![Memory Match’s difficulty selector and card board](./docs/images/english-ui/memory-match.webp)](./docs/images/english-ui/memory-match.webp) | [![English test cover titled A spectrum of fourteen traits](./docs/images/english-ui/seven-sins-seven-virtues.webp)](./docs/images/english-ui/seven-sins-seven-virtues.webp) |

## 翻阅刊物 / Explore

英文刊 `/en` 与中文刊 `/` 共用原创封面插画 **Ink Bloom**、暖纸底色和票签式导航，但有各自的排版和文案。移动端重新排布标题和插画，页面转场尊重系统的「减少动态效果」设置。

| 栏目 | 中文 | English |
| --- | --- | --- |
| 封面 / Home | `/` | `/en` |
| 实验室 / Lab | `/lab` | `/en/lab` |
| 游乐场 / Playground | `/play` | `/en/play` |
| 灵感便签 / Idea Desk | `/ideas` | `/en/ideas` |
| 关于 / About | `/about` | `/en/about` |

导航切刊会保留对应页面、查询参数和页内锚点。直接打开双语 URL 时，以 URL 指定的语言为准；只有从 `/edition` 进入，才会按上一次手动选择打开对应封面。

<details>
<summary>查看中文刊封面 / Chinese edition covers</summary>

![中文刊桌面封面：「让想法，跑出边界。」与一朵长着眼睛的花](./docs/images/home-zh-desktop.webp)

<img src="./docs/images/home-zh-mobile.webp" width="230" alt="中文刊手机封面，标题、插画与按钮纵向排列">

</details>

## 本地运行

**技术栈**：Next.js App Router · React · TypeScript\
**环境**：Node.js 20.9+ 与 npm。本地启动无需 API Key 或数据库。

在项目目录运行：

```bash
npm ci
npm run dev
```

打开 [中文刊 `localhost:3000`](http://localhost:3000) 或 [英文刊 `localhost:3000/en`](http://localhost:3000/en)。

| 命令 | 用途 |
| --- | --- |
| `npm run typecheck` | 检查 TypeScript |
| `node --test tests/*.test.mjs` | 运行所有作品的规则与数据测试 |
| `npm run build` | 生成生产构建 |
| `npm run start` | 预览已生成的生产构建 |

`npm ci` 按提交的锁文件安装依赖；更新依赖时一起提交清单和锁文件。部署前参照 [`.env.example`](./.env.example) 设置 `MARGIN_SITE_URL` 为正式站点的源地址，再执行生产构建，以生成正确的 canonical 与 `hreflang` 链接。

<details>
<summary>如何新增一件互动作品</summary>

1. 还没开工的点子先记在 [`src/data/ideas.ts`](./src/data/ideas.ts)。
2. 在 [`src/data/experiments.ts`](./src/data/experiments.ts) 添加作品，使用唯一的 `slug` 和 `status: "in-progress"`。
3. 将交互组件放在 [`src/components/experiments/`](./src/components/experiments/)，按 `slug` 登记到 [`src/experiments/registry.ts`](./src/experiments/registry.ts)。未登记组件时，实验室仍可显示作品介绍。
4. 从实验室检查两刊预览；准备好后将状态改为 `published`。已发布作品需要登记交互组件才能进入游乐场。中文版首页的精选作品仍由编辑挑选。

</details>

各作品的独立测试命令见[质量保证](./docs/governance/engineering/QUALITY_ASSURANCE.md)。

## 图形与字体

[原创 SVG 图形](./public/images/margin-v3/)和[本地字体与 OFL 许可](./src/app/fonts/)随项目保存。当前站点界面不依赖 WebGL；早期 Dream Bin 实验的第三方模型来源和许可另见[素材署名](./public/assets/3d/dream-bin/credits.txt)。
