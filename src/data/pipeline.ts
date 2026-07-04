export interface PipelineFigure {
  filename: string
  label: string
  sourceDir: string
}

export interface PipelineNode {
  id: string
  phase: string
  title: string
  desc: string
  out: string
  status: 'done' | 'running'
  records: string
  figures: PipelineFigure[]
}

export const pipelineNodes: PipelineNode[] = [
  {
    id: 'phase0-clean',
    phase: 'Phase 0',
    title: '数据清洗',
    desc: '解析 problem.json / student-problem JSON Lines，过滤短序列、无效记录、异常时间戳，关联 Bloom 认知层级和概念元数据',
    out: 'interactions.parquet',
    status: 'done',
    records: '2.1M 条',
    figures: [],
  },
  {
    id: 'phase1-behavior',
    phase: 'Phase 1',
    title: '学生行为画像',
    desc: '构建 leakage-safe 纯行为特征（活跃密度、时间节律、认知覆盖、概念广度），K-Means 聚类识别 4 类学习行为模式',
    out: 'student_behavior_profile',
    status: 'done',
    records: '3,847 人',
    figures: [
      { filename: 'student_practice_count_distribution.png', label: '练习次数分布', sourceDir: 'phase1-task1' },
      { filename: 'student_active_days_distribution.png', label: '活跃天数分布', sourceDir: 'phase1-task1' },
      { filename: 'student_avg_attempts_distribution.png', label: '平均尝试次数分布', sourceDir: 'phase1-task1' },
      { filename: 'activity_decay_curve.png', label: '活跃衰减曲线', sourceDir: 'phase1-task1' },
      { filename: 'bloom_practice_distribution.png', label: 'Bloom 认知层级练习分布', sourceDir: 'phase1-task1' },
      { filename: 'feature_correlation_heatmap.png', label: '特征相关性热力图', sourceDir: 'phase1-task1' },
      { filename: 'behavior_cluster_k_selection.png', label: '聚类 K 值选择', sourceDir: 'phase1-task1' },
      { filename: 'behavior_cluster_radar.png', label: '行为分群雷达图', sourceDir: 'phase1-task1' },
      { filename: 'behavior_cluster_pca_scatter.png', label: 'PCA 二维投影散点图', sourceDir: 'phase1-task1' },
    ],
  },
  {
    id: 'phase1-quality',
    phase: 'Phase 1',
    title: '题目质量分析',
    desc: '计算难度（1−正确率）、区分度（高/低分组正确率差）、点双列相关，标注杀手题/送分题/无效题/负区分题',
    out: 'problem_profile',
    status: 'done',
    records: '1,284 题',
    figures: [
      { filename: 'problem_difficulty_distribution.png', label: '题目难度分布', sourceDir: 'phase1-task2' },
      { filename: 'difficulty_discrimination_scatter.png', label: '难度×区分度散点图', sourceDir: 'phase1-task2' },
      { filename: 'bloom_difficulty_boxplot.png', label: 'Bloom 认知层级难度箱线图', sourceDir: 'phase1-task2' },
      { filename: 'bloom_difficulty_bar.png', label: 'Bloom 各层级平均难度柱状图', sourceDir: 'phase1-task2' },
    ],
  },
  {
    id: 'phase2-label',
    phase: 'Phase 2',
    title: '掉队概念定义',
    desc: '将题目分配到 6 个题集，按题集内正确率后 27% 定义掉队标签，输出学生行为×题集掉队热力图',
    out: 'problemset_label',
    status: 'done',
    records: '12,496 条',
    figures: [
      { filename: 'problemset_dropout_overall.png', label: '各题集整体掉队率', sourceDir: 'phase2-task3b' },
      { filename: 'student_type_problemset_heatmap.png', label: '行为类型×题集 掉队率热力图', sourceDir: 'phase2-task3b' },
    ],
  },
  {
    id: 'phase2-model',
    phase: 'Phase 2',
    title: '掉队风险建模',
    desc: 'XGBoost / LightGBM 按学生分组交叉验证，SHAP 归因分析，特征族消融实验，早期预警窗口扫描，反事实风险矩阵',
    out: 'risk_model',
    status: 'done',
    records: 'AUC 0.891',
    figures: [
      { filename: 'model_comparison.png', label: '多模型对比', sourceDir: 'phase2-task4b' },
      { filename: 'feature_importance_top15.png', label: 'SHAP 特征重要性 Top-15', sourceDir: 'phase2-task4b' },
      { filename: 'counterfactual_heatmap.png', label: '反事实风险热力图', sourceDir: 'phase2-task4b' },
      { filename: 'ablation_study.png', label: '消融研究', sourceDir: 'phase2-task4b' },
      { filename: 'early_warning.png', label: '早期预警曲线', sourceDir: 'phase2-task4b' },
    ],
  },
  {
    id: 'phase3-diagnosis',
    phase: 'Phase 3',
    title: '诊断与干预',
    desc: '高风险学生诊断报告、Top-3 风险因素归因、个性化学习建议、分级干预方案、知识点推荐题目',
    out: 'diagnosis + advice + interventions',
    status: 'done',
    records: '5 份报告',
    figures: [],
  },
]

/**
 * 向后兼容旧 pipeline 格式（Dashboard PipelineSummary 使用）
 * 只导出 phase / title / desc / out / status / records 字段
 */
export const pipeline = pipelineNodes.map(({ phase, title, desc, out, status, records }) => ({
  phase,
  title,
  desc,
  out,
  status,
  records,
}))
