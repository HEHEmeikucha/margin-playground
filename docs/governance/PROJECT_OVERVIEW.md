# MARGIN 项目概览

MARGIN 是一本可以进去玩的独立数字创意刊物。封面帮助读者发现作品，实验室展示尚在打磨的原型，游乐场收录可完整体验的作品，灵感便签为还没有答案的念头留出位置。读者可以只翻阅，也可以写一个小故事、逛展或做一次自我反思。内容和视觉表达是主体；它不是个人简历、通用 AI 工作台、私有内容管理后台或心理诊断服务。

## 当前与未来

- **当前实现**：中文刊与英文刊各有封面，共用栏目结构；现有七件 Lab 原型和两件站内已发布作品，另有公开灵感便签。详见[产品规格](product/PRODUCT_SPECIFICATION.md)。
- **已确定边界**：内容随代码和 Git 管理，不要求管理员后台；两刊可独立编辑文案与封面，但同一作品的关键业务规则应一致。见[决策记录](decisions/ARCHITECTURE_DECISIONS.md)。
- **未来规划**：Cursor Universe、Story Machine、真实 AI 服务和生产运营条件见[路线图](../../ROADMAP.md)。不据此断言功能已经上线；存档、服务端和部署只按经核实的现状描述。
- **待确认**：正式域名、CI/预览环境、部署责任与回退流程。作品的 `published` 只代表站内可发现，不代表互联网发布。

## 按任务找文档

| 需要回答的问题 | 入口 |
| --- | --- |
| Agent 能做什么，何时要确认？ | [仓库开发约束](../../AGENTS.md) |
| 读者怎样发现作品？发布态是什么？ | [产品规格](product/PRODUCT_SPECIFICATION.md) |
| URL、双刊对应、404 在哪里实现？ | [路由与页面](product/ROUTES_AND_PAGES.md) |
| 样式用哪一层变量？组件从哪里复用？ | [设计系统](product/DESIGN_SYSTEM.md) |
| 模块、数据流、存档和运行条件是什么？ | [技术架构](engineering/TECHNICAL_ARCHITECTURE.md) |
| 某件作品的交互和边界是什么？ | [功能规格索引](features/FEATURE_INDEX.md) |
| 如何实施、验收和维护？ | [开发工作流](engineering/DEVELOPMENT_WORKFLOW.md) · [质量保证](engineering/QUALITY_ASSURANCE.md) |
| 为什么做出这些选择？ | [决策记录](decisions/ARCHITECTURE_DECISIONS.md) |

## 文档放在哪里

治理正文集中在 `docs/governance/`：产品行为、路由和设计放 `product/`，架构、工作流和验收放 `engineering/`，单个作品放 `features/`，需要保留原因和取舍的决定放 `decisions/`。新增内容先补进对应文档；只有职责独立时才新建文件，并在本页或[功能规格索引](features/FEATURE_INDEX.md)挂上入口。

根目录的 [AGENTS.md](../../AGENTS.md) 和 [Copilot 指令](../../.github/copilot-instructions.md) 保留在工具识别的位置，引用治理正文，不复制产品规格。截图仍在 [docs/images/](../images/)。

[README](../../README.md) 面向项目读者和初次启动；[工作树](../../TASKS.md) 保留阶段任务和历史验收。涉及当前行为时先对照实现和测试；与文档冲突时记录差异，不自行重写产品决策。
