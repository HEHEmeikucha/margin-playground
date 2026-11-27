# 路由与页面

中文版入口在 [`src/app/(zh)/`](../../../src/app/%28zh%29/)，英文版在 [`src/app/en/`](../../../src/app/en/)。`(zh)` 和 `(studio)` 是路由组，不出现在 URL。

| 中文 | 英文 | 职责与代码入口 |
| --- | --- | --- |
| `/` | `/en` | [中文封面](../../../src/app/%28zh%29/page.tsx)、[英文封面](../../../src/app/en/page.tsx)：刊首语、精选作品、灵感入口 |
| `/lab` | `/en/lab` | [Lab 目录](../../../src/components/studio/lab-page.tsx)：原型展签及入口 |
| `/lab/[slug]` | `/en/lab/[slug]` | [共用详情](../../../src/components/edition-experiment.tsx)：当前 slug 为 `museum-of-almost`、`word-playground`、`memory-match`、`the-archive`、`logic-grid`、`shadow-theatre`、`rule-breaker` |
| `/play` | `/en/play` | [游乐场目录](../../../src/components/studio/playground-page.tsx)：已发布作品和空态 |
| `/play/[slug]` | `/en/play/[slug]` | [共用详情](../../../src/components/edition-experiment.tsx)：当前 slug 为 `seven-sins-seven-virtues`、`2048` |
| `/ideas` | `/en/ideas` | [灵感便签](../../../src/components/studio/ideas-page.tsx)：公开创意 |
| `/about` | `/en/about` | [关于](../../../src/components/studio/about-page.tsx)：刊物宣言 |

## 导航、异常和元数据

- 封面与栏目各自排版；栏目共用 [StudioShell](../../../src/components/studio-shell.tsx)。随机入口只从符合[发布资格](PRODUCT_SPECIFICATION.md#作品状态和发现规则)的作品中抽取。
- [语言切换组件](../../../src/components/edition.tsx)在普通点击时保留对应路径、查询字符串、页内锚点，并记录 `margin-edition`。给定 URL 决定当前语言，不受旧偏好覆盖。独立 [GET `/edition`](../../../src/app/edition/route.ts) 才读取 Cookie：英文跳 `/en`，其他跳 `/`，为 `307` 且不缓存、不索引。
- 未知路径走相应语言的兜底；详情按栏目检查 slug，未知或状态不匹配时调用 `notFound()`。例如 `/play/word-playground`、`/en/lab/seven-sins-seven-virtues` 都不是有效详情。
- [本地化工具](../../../src/lib/locale.ts)负责对应路径、canonical 和语言替代链接；[文档布局](../../../src/app/edition-document.tsx)设置 `html lang` 和元数据基准地址。改变 slug 前 MUST 评估既有分享链接、对应语言及档案锚点；兼容方案须另行确认。
- 《不存在的档案馆》的简报、工作台和结案报告都留在同一个 Lab 详情 URL。原 `/play/the-archive` 和 `/en/play/the-archive` 按栏目门禁返回 404；两刊同源时仍共用原浏览器存档，见[作品规格](../features/THE_ARCHIVE.md)。
- [逻辑推理格](../features/LOGIC_GRID.md)的案件卡、练习、工作台和结果都在同一个 Lab 详情 URL 内；刷新或切刊会重置本局，Play 入口仍为无效路径。
- [影子剧场](../features/SHADOW_THEATRE.md)的单关、双幕与验幕结果都在同一 Lab 详情 URL 内；刷新或切刊会重置摆位，两刊 Play 详情均为无效路径。
- [规则之外](../../rule-breaker/CASE_001.md)的关卡、规则观察器和重开均在同一 Lab 详情 URL 内；刷新或切刊会重置本局，两刊 Play 详情均返回 404。
- 双刊 `/preview/rule-breaker` 及其 `/study` 子页是[开发预览](../../rule-breaker/CASE_001.md#开发预览)，不进入公开导航；生产模式下四条路径均返回 404。
