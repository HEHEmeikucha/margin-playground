# 技术架构

## 技术和运行

Next.js App Router、React、严格模式 TypeScript；审计基线为 Next.js `16.4.6`、React `19.3.1`、TypeScript `7.0.2`。实际版本以 [package.json](../../../package.json) 和 [package-lock.json](../../../package-lock.json) 为准。CSS Modules 和全局 CSS 组织现有样式，[PostCSS](../../../postcss.config.mjs) 接入 Tailwind CSS。字体通过 `next/font/local` 本地加载。启动、构建和测试见[质量保证](QUALITY_ASSURANCE.md)。

Node.js 最低要求 `20.9+`，使用 npm 锁文件。无需 API Key 或数据库即可本地运行；生产构建的 canonical 与 `hreflang` 基准由 [`.env.example`](../../../.env.example) 所示的 `MARGIN_SITE_URL` 提供，未设置时使用本地地址。域名与生产运行环境待确认。

## 模块关系

| 层 | 入口 | 职责 |
| --- | --- | --- |
| 路由与文档布局 | [src/app](../../../src/app)、[edition-document.tsx](../../../src/app/edition-document.tsx) | 双刊入口、语言上下文、元数据、栏目与异常页面 |
| 内容与资格 | [src/data](../../../src/data)、[experiments.ts](../../../src/lib/experiments.ts) | 作品与灵感、slug 校验、目录资格与链接 |
| Registry 与详情 | [registry.ts](../../../src/experiments/registry.ts)、[edition-experiment.tsx](../../../src/components/edition-experiment.tsx)、[experiment-detail.tsx](../../../src/components/experiment-detail.tsx) | 将 slug 映射到受版本控制的 React 组件；Lab 与 Play 共享详情工厂并生成当前有效静态参数 |
| 互动逻辑 | [src/components/experiments](../../../src/components/experiments)、[src/experiments](../../../src/experiments) | 客户端交互及作品样式、写作和翻牌规则、测试规则与分享生成 |

## 状态、数据流和异常

- **刊物内容**：TypeScript 内容 → 按状态和 Registry 筛选 → 本地化元数据 → 目录或详情。封面在此基础上单独选编，不承担发布状态判定职责。
- **语言**：路径 → 文档布局与 `EditionProvider`；手动切刊写偏好 Cookie。已发现的服务端业务端点为 `/edition`，不接收答卷。
- **2048**：[独立 TypeScript 引擎](../../../src/experiments/2048/engine.ts)计算棋盘、计分、合并事件与胜负，并保留一个可撤销的局内快照。[客户端界面](../../../src/components/experiments/2048/game.tsx)将棋盘内的键盘或滑动转换为引擎操作；界面只维护局内状态及展示反馈。内存最高分及本局首次达成标记不随撤销回退。作品通过 Registry 接入双刊 Play 共用详情，不访问浏览器存储。
- **交互**：博物馆选择为组件内状态；词语游乐场由 reducer 和截止时间协调；记忆翻牌由 reducer 管理本局牌面和步数，用单调时钟计算耗时，两种游戏均不持久化。七宗罪测试按版本使用 `localStorage`，从答案还原报告。PNG 在浏览器 Canvas 生成。错误路径详见[功能规格](../features/FEATURE_INDEX.md)。
- **案件调查**：[档案馆内容与规则](../../../src/experiments/the-archive/)由客户端工作台调用。已访问地点、档案与访谈状态用于推导解锁；报告从封存答案和证据重算。本地持久化按案件隔离，并在恢复与 JSON 导入时验证版本和内容，不信任导入的分数。
- **逻辑推理格**：[纯规则](../../../src/experiments/logic-grid/engine.ts)从手动标记计算自动排除、正向传递和来源，答案检查只在玩家提交时读取[案件约束](../../../src/experiments/logic-grid/case-001.ts)。[客户端](../../../src/components/experiments/logic-grid/)只保存内存中的本局和练习状态；唯一解验证仅在 Node 测试中运行。
- **影子剧场**：[纯规则](../../../src/experiments/shadow-theatre/engine.ts)生成两幕的透视影形，从栅格化遮罩独立计算重合度。[客户端](../../../src/components/experiments/shadow-theatre/)用 SVG 显示同一组轮廓，不依赖 WebGL；摆位、拖动预览和历史只在内存中。
- **规则之外**：[引擎](../../../src/experiments/rule-breaker/engine.ts)用移动前的规则判定整步，移动后重新计算规则与胜负。[客户端](../../../src/components/experiments/rule-breaker/)渲染双语棋盘和规则观察器；撤销／重做历史仅在内存中，不读取参考解。
- **外部边界**：当前没有登录、数据库或真实 AI 接口。`three`、`@react-three/fiber` 及 Dream Bin 素材仍在仓库，不等于当前导航依赖 WebGL；清理前需验证引用和用途。
