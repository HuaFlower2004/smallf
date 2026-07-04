# MOOC-Radar 学生掉队风险分析平台（前端）

基于 **React 18 + TypeScript + Tailwind CSS + ECharts + AntV G6** 的桌面端教育数据分析系统。

## 启动

```bash
cd frontend
npm install
npm run dev      # 开发服务器 http://localhost:5173
npm run build    # 生产构建到 dist/
```

> 依赖：React 18、react-router-dom 6、echarts 5、@antv/g6 4、Tailwind 3。

## 五个页面

| 路由 | 页面 | 关键内容 |
|------|------|----------|
| `/` | Dashboard | 4 KPI 卡片、风险类型环形图、关键发现、SHAP 特征重要性条形图、反事实风险热力图、Phase 0→3 数据流程、高风险学生快览 |
| `/students` | 学生管理 | 风险类型 Tab 筛选、题集下拉、学号/姓名搜索、可排序表格、风险标签、风险分进度条、分页 + 每页数量 |
| `/students/:id` | 学生详情 | 基本信息 + 整体风险分、六维行为雷达图、近8周趋势、TOP 风险因素（SHAP 局部归因）、掉队题集、学习建议、干预时间轴、推荐练习题 |
| `/knowledge-graph` | 知识图谱 | G6 力导向网络、蓝（普通）/橙（薄弱）节点、搜索定位、缩放、拖拽、节点详情、视图重置 |
| `/reports` | 报告中心 | 左目录 + 右正文双栏，5 份正式报告（Task 3b/4b/6/7/8），含模型指标表、关键发现、代码示例 |

## 设计系统

- **深海军蓝顶部导航** `#102A43`
- **亮蓝色主色** `#1E66F0`
- **暖白色背景** `#FAF8F3`
- **白色圆角卡片** + 浅阴影 + 细边框
- **企业级数据风格**：无夸张渐变 / 霓虹 / 玻璃拟态
- 极淡的知识图谱节点纹理（点阵）
- 全局 Hover 状态（卡片、表格行、按钮、标签、导航项）
- 响应式适配 1440px – 1920px 桌面屏

## 目录结构

```
src/
├── main.tsx               # 入口（BrowserRouter）
├── App.tsx                # 路由表
├── index.css             # Tailwind + 设计系统组件类
├── layouts/MainLayout.tsx # 顶部导航 + Outlet + 页脚
├── components/            # Card / KpiCard / EChart / Pagination / PageHeader / chartTheme
├── data/mock.ts          # 全部模拟数据（学生、题集、SHAP、知识图谱、报告等）
└── pages/                # Dashboard / Students / StudentDetail / KnowledgeGraph / Reports
```

## 数据来源说明

模拟数据与后端管线字段保持一致：
- 学生行为特征为 **leakage-safe**（仅行为维度，不含 `is_correct` 衍生）
- 标签为 **problem-set-conditioned dropout**（题集内正确率后 27%）
- 模型指标对应 `phase2-task4b` 的 XGBoost / LightGBM 对比

如需接入真实后端，将 `src/data/mock.ts` 的导出替换为 `/api/*` 请求即可，组件无需改动。
