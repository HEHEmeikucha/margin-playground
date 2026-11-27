# 差一点博物馆

**当前：Lab 原型，可试玩。** 为想短暂探索的读者提供一个关于「差一点发生」的平面展厅。不需要安装组件、注册账号或进入 3D 场景。入口：`/lab/museum-of-almost`、`/en/lab/museum-of-almost`。

## 流程与交互

1. 初始展签显示馆藏介绍，平面导览与文字索引提供相同的四件展品。
2. 任选展品后，选中按钮同步显示 `aria-pressed`，展签更新为该展品的标题和叙事，焦点移到展签标题。重复选择同一展品会重新聚焦标题。
3. 点击「回到展厅」或在展厅内按 `Esc` 清除选择并恢复到触发展品选择的按钮。刷新或离开不保存选择。

## 数据与边界

- [展品数据](../../../src/components/experiments/museum/exhibits.ts)定义 `clock`、`letter`、`bottle`、`stone` 四个 ID、双语展签与叙事；[展厅组件](../../../src/components/experiments/museum/museum-of-almost.tsx)保存 `selected` 和焦点引用。
- 没有远程加载、访客输入、搜索或存档；无选择时显示馆藏介绍，不是报错。现有 [3D 场景](../../../src/components/experiments/museum/museum-scene.tsx)不属于当前入口行为。

## 验收

- 两刊分别用平面按钮和索引打开四件展品；同 ID 显示正确的本地化文本，选中状态一致。
- Tab 和 Enter 可操作；从两种入口选择后，分别验证 `Esc` 和返回按钮恢复到原触发点。窄屏仍能到达全部展品与返回按钮。
- 直接刷新恢复初始展厅；仍为 `in-progress` 时，正式 Play 详情不能访问。
