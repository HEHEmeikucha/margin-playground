# MARGIN 设计系统

本文记录现有实现，不是重新设计提案。MARGIN 的共同语言是独立刊物：暖纸与墨色、编号和细线、票签式按钮、海报式标题及硬边阴影。双刊封面有不同排版；栏目内页与实验也不要求复制封面布局。

## 共享 Token 与样式作用域

| Token | 当前值 | 视觉用途 |
| --- | --- | --- |
| `--margin-paper` / `--margin-ink` | `#f2ebdd` / `#24231f` | 暖纸、墨色基底 |
| `--margin-cobalt` / `--margin-lime` | `#3449d8` / `#d9f15b` | 封面主色、显眼入口和标记 |
| `--margin-lavender` / `--margin-tomato` / `--margin-pink` | `#bba6e8` / `#f05a3e` / `#f15ba5` | 作品识别、票签和交互状态 |
| `--margin-measure` / `--margin-gutter` | `1320px` / `clamp(16px, 4vw, 60px)` | 刊物版心和响应式页边 |
| `--margin-offset` | `4px 4px 0 var(--margin-ink)` | 硬偏移阴影基线，组件可沿用现有变体 |
| `--margin-feedback` / `--margin-turn` | `180ms` / `220ms` | 局部反馈、翻页节奏 |

[全局样式](../../../src/app/globals.css)同时定义 `--paper: #f3f0e9`、`--ink: #25231f`、`--max-content: 1248px` 等基础变量。核对作用域后再选用；不要让旧容器值、封面变量或 `--v3-*` 栏目别名互相覆盖。

| 作用域 | 排版与实现 |
| --- | --- |
| 文档基础 | [文档布局](../../../src/app/edition-document.tsx)加载 Instrument Serif、Geist、IBM Plex Mono；全局样式负责基础文本、跳到正文、焦点和选区 |
| 中文封面 | [cover.css](../../../src/app/%28zh%29/cover.css)：思源黑体负责大标题，思源宋体负责刊首阅读节奏；主要断点包括 `810px`、`620px` 和 `350px` |
| 英文封面 | [home.module.css](../../../src/components/home/home.module.css)：Bricolage Grotesque 海报标题、Fraunces 斜体、IBM Plex Mono 编号；主要断点包括 `1000px`、`760px` 和 `360px` |
| 栏目及详情 | [studio.module.css](../../../src/components/studio/studio.module.css)、[editorial.module.css](../../../src/components/studio/editorial.module.css)：栏目字体为 Bricolage Grotesque、Space Grotesk、Fraunces 和继承的等宽字体；栏目框架使用 1px 细线、2px 边框，栏目与档案分别有自己的断点 |
| 实验内部 | 复用栏目样式与排版原语；作品专属图形、报告光谱或展品版式留在各自 CSS Module，不能泄漏到其他页面 |

## 组件与状态

| 场景 | 复用入口与约定 |
| --- | --- |
| 站点导航 | [站点页眉](../../../src/components/site-header.tsx)、[页脚](../../../src/components/site-footer.tsx)、[导航样式](../../../src/components/masthead.module.css)：保留当前页标记、语言入口和小屏折叠菜单 |
| 按钮与文字链接 | [栏目样式](../../../src/components/studio/studio.module.css)的 `button`、`quiet`、`link`：主按钮为荧光绿票签，次按钮为纸色；可用按钮有 hover/focus/active 反馈，禁用状态使用虚线边框并移除阴影 |
| 作品卡片 | [作品卡片](../../../src/components/experiment-card.tsx)和[档案样式](../../../src/components/studio/editorial.module.css)：图案是封面主体，图中只保留与作品直接相关的图形或名称；目录编号和图版标签不进入封面。名称、简介、分类和状态放在图外；保留可见焦点，不仅凭颜色传达状态。刊物期号和作品内部需要辨识的案件、线索编号不受影响 |
| 输入和进度 | 沿用栏目 `field`；词语游戏使用带标签的 textarea，测试使用原生 radio、fieldset 和 progress。确认清除、重抽等现有交互是页内分组或面板，不据此规定全站通用 Modal、Tabs 或 Tooltip |
| 状态反馈与图形 | 优先复用[栏目原语](../../../src/components/studio/studio-ui.tsx)、[空态](../../../src/components/empty-state.tsx)与[印刷式标记](../../../src/components/home/home-marks.tsx)；装饰图形不能代替操作文字或错误反馈 |

## 修改与验收

1. MUST 先找目标页面已有变量和组件，优先在正确作用域内复用。
2. MUST 保留可见焦点、键盘路径、可读对比、`prefers-reduced-motion` 和已有的强制色处理。页间标题动效入口见 [site-motion.tsx](../../../src/components/site-motion.tsx)。
3. MUST NOT 自行添加全局颜色、字体、布局系统或替换公共组件状态。确需扩展时，先列出复用不足、影响两刊的范围与验收办法，再请维护者确认。
4. 对照[质量保证](../engineering/QUALITY_ASSURANCE.md)检查缩窄视口、长中英文文案、菜单、溢出、触控和交互状态。[封面截图和分享卡示例](../../images/)是参考，不代替当前运行结果。
