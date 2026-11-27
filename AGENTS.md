<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# MARGIN 仓库开发约束

## 开工前

- MUST 查看 `git status --short`，辨认并保留已有修改。若同一位置的未提交变更与任务冲突，先暂停确认；MUST NOT 擅自覆盖、暂存、还原用户的工作，或重写 Git 历史。
- MUST 从[项目概览](docs/governance/PROJECT_OVERVIEW.md)进入相关规格，核对实现、测试和本次验收条件。路线图是方向，工作树是历史记录；都不能替代当前实现。若现状与已确认规格冲突，报告差异，不自行选择新的行为。
- MUST 在修改前明确影响范围和非目标。旧问题记入交付说明，不借机重构；遇到需求范围或行为歧义，先确认。

## 实施边界

- MUST 遵循邻近的 TypeScript、命名、样式和中英文文案组织方式；优先复用现有组件、Token 和规则函数。新增作品沿用「元数据 → Registry → 共用详情」机制，详见[技术架构](docs/governance/engineering/TECHNICAL_ARCHITECTURE.md)。
- 未经明确批准，MUST NOT 改动全局配色、字体、布局或公共交互约定，也不得改变作品发布资格、评分公式、阈值、题目映射和存档兼容行为。实验允许有局部辨识度，不能反向重写站点外壳。详见[设计系统](docs/governance/product/DESIGN_SYSTEM.md)和[功能索引](docs/governance/features/FEATURE_INDEX.md)。
- 未经明确批准，MUST NOT 接入外部服务、引入访客数据采集、改动部署环境或执行生产发布。MUST NOT 将凭证写入仓库或客户端。

## 验收与文档同步

- MUST 按[质量保证](docs/governance/engineering/QUALITY_ASSURANCE.md)执行与风险相称的检查，报告实际通过、失败和未运行项。涉及共享 UI、规则或路由时，不能只凭一刊或一条成功路径判定完成。
- MUST 随改动同步对应文档：新增或删除页面/核心功能、调整发布或评分规则、修改全局 Token 或公共组件约定、改变架构/数据流/持久化、改变开发/测试/部署流程。内容必须与实际交付一致，不把计划标为已实现。
- MUST 在交付中说明更新了哪些文档、哪些变化无需同步及原因、还有哪些内容待确认。执行步骤见[开发工作流](docs/governance/engineering/DEVELOPMENT_WORKFLOW.md)。
