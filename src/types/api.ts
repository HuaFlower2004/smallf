/**
 * API 响应类型定义
 * 基于后端 real data 结构，对齐 data_loader.py 返回的字段
 */

// ── 总览 ──
export interface ApiSummary {
  total_students: number
  total_problems: number
  total_problem_sets: number
  total_high_risk_students: number
  total_mid_risk_students: number
  total_low_risk_students: number
  total_student_problemset_records: number
  total_high_risk_records: number
  model_auc: number
  model_name: string
}

// ── 风险分布 ──
export interface ApiRiskItem {
  risk_type: string
  count: number
  share: number
}

// ── 模型对比 ──
export interface ApiModelCompare {
  '模型': string
  [key: string]: string | number
}

// ── 特征重要性 ──
export interface ApiFeatureImportance {
  rank: number
  feature: string
  importance: number
}

// ── 反事实矩阵 ──
export interface ApiCounterfactualItem {
  cluster_name: string
  problem_set_id: string
  problem_set_name: string
  pred_dropout_prob: number
}

// ── 题集画像 ──
export interface ApiProblemSetProfile {
  problem_set_id: string
  problem_set_name: string
  [key: string]: unknown
}

// ── 干预策略 ──
export interface ApiInterventionStrategy {
  risk_type: string
  timing: string
  intervention_category: string
  action_name: string
  action_detail: string
  trigger_condition: string
  expected_effect: string
  system_executable: string
}

// ── 筛选选项 ──
export interface ApiFilterOptions {
  risk_types: string[]
  clusters: string[]
  problem_sets: string[]
  severities: string[]
}

// ── 学生列表项 ──
export interface ApiStudentItem {
  user_id: string
  cluster_name: string
  high_risk_problem_sets: string
  high_risk_problem_set_names: string
  n_high_risk_sets: number
  max_counterfactual_risk: number
  primary_problem_set_id: string
  primary_problem_set_name: string
  primary_correct_rate_on_set: number
  risk_type: string
  risk_severity: string
  diagnosis_summary: string
}

// ── 学生列表响应 ──
export interface ApiStudentsResponse {
  students: ApiStudentItem[]
  total: number
  page: number
  pages: number
}

// ── 学生详情 ──
export interface ApiStudentDetail {
  user_id: string
  diagnosis: ApiDiagnosis | null
  profile: ApiBehaviorProfile | null
  cluster: ApiClusterInfo | null
  risk_factors: ApiRiskFactor[]
  learning_advice: ApiLearningAdvice[]
  intervention_plan: ApiInterventionPlanItem[]
  recommendations: ApiRecommendation[]
  problemset_labels: ApiProblemsetLabel[]
}

export interface ApiDiagnosis {
  user_id: string
  cluster_name: string
  high_risk_problem_sets: string
  high_risk_problem_set_names: string
  n_high_risk_sets: number
  max_counterfactual_risk: number
  primary_problem_set_id: string
  primary_problem_set_name: string
  primary_correct_rate_on_set: number
  risk_type: string
  risk_severity: string
  diagnosis_summary: string
}

export interface ApiBehaviorProfile {
  user_id: string
  practice_frequency: number
  concept_coverage: number
  cognitive_coverage: number
  high_order_share: number
  skill_coverage: number
  active_days: number
  total_attempts: number
  avg_interval_hours: number
  interval_cv: number
  interval_std_hours: number
  interval_entropy: number
  avg_concepts_per_submission: number
  multi_attempt_ratio: number
  activity_decay_slope: number
  practice_count: number
  [key: string]: unknown
}

export interface ApiClusterInfo {
  user_id: string
  cluster_name: string
  [key: string]: unknown
}

export interface ApiRiskFactor {
  user_id: string
  problem_set_id: string
  rank: number
  factor_name: string
  factor_value: number
  reference_value: number
  direction: string
  reason_text: string
  evidence_source: string
}

export interface ApiLearningAdvice {
  user_id: string
  risk_type: string
  advice_rank: number
  advice_type: string
  advice_text: string
  linked_factor: string
  linked_problem_set_id: string
  actionability: string
}

export interface ApiInterventionPlanItem {
  user_id: string
  risk_type: string
  problem_set_id: string
  timing: string
  intervention_category: string
  action_name: string
  action_detail: string
  trigger_condition: string
  expected_effect: string
  system_executable: string
  linked_factor: string
  delivery_channel: string
  urgency: string
  intervention_rank: number
}

export interface ApiRecommendation {
  user_id: string
  risk_type: string
  recommendation_rank: number
  problem_id: string
  problem_set_id: string
  resource_role: string
  difficulty: number
  discrimination: number
  cognitive_dimension: number
  concepts: string
  recommendation_score: number
  recommendation_reason: string
  linked_risk_factor: string
}

export interface ApiProblemsetLabel {
  user_id: string
  problem_set_id: string
  problem_set_name: string
  n_attempts: number
  correct_rate_on_set: number
  is_sufficient: boolean
  dropout_threshold: number
  dropped_on_set: number
  performance_level: string
}

// ── 知识图谱 ──
export interface ApiGraphNode {
  id: string
  type: string
  label: string
  color?: string
  cluster?: string
  risk_type?: string
  bloom?: number
  difficulty?: number
}

export interface ApiGraphEdge {
  source: string
  target: string
  relation: string
}

export interface ApiKnowledgeGraph {
  nodes: ApiGraphNode[]
  edges: ApiGraphEdge[]
}

// ── 报告 ──
export interface ApiReportInfo {
  name: string
  path: string
  size: number
}

// ── 搜索 ──
export interface ApiSearchResult {
  students: ApiStudentItem[]
  problems: Record<string, unknown>[]
}
