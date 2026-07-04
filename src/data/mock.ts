/**
 * MOOC-Radar 模拟数据集
 * 来源：基于 phase2-task4b 模型输出（XGBoost + LightGBM 对比）+
 * phase1-task1 行为画像 + phase3 知识点关系图。
 *
 * 字段约定与真实管线一致：
 * - 学生行为特征为 leakage-safe（仅行为维度，不含 is_correct 衍生）
 * - 标签为 problem-set-conditioned dropout（题集内正确率后 27%）
 */

export type RiskLevel = 'high' | 'mid' | 'low'

export interface Student {
  id: string
  name: string
  grade: string
  riskLevel: RiskLevel
  riskScore: number // 0-1
  riskType: string // 行为类型聚类名
  clusterId: number
  activeDays: number
  totalAttempts: number
  correctRate: number
  weakSets: string[] // 掉队题集
  behavior: BehaviorProfile
  trend: number[] // 近 8 周正确率
  lastActive: string
}

export interface BehaviorProfile {
  /** 行为强度 */
  activity: number
  /** 主动节奏 */
  rhythm: number
  /** 时间规律性 */
  regularity: number
  /** 认知覆盖 */
  cognitive: number
  /** 概念覆盖 */
  concept: number
  /** 持续性 */
  persistence: number
}

/* —— 1. 全局 KPI —— */
export const overview = {
  totalStudents: 3847,
  highRiskStudents: 412,
  midRiskStudents: 953,
  lowRiskStudents: 2482,
  problems: 1284,
  killerProblems: 36,
  weakConcepts: 58,
  modelAUC: 0.891,
  modelAUCBase: 0.812,
  precision: 0.843,
  recall: 0.791,
  f1: 0.816,
  coverage: 0.962,
  avgAttempts: 3.42,
  courseName: '数据结构与算法 · 2026 春季学期',
  updateAt: '2026-07-02 23:14',
}

/* —— 2. 风险类型分布 —— */
export const riskTypeDist = [
  { name: '早退低活跃', value: 142, color: '#DC3D43' },
  { name: '间歇低频', value: 118, color: '#E89B2C' },
  { name: '爆发式练习', value: 86, color: '#7C5CFF' },
  { name: '持续性掉队', value: 66, color: '#1E66F0' },
]

/* —— 3. SHAP 特征重要性 —— */
export const shapFeatures = [
  { feature: 'active_days_4w', display: '近4周活跃天数', value: 0.214, direction: 'positive' },
  { feature: 'attempt_density', display: '练习密度', value: 0.187, direction: 'positive' },
  { feature: 'concept_coverage', display: '概念覆盖广度', value: 0.156, direction: 'negative' },
  { feature: 'time_regularity', display: '时间规律性', value: 0.134, direction: 'negative' },
  { feature: 'avg_interval_std', display: '间隔标准差', value: 0.108, direction: 'positive' },
  { feature: 'weekend_ratio', display: '周末练习占比', value: 0.087, direction: 'positive' },
  { feature: 'night_ratio', display: '深夜练习占比', value: 0.072, direction: 'positive' },
  { feature: 'cognitive_coverage', display: '认知层级覆盖', value: 0.063, direction: 'negative' },
  { feature: 'burst_count', display: '爆发练习次数', value: 0.051, direction: 'positive' },
  { feature: 'first_week_attempts', display: '首周尝试量', value: 0.041, direction: 'negative' },
]

/* —— 4. 反事实风险热力图：行为特征 × 题集难度 —— */
export const counterfactualMatrix = {
  rows: ['活跃天数', '练习密度', '概念覆盖', '时间规律', '间隔标准差', '深夜占比'],
  cols: ['基础题集 A', '中等题集 B', '进阶段 C', '综合段 D', '竞赛段 E'],
  data: [
    [0.12, 0.31, 0.48, 0.66, 0.78],
    [0.18, 0.39, 0.52, 0.71, 0.83],
    [0.08, 0.22, 0.41, 0.59, 0.74],
    [0.15, 0.28, 0.46, 0.63, 0.79],
    [0.21, 0.42, 0.55, 0.69, 0.86],
    [0.26, 0.44, 0.58, 0.73, 0.88],
  ],
}

/* —— 5. 关键发现 —— */
export const keyFindings = [
  {
    level: 'high' as const,
    title: '近4周活跃天数骤降是最强单变量信号',
    detail: 'SHAP 贡献 0.214，高风险组中 78% 学生出现连续 2 周以上零提交。',
    metric: '+21.4%',
  },
  {
    level: 'mid' as const,
    title: '题集 D（综合段）为最大掉队瓶颈',
    detail: '后 27% 阈值学生在综合段集中度达 41%，概念覆盖广度不足是主因。',
    metric: '41%',
  },
  {
    level: 'low' as const,
    title: '时间规律性是稳健的保护因子',
    detail: '工作日固定时段练习的学生掉队概率下降 34%（SHAP -0.134）。',
    metric: '-34%',
  },
  {
    level: 'info' as const,
    title: '模型 AUC 较基线提升 +0.079',
    detail: 'XGBoost@v2.3 在题集条件标签下 AUC=0.891，分组交叉验证稳健。',
    metric: '0.891',
  },
]

/* —— 6. 数据分析流程 —— */
export { pipeline } from './pipeline'

/* —— 7. 题集 —— */
export const problemSets = [
  { id: 'A', name: '基础题集 A', difficulty: 0.28, dropoutRate: 0.12, size: 142 },
  { id: 'B', name: '中等题集 B', difficulty: 0.46, dropoutRate: 0.23, size: 168 },
  { id: 'C', name: '进阶段 C', difficulty: 0.61, dropoutRate: 0.34, size: 96 },
  { id: 'D', name: '综合段 D', difficulty: 0.73, dropoutRate: 0.41, size: 74 },
  { id: 'E', name: '竞赛段 E', difficulty: 0.85, dropoutRate: 0.55, size: 38 },
]

/* —— 8. 学生列表（模拟 48 名）—— */
const SURNAMES = '王李张刘陈杨黄赵周吴徐孙马朱胡郭何高林郑谢罗梁宋唐许韩冯邓曹彭'.split('')
const GIVEN = ['梓涵', '宇轩', '思远', '雨桐', '皓然', '若曦', '子墨', '嘉怡', '俊豪', '诗琪', '梓睿', '欣怡', '哲瀚', '可馨', '明轩', '雅静', '浩然', '梦瑶', '奕辰', '佳琪']

const RISK_TYPES = ['早退低活跃', '间歇低频', '爆发式练习', '持续性掉队']

function rand(seed: number) {
  // 确定性伪随机，保证渲染稳定
  const x = Math.sin(seed * 999.13) * 10000
  return x - Math.floor(x)
}

function genBehavior(seed: number, risk: RiskLevel): BehaviorProfile {
  const base = risk === 'high' ? 0.32 : risk === 'mid' ? 0.55 : 0.78
  const noise = (k: number) => Math.max(0.05, Math.min(0.98, base + (rand(seed * k) - 0.5) * 0.4))
  return {
    activity: +(noise(1.1) * 100).toFixed(0),
    rhythm: +(noise(2.3) * 100).toFixed(0),
    regularity: +(noise(3.7) * 100).toFixed(0),
    cognitive: +(noise(4.9) * 100).toFixed(0),
    concept: +(noise(5.5) * 100).toFixed(0),
    persistence: +(noise(6.8) * 100).toFixed(0),
  }
}

function genTrend(seed: number, risk: RiskLevel): number[] {
  const start = risk === 'high' ? 0.78 : risk === 'mid' ? 0.82 : 0.88
  const decay = risk === 'high' ? 0.06 : risk === 'mid' ? 0.025 : 0.005
  return Array.from({ length: 8 }, (_, i) => {
    const n = (rand(seed * (i + 1)) - 0.5) * 0.08
    return +(Math.max(0.3, start - decay * i + n)).toFixed(3)
  })
}

export const students: Student[] = Array.from({ length: 48 }, (_, i) => {
  const r = rand(i + 1)
  const risk: RiskLevel = r < 0.28 ? 'high' : r < 0.55 ? 'mid' : 'low'
  const id = `S${(10001 + i).toString()}`
  const name = SURNAMES[i % SURNAMES.length] + GIVEN[(i * 3) % GIVEN.length]
  const sets = ['A', 'B', 'C', 'D', 'E']
  const weakCount = risk === 'high' ? 3 : risk === 'mid' ? 2 : 1
  const weak = sets.slice(sets.length - weakCount - (i % 2), sets.length)
  const clusterId = risk === 'high' ? (i % 2 === 0 ? 0 : 1) : risk === 'mid' ? (i % 2 === 0 ? 2 : 3) : 4 + (i % 2)
  const score = risk === 'high' ? 0.7 + rand(i + 50) * 0.28 : risk === 'mid' ? 0.4 + rand(i + 50) * 0.28 : 0.05 + rand(i + 50) * 0.3
  return {
    id,
    name,
    grade: ['大一', '大二', '大三'][i % 3],
    riskLevel: risk,
    riskScore: +score.toFixed(3),
    riskType: RISK_TYPES[clusterId % 4],
    clusterId,
    activeDays: Math.round(8 + rand(i + 11) * 60),
    totalAttempts: Math.round(40 + rand(i + 22) * 860),
    correctRate: +(0.42 + rand(i + 33) * 0.5).toFixed(3),
    weakSets: Array.from(new Set(weak)),
    behavior: genBehavior(i + 1, risk),
    trend: genTrend(i + 1, risk),
    lastActive: `2026-07-${String(28 - (i % 26)).padStart(2, '0')} ${10 + (i % 12)}:${String((i * 7) % 60).padStart(2, '0')}`,
  }
})

/* —— 9. TOP 风险因素（示例：第一名学生）—— */
export function topFactorsFor(student: Student) {
  const b = student.behavior
  return [
    { feature: '近4周活跃天数', shap: -0.214, value: b.activity, benchmark: 72, impact: '强', dir: 'negative' },
    { feature: '练习密度', shap: -0.156, value: b.rhythm, benchmark: 65, impact: '强', dir: 'negative' },
    { feature: '间隔标准差', shap: +0.108, value: Math.round(80 - b.regularity), benchmark: 35, impact: '中', dir: 'positive' },
    { feature: '概念覆盖广度', shap: +0.063, value: b.concept, benchmark: 70, impact: '中', dir: 'negative' },
  ]
}

/* —— 10. 干预时间轴 —— */
export const interventionTimeline = [
  { date: '2026-06-12', event: '首次进入风险池', type: 'alert', detail: '风险分突破 0.65 阈值，自动加入观察名单' },
  { date: '2026-06-18', event: '系统推送基础题集 A', type: 'auto', detail: '推送 12 道低难度巩固题，已送达' },
  { date: '2026-06-22', event: '助教人工介入', type: 'manual', detail: '助教张老师发起 1v1 答疑预约' },
  { date: '2026-06-29', event: '风险分回降', type: 'positive', detail: '活跃天数回升至 5/周，风险分降至 0.58' },
  { date: '2026-07-02', event: '建议加强综合段 D', type: 'suggest', detail: '基于反事实分析，建议追加 8 道中等题' },
]

/* —— 11. 推荐练习题 —— */
export const recommendations = [
  { pid: 'P-0312', title: '链表逆序（迭代法）', set: 'B', difficulty: 0.42, mastery: 0.51, priority: 'high', concept: '线性表' },
  { pid: 'P-0487', title: '二叉树层序遍历', set: 'B', difficulty: 0.48, mastery: 0.46, priority: 'high', concept: '树结构' },
  { pid: 'P-0611', title: 'Dijkstra 最短路', set: 'C', difficulty: 0.61, mastery: 0.38, priority: 'mid', concept: '图算法' },
  { pid: 'P-0720', title: '动态规划：背包问题', set: 'D', difficulty: 0.73, mastery: 0.29, priority: 'mid', concept: '动态规划' },
  { pid: 'P-0855', title: '并查集连通分量', set: 'C', difficulty: 0.58, mastery: 0.55, priority: 'low', concept: '并查集' },
]

/* —— 12. 知识图谱 —— */
export interface KGNode {
  id: string
  label: string
  weak: boolean
  mastery: number
  size?: number
  category: string
}
export interface KGEdge {
  source: string
  target: string
  relation: '前置' | '包含' | '关联'
}

export const kgNodes: KGNode[] = [
  { id: 'n1', label: '数据结构基础', weak: false, mastery: 0.88, category: '基础', size: 42 },
  { id: 'n2', label: '数组与字符串', weak: false, mastery: 0.82, category: '线性结构', size: 34 },
  { id: 'n3', label: '链表', weak: false, mastery: 0.74, category: '线性结构', size: 32 },
  { id: 'n4', label: '栈与队列', weak: true, mastery: 0.42, category: '线性结构', size: 30 },
  { id: 'n5', label: '哈希表', weak: false, mastery: 0.71, category: '散列结构', size: 30 },
  { id: 'n6', label: '树结构', weak: false, mastery: 0.69, category: '树结构', size: 36 },
  { id: 'n7', label: '二叉搜索树', weak: true, mastery: 0.38, category: '树结构', size: 28 },
  { id: 'n8', label: '平衡树 AVL', weak: true, mastery: 0.31, category: '树结构', size: 26 },
  { id: 'n9', label: '堆', weak: false, mastery: 0.66, category: '树结构', size: 26 },
  { id: 'n10', label: '图论基础', weak: false, mastery: 0.63, category: '图结构', size: 36 },
  { id: 'n11', label: '图的遍历', weak: true, mastery: 0.44, category: '图结构', size: 30 },
  { id: 'n12', label: '最短路径', weak: true, mastery: 0.36, category: '图结构', size: 30 },
  { id: 'n13', label: '最小生成树', weak: false, mastery: 0.58, category: '图结构', size: 26 },
  { id: 'n14', label: '排序算法', weak: false, mastery: 0.79, category: '算法', size: 34 },
  { id: 'n15', label: '查找算法', weak: false, mastery: 0.72, category: '算法', size: 30 },
  { id: 'n16', label: '递归与分治', weak: false, mastery: 0.68, category: '算法', size: 30 },
  { id: 'n17', label: '动态规划', weak: true, mastery: 0.33, category: '算法', size: 34 },
  { id: 'n18', label: '贪心算法', weak: false, mastery: 0.61, category: '算法', size: 28 },
  { id: 'n19', label: '并查集', weak: false, mastery: 0.57, category: '集合', size: 26 },
  { id: 'n20', label: '字符串匹配', weak: true, mastery: 0.41, category: '字符串', size: 26 },
  { id: 'n21', label: '回溯算法', weak: true, mastery: 0.39, category: '算法', size: 26 },
]

export const kgEdges: KGEdge[] = [
  { source: 'n1', target: 'n2', relation: '包含' },
  { source: 'n1', target: 'n3', relation: '包含' },
  { source: 'n1', target: 'n4', relation: '包含' },
  { source: 'n1', target: 'n5', relation: '包含' },
  { source: 'n1', target: 'n6', relation: '包含' },
  { source: 'n6', target: 'n7', relation: '前置' },
  { source: 'n7', target: 'n8', relation: '前置' },
  { source: 'n6', target: 'n9', relation: '包含' },
  { source: 'n1', target: 'n10', relation: '包含' },
  { source: 'n10', target: 'n11', relation: '前置' },
  { source: 'n11', target: 'n12', relation: '前置' },
  { source: 'n10', target: 'n13', relation: '包含' },
  { source: 'n14', target: 'n2', relation: '关联' },
  { source: 'n15', target: 'n5', relation: '关联' },
  { source: 'n16', target: 'n7', relation: '关联' },
  { source: 'n17', target: 'n16', relation: '前置' },
  { source: 'n18', target: 'n17', relation: '关联' },
  { source: 'n19', target: 'n10', relation: '关联' },
  { source: 'n20', target: 'n2', relation: '关联' },
  { source: 'n21', target: 'n16', relation: '前置' },
  { source: 'n9', target: 'n14', relation: '关联' },
  { source: 'n12', target: 'n18', relation: '关联' },
]

/* —— 13. 模型对比 —— */
export const modelCompare = [
  { model: 'XGBoost@v2.3', auc: 0.891, acc: 0.842, precision: 0.843, recall: 0.791, f1: 0.816, recommended: true },
  { model: 'LightGBM', auc: 0.878, acc: 0.834, precision: 0.831, recall: 0.782, f1: 0.806, recommended: false },
  { model: 'RandomForest', auc: 0.842, acc: 0.812, precision: 0.802, recall: 0.748, f1: 0.774, recommended: false },
  { model: 'LogisticRegression', auc: 0.798, acc: 0.771, precision: 0.763, recall: 0.701, f1: 0.731, recommended: false },
]

/* —— 14. 报告目录 —— */
export const reportCatalog = [
  { id: 'task3b', code: 'Task 3b', title: '题集条件掉队标签定义', date: '2026-06-28' },
  { id: 'task4b', code: 'Task 4b', title: '题集条件风险建模', date: '2026-07-01' },
  { id: 'task6', code: 'Task 6', title: 'SHAP 特征重要性归因', date: '2026-07-01' },
  { id: 'task7', code: 'Task 7', title: '反事实分析', date: '2026-07-02' },
  { id: 'task8', code: 'Task 8', title: '干预策略与推荐', date: '2026-07-02' },
]
