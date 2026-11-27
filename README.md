# MARGIN

**让想法，跑出边界。**\
*The Colorful Side of Ideas — an independent digital creative playground.*

MARGIN 是一本可以进去玩的数字创意刊物。首页是封面，实验室收录正在成形的作品，灵感便签留给还没有答案的念头。你可以翻一翻，也可以走进展厅、写一个小故事，或做一次自我探索。

![MARGIN 中文首页：钴蓝色封面上，左侧是「让想法，跑出边界」，右侧是一朵带眼睛的珊瑚色花](./docs/images/home-zh-desktop.webp)

<sub>01 / 中文刊 · 1440 px 桌面封面</sub>

## 视觉设计

像翻开一本独立杂志：暖纸、墨黑与钴蓝打底，荧光绿、番茄红、粉色和薰衣草紫出现在票签、海报与便签上。编号、细线和页边小字把大标题与错位拼贴串在一起。封面的原创插画 **Ink Bloom** 是一朵睁着眼睛的花，两刊共用这组图形，但各有自己的排版。

- **中文刊 `/`**：用思源黑体的粗字重做封面，用思源宋体拉开刊首语和长文的阅读节奏。
- **英文刊 `/en`**：保留 Bricolage Grotesque 的海报标题、Fraunces 斜体和 IBM Plex Mono 编号。两刊用各自语言写标题、简介和按钮，不强求逐行对应。
- **交互**：统一导航、键盘焦点与选中文字的对比度；移动端重新排布标题和插画，页面转场尊重系统的「减少动态效果」设置。

<p align="center">
  <img src="./docs/images/home-zh-mobile.webp" width="210" alt="390 px 中文手机封面：标题、花朵插画和入口按钮纵向排列">
  <img src="./docs/images/seven-sins-share-card.webp" width="320" alt="七宗罪与七美德的英文示例分享卡：粉色与荧光绿两栏并排展示十四个维度分数">
</p>
<p align="center"><sub>02 / 中文手机封面 · 03 / 七宗罪 × 七美德分享卡（示例）</sub></p>

<details>
<summary>展开英文刊桌面封面 / View the English cover</summary>

![MARGIN 英文首页：IDEAS DON’T STAY INSIDE THE LINES 与 Ink Bloom 插画并排](./docs/images/home-en-desktop.webp)

</details>

## 翻阅刊物

| 栏目 | 中文路径 | 这一页是什么 |
| --- | --- | --- |
| 封面 / Home | `/` | 本期刊首语、精选作品与页边便签 |
| 实验室 / Lab | `/lab` | 用海报和展签展示可试玩的原型 |
| 游乐场 / Playground | `/play` | 已发布、可完整体验的互动作品 |
| 灵感便签 / Idea Desk | `/ideas` | 收录短文、草稿和未成形想法的公告板 |
| 关于 / About | `/about` | MARGIN 的创作宣言 |

英文路径加 `/en` 前缀，例如 `/en/lab`。从导航切换语言会留在对应页面，也会保留查询参数和页内锚点。直接打开中文或英文链接时，以链接指定的语言为准；只有从 `/edition` 进入时，才会按上一次手动选择打开对应封面，未选择过则打开中文封面。

## 互动作品

### 01 / 差一点博物馆 · The Museum of Almost

一间收藏「差一点发生」的博物馆。走进平面展厅，打开四件展品，读那些没有发生、却留了下来的故事。**实验室原型** · `/lab/museum-of-almost`

### 02 / 词语游乐场 · Word Playground

三个随机词，60 秒，一个小故事。界面支持中英文，**两刊当前都使用英文词汇和英文匹配规则**。**实验室原型** · `/lab/word-playground`

### 03 / 七宗罪 × 七美德 · Seven Deadly Sins × Seven Virtues

56 道题，约 10–12 分钟。报告呈现 **14 个独立维度、28 个行为子维度和 7 组二维配对**。罪性与美德不互相抵消，同一组的两侧可以同时高分或低分。中英文共用评分，在同一浏览器中切换语言可以继续作答或查看同一份结果。

结果可复制为摘要，也可导出 **1080 × 1350 PNG** 分享卡；二者均不包含逐题答案。这是一件用于娱乐和自我反思的互动作品，**不是心理诊断或经过验证的量表**。**已发布** · `/play/seven-sins-seven-virtues`

<details>
<summary>查看评分与本地存档说明</summary>

- 两刊使用同一份[题目 ID 和子维度定义](./src/experiments/seven-sins/question-bank.ts)。每个子维度的两题按题目方向计分，归一化为 0–100 并取整；同一维度的两个子维度等权平均，再取整。
- 配对图保留两个原始分数，不以分差分类。单轴以低于 40 为低、65 及以上为高；任一轴落在中间区间时，报告呈现中间状态。
- 作答进度、出题顺序和最近结果保存在当前浏览器。V1 答卷不迁移、不重新计分；如果有已完成的 V1 结果，仍可单独查看旧摘要。
- [评分与本地存档测试](./tests/seven-sins.test.mjs)覆盖子维度计分、独立性、配对坐标、宏观类型划分和版本隔离。

</details>

### 04 / 记忆翻牌 · Memory Match

每次翻两张，找出相同图案。简单 8 张、普通 12 张、困难 20 张；记录本局用时、步数和配对进度。**实验室原型** · `/lab/memory-match` · `/en/lab/memory-match`

### 05 / 不存在的档案馆 · The Archive

调查《最后一卷录音带》：走访白塔广播站、访谈四位当事人，把证据连接起来，再提交结案报告。进度保存在当前浏览器，可手动导入和导出。**实验室原型** · `/lab/the-archive` · `/en/lab/the-archive`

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
| `npm run test:seven-sins` | 运行评分与存档测试 |
| `npm run test:memory-match` | 运行翻牌、配对、计时与重置测试 |
| `npm run test:the-archive` | 运行案件解锁、证据关联、评分与存档测试 |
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

## 图形与字体

[原创 SVG 图形](./public/images/margin-v3/)和[本地字体与 OFL 许可](./src/app/fonts/)随项目保存。当前站点界面不依赖 WebGL；早期 Dream Bin 实验的第三方模型来源和许可另见[素材署名](./public/assets/3d/dream-bin/credits.txt)。
