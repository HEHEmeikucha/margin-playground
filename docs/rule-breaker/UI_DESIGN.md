# MARGIN / 规则之外 · UI 设计与组件组织

本文说明「规则之外」CASE 001 的 Lab 单关原型，不包含拟议的教学关或正式题库。关卡规则与验收轨迹见 [CASE_001.md](./CASE_001.md)。

## 1. 设计原则

1. **用确认稿定义棋子，用 MARGIN 定义界面。** 保留 CASE 001 对照稿的裁切形状和同格摆位；试玩只显示当前棋盘。格内加浅墨灰虚线，棋盘四周不画外框。
2. **与 Lab 其他作品复用同一套样式。** 以「影子剧场」为对照，沿用 Studio 的详情标题、编号、状态签、操作按钮和交互配色。站点刊头、页脚和切刊保持原样。
3. **把规则变化说清楚，但不代替玩家解谜。** 同一个裁切轮廓从实心变成中空，表示墙还在、但不再挡路。规则观察器说明状态、影响数量和来源；高亮不提供走法。
4. **优先保留八列和词块可读性。** 窄屏减小棋盘两侧留白，不缩小触控按钮。放大文字需要更多宽度时，只让棋盘自身横向滚动。

## 2. 样式从哪里来

| 层级 | 入口 | 负责什么 |
| --- | --- | --- |
| 文档与全站基础 | [edition-document.tsx](../../src/app/edition-document.tsx)、[globals.css](../../src/app/globals.css) | 设置 `html lang`、加载基础本地字体；定义 `--margin-*` 调色板、全站基础色和尺寸，以及跳转正文、基础焦点等公共样式。 |
| 栏目视觉系统 | [studio-shell.tsx](../../src/components/studio-shell.tsx)、[studio.module.css](../../src/components/studio/studio.module.css)、[studio-fonts.ts](../../src/components/studio/studio-fonts.ts) | `StudioShell` 提供站点外壳和 `--v3-*` 别名。标题用 Bricolage Grotesque，正文、词卡、规则和按钮用 Space Grotesk，编号和快捷键用 IBM Plex Mono；中文缺失字形走系统后备字体。 |
| Lab 详情与局内操作 | [experiment-detail.tsx](../../src/components/experiment-detail.tsx)、[rule-breaker.tsx](../../src/components/experiments/rule-breaker/rule-breaker.tsx)、[rule-breaker.module.css](../../src/components/experiments/rule-breaker/rule-breaker.module.css) | 共用详情负责作品名、返回目录和原型状态，游戏组件负责关卡名、棋盘和局内操作。方向键用与「影子剧场」相同的 Lucide 箭头及无阴影步进按钮。 |
| 棋盘渲染 | [paper-board.tsx](../../src/components/experiments/rule-breaker/paper-board.tsx)、[paper-board.module.css](../../src/components/experiments/rule-breaker/paper-board.module.css) | CSS Grid 保留引擎坐标，使用确认稿的 SVG 路径绘制物体和词卡裁切。局部 CSS Module 负责取色、字号和状态高亮。 |
| Lab 封面 | [rule-breaker.svg](../../public/images/margin-v3/rule-breaker.svg)、[experiment-card.tsx](../../src/components/experiment-card.tsx) | 双刊共用一张 720×496 插图：以错位的番茄红词片呼应实心墙变为空心，亮绿星星从墙框中露出。插图沿用 MARGIN 色值，不含编号、标题或可读词片，不展示实际关卡或解法；作品名和原型状态留在图外。 |

取色使用 [Studio 栏目别名](../../src/components/studio/studio.module.css)及其引用的[全局变量](../../src/app/globals.css)，不修改共享样式。

### 调色板在试玩页里的具体用途

| 颜色 | 当前用途 |
| --- | --- |
| 暖纸 `--v3-paper` `#f2ebdd` / 墨色 `--v3-ink` `#24231f` | 正文、词卡和次级按钮用暖纸；棋盘用与「影子剧场」投影面相同的提亮暖纸。墙、印字和轮廓用墨色。 |
| 灰色 `--control-border`、`--dust` | 前者用于内部格线，后者用于词卡切边。 |
| 番茄红 `--v3-tomato` `#f05a3e` | MOTE 和碰撞反馈边标。 |
| 亮绿 `--v3-lime` `#d9f15b` | STAR、完成反馈、规则选中和重开确认。 |
| 钴蓝 `--v3-cobalt` / 粉色 `--v3-pink` | 钴蓝用于标题印记、焦点和棋盘检查高亮；粉色用于共享按钮的悬停／聚焦。 |

## 3. 组件与状态怎么配合

| 组件 | 样式与状态约定 |
| --- | --- |
| 棋盘与实体 | CSS Grid 决定位置，SVG 仅画内部横、竖虚线及棋子；不画外框，保留原有定位点。实体使用确认稿的裁切路径；同格墙在上、MOTE 或词卡在下，仍然是同一个单元格。 |
| 词卡 | 印字与两道裁切纸边；`IS` 沿用同一裁切外形但较窄。词块 ID 不随语言改变。点击规则后仅标记相关词卡和实体。 |
| 规则观察器 | 列表用细线分隔，状态附文字和适用实体数量；刚失效的条目显示删除线。选中项用 `aria-pressed` 和亮绿底色，棋盘用钴蓝描边标出来源。它显示现行与最近变动的规则，不是完整历史日志。 |
| 方向键、撤销、重做、重开 | 使用共享 `.button` + `.quiet` 的暖纸次级按钮。重开弹窗的确认按钮直接用 `.button` 的默认亮绿。用原生 `disabled` 表示不可用，不单靠灰色。 |
| 反馈与重开 | 棋盘下方的 `role="status"` 播报碰撞、规则形成或失效、撤销及完成。重开用原生 `<dialog>`，确认和取消复用主／次按钮。完成后普通移动停用，仍可撤销或重开。 |

棋盘位置、规则、属性和胜负由 [engine.ts](../../src/experiments/rule-breaker/engine.ts) 计算，[case-001.ts](../../src/experiments/rule-breaker/case-001.ts) 提供初态。React 把输入转换成动作，再将引擎结果映射到 `data-blocked`、`data-marked` 和可读文字。观察器的选中项只存在于界面，不写入引擎；CSS 不决定墙什么时候能通过。

## 4. 双语、响应式与维护

- 同一套组件接收 `locale`；[edition.tsx](../../src/components/edition.tsx) 负责切到对应语言路径。CASE 001 当前没有局内存档，切刊后会重新开始。不要为英文另写一套棋盘或改稳定词块 ID。
- 棋盘和局内关卡标题共用居中版心。作品标题和返回链接沿用 Lab 共用详情布局。操作区在棋盘下方，规则观察器排在操作区之后，按可用宽度从多列收为一列。小屏减小棋盘页边距；方向按钮保留至少 `44 × 44` 像素的触点。
- 棋盘可用 Tab 聚焦，可用键盘或屏幕按钮操作；棋盘有坐标与占用说明，实时变化另走状态区。共享 Studio 样式保留可见焦点，并处理 `prefers-reduced-motion`。这不等同于完成读屏或手机实机验收。
- 局内排版和操作改 [rule-breaker.module.css](../../src/components/experiments/rule-breaker/rule-breaker.module.css)，棋盘路径和取色改 [paper-board.tsx](../../src/components/experiments/rule-breaker/paper-board.tsx) 与 [paper-board.module.css](../../src/components/experiments/rule-breaker/paper-board.module.css)。不要为了修改实验而覆盖共享刊头和按钮原语。
- 开发环境的[独立试玩壳](../../src/components/experiments/rule-breaker/preview-page.tsx)和[棋盘视觉对照](../../src/components/experiments/rule-breaker/visual-study.tsx)共用关卡及引擎，不属于 Lab 详情。路由见 [CASE 001](./CASE_001.md#开发预览)。
- 界面验证至少覆盖两刊、`360px`、`390px`、`768px` 和 `1440px`，对照初态、破句、同格的棋盘；检查词卡溢出、键盘焦点、通关、撤销和重开。真人盲测与手机实机是独立验收。
