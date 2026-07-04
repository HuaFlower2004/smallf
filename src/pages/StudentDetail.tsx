import { useMemo, useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import EChart from '../components/EChart'
import type { EChartsOption } from 'echarts'
import { PALETTE, TOOLTIP, AXIS_LINE, SPLIT_LINE } from '../components/chartTheme'
import { fetchStudentDetail } from '../services/api'
import type {
  ApiStudentDetail,
  ApiBehaviorProfile,
  ApiRiskFactor,
  ApiProblemsetLabel,
  ApiInterventionPlanItem,
  ApiRecommendation,
  ApiLearningAdvice,
} from '../types/api'

// ── 严重度颜色 ──
const SEVERITY_COLORS: Record<string, string> = {
  '高': '#DC3D43',
  '中': '#E89B2C',
  '低': '#3AAE67',
}

const BASELINE_RADAR = [55, 50, 50, 60, 50]

export default function StudentDetail() {
  const { id } = useParams()
  const [detail, setDetail] = useState<ApiStudentDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      setError('缺少学生 ID')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    fetchStudentDetail(id).then((data) => {
      if (!data) {
        setError('未找到该学生')
        setDetail(null)
      } else {
        setDetail(data)
      }
      setLoading(false)
    })
  }, [id])

  if (loading) {
    return (
      <div className="px-7 py-6 max-w-[1920px] mx-auto">
        <PageHeader
          title="学生诊断"
          description="加载中..."
          breadcrumb={['首页', '学生管理']}
        />
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <svg className="animate-spin h-8 w-8 text-brand-500" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" opacity="0.25" />
              <path d="M12 2a10 10 0 019.95 9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="text-ink-400 text-[13px]">正在加载学生诊断数据...</span>
          </div>
        </div>
      </div>
    )
  }

  if (error || !detail) {
    return (
      <div className="px-7 py-6 max-w-[1920px] mx-auto">
        <PageHeader
          title="学生诊断"
          description={error || '数据加载失败'}
          breadcrumb={['首页', '学生管理']}
          actions={
            <Link to="/students" className="btn-ghost">
              <BackIcon /> 返回列表
            </Link>
          }
        />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-[40px] text-ink-300 mb-2">!</div>
            <div className="text-[15px] text-ink-500">{error || '无法获取学生数据'}</div>
            <Link to="/students" className="inline-block mt-4 text-brand-500 hover:underline text-[13px]">
              返回学生列表
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const { diagnosis, profile, cluster, risk_factors, learning_advice, intervention_plan, recommendations, problemset_labels } = detail
  const severityColor = (diagnosis && SEVERITY_COLORS[diagnosis.risk_severity]) || PALETTE.ink
  const isHighSeverity = diagnosis?.risk_severity === '高'

  // ── 掉队题集 ──
  const droppedSets = (problemset_labels || []).filter((ps) => ps.dropped_on_set === 1)

  // ── Top-3 风险因素 ──
  const topFactors = (risk_factors || []).filter((f) => f.rank <= 3).sort((a, b) => a.rank - b.rank)

  return (
    <div className="px-7 py-6 max-w-[1920px] mx-auto">
      <PageHeader
        title={`${detail.user_id} · 学生诊断`}
        description={`学号 ${detail.user_id} · ${cluster?.cluster_name || ''} · ${diagnosis?.risk_type || ''}`}
        breadcrumb={['首页', '学生管理', detail.user_id]}
        actions={
          <Link to="/students" className="btn-ghost">
            <BackIcon /> 返回列表
          </Link>
        }
      />

      {/* 顶部信息条 */}
      <div className="grid grid-cols-12 gap-4">
        {/* 基本信息 + 风险诊断 */}
        <div className="col-span-4">
          <Card title="基本信息" subtitle="画像摘要与整体风险">
            <div className="flex items-center gap-4 pb-4 border-b border-line">
              <div
                className="w-16 h-16 rounded-2xl flex items-center justify-center text-[20px] font-semibold"
                style={{
                  backgroundColor: isHighSeverity ? 'rgba(220,61,67,0.12)' : `${severityColor}18`,
                  color: severityColor,
                }}
              >
                {cluster?.cluster_name ? cluster.cluster_name.slice(0, 2) : detail.user_id.slice(0, 2).toUpperCase()}
              </div>
              <div className="flex-1">
                <div className="text-[18px] font-semibold text-ink-900">{detail.user_id}</div>
                <div className="text-[12.5px] text-ink-400 font-mono mt-0.5">{detail.user_id}</div>
                <div className="mt-2 flex items-center gap-2">
                  <SeverityTag severity={diagnosis?.risk_severity || ''} />
                  {diagnosis?.risk_type && <span className="tag-neutral">{diagnosis.risk_type}</span>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-3 mt-4">
              <InfoItem label="行为类型" value={cluster?.cluster_name || '未知'} />
              <InfoItem label="掉队题集数" value={`${diagnosis?.n_high_risk_sets ?? 0} 个`} />
              <InfoItem label="活跃天数" value={profile ? `${profile.active_days} 天` : '--'} />
              <InfoItem label="累计尝试" value={profile ? `${profile.total_attempts} 次` : '--'} />
              <InfoItem label="主风险题集" value={diagnosis?.primary_problem_set_id || '--'} />
              <InfoItem label="主题集正确率" value={diagnosis?.primary_correct_rate_on_set != null ? `${(diagnosis.primary_correct_rate_on_set * 100).toFixed(1)}%` : '--'} accent={
                diagnosis && diagnosis.primary_correct_rate_on_set < 0.5 ? 'high' : undefined
              } />
            </div>

            {/* 反事实风险 */}
            <div className="mt-5 pt-4 border-t border-line">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12.5px] text-ink-500 font-medium">反事实预测风险</span>
                <span
                  className="text-[20px] font-semibold tabular-nums"
                  style={{ color: (diagnosis?.max_counterfactual_risk ?? 0) > 0.65 ? PALETTE.high : (diagnosis?.max_counterfactual_risk ?? 0) > 0.4 ? PALETTE.mid : PALETTE.low }}
                >
                  {diagnosis?.max_counterfactual_risk != null ? `${(diagnosis.max_counterfactual_risk * 100).toFixed(1)}%` : '--'}
                </span>
              </div>
              <div className="h-2 rounded-full bg-warm-200 overflow-hidden relative">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${((diagnosis?.max_counterfactual_risk ?? 0) * 100)}%`,
                    background: `linear-gradient(90deg, ${PALETTE.low}, ${PALETTE.mid}, ${PALETTE.high})`,
                  }}
                />
                <div
                  className="absolute top-0 h-full w-0.5 bg-navy-700"
                  style={{ left: '65%' }}
                />
              </div>
              <div className="flex justify-between text-[10.5px] text-ink-400 mt-1">
                <span>低风险</span>
                <span>阈值 0.65</span>
                <span>高风险</span>
              </div>
            </div>

            {/* 诊断摘要 */}
            {diagnosis?.diagnosis_summary && (
              <div className="mt-4 p-3 rounded-lg bg-brand-50/60 border border-brand-100">
                <div className="text-[11px] font-semibold text-ink-600 mb-1">诊断摘要</div>
                <div className="text-[12px] text-ink-700 leading-relaxed">{diagnosis.diagnosis_summary}</div>
              </div>
            )}
          </Card>
        </div>

        {/* 行为雷达 */}
        <div className="col-span-5">
          <Card title="五维行为画像" subtitle="leakage-safe 行为特征 · 灰线为同群基准">
            <BehaviorRadar profile={profile} />
          </Card>
        </div>

        {/* 题集正确率一览 */}
        <div className="col-span-3">
          <Card title="各题集正确率" subtitle="problemset_labels 聚合">
            <ProblemsetCorrectnessBar labels={problemset_labels || []} />
          </Card>
        </div>
      </div>

      {/* 第二行：Top-3 风险因素 + 掉队题集 */}
      <div className="grid grid-cols-12 gap-4 mt-4">
        <div className="col-span-7">
          <Card title="Top-3 风险因素" subtitle="基于 SHAP 局部归因（学生级）">
            <div className="space-y-3">
              {topFactors.length === 0 && (
                <div className="text-[13px] text-ink-400 text-center py-6">暂无风险因素数据</div>
              )}
              {topFactors.map((f) => (
                <RiskFactorCard key={f.rank} factor={f} />
              ))}
            </div>
          </Card>
        </div>

        <div className="col-span-5">
          <Card title="掉队题集" subtitle="后 27% 阈值的题集">
            <div className="space-y-2.5">
              {droppedSets.length === 0 && (
                <div className="text-[13px] text-ink-400 text-center py-6">该学生暂无掉队题集</div>
              )}
              {droppedSets.map((ps) => (
                <DroppedSetCard key={ps.problem_set_id} label={ps} />
              ))}
            </div>
            {/* 学习建议 */}
            {(learning_advice || []).length > 0 && (
              <div className="mt-4 pt-3 border-t border-line">
                <LearningAdviceSection advices={learning_advice!} />
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* 第三行：干预计划 + 推荐题目 */}
      <div className="grid grid-cols-12 gap-4 mt-4">
        <div className="col-span-7">
          <Card title="干预计划" subtitle="基于风险类型匹配的干预策略映射">
            {(intervention_plan || []).length === 0 ? (
              <div className="text-[13px] text-ink-400 text-center py-6">暂无干预计划</div>
            ) : (
              <InterventionPlanList plans={intervention_plan!} />
            )}
          </Card>
        </div>
        <div className="col-span-5">
          <Card
            title="推荐练习题"
            subtitle="基于薄弱知识点自适应推送"
            bodyClassName="!p-0"
          >
            {(recommendations || []).length === 0 ? (
              <div className="text-[13px] text-ink-400 text-center py-8">暂无推荐题目</div>
            ) : (
              <RecommendTable items={recommendations!.slice(0, 5)} />
            )}
          </Card>
        </div>
      </div>
    </div>
  )
}

/* ============ 图表 ============ */

function BehaviorRadar({ profile }: { profile: ApiBehaviorProfile | null }) {
  // 将原始值归一化到 [0, 100] 以便与基线对比
  // 实际数据范围：实践频次 0~183, 技能覆盖 1~118, 概念覆盖 3~379, 认知覆盖 1~6, 高阶占比 0~1
  const maxes = [200, 120, 400, 6, 1]
  const rawValues = profile
    ? [
        profile.practice_frequency ?? 0,
        profile.skill_coverage ?? 0,
        profile.concept_coverage ?? 0,
        profile.cognitive_coverage ?? 0,
        profile.high_order_share ?? 0,
      ]
    : [0, 0, 0, 0, 0]
  const normalizedValues = rawValues.map((v, i) => (v / maxes[i]) * 100)

  const option = useMemo<EChartsOption>(
    () => ({
      tooltip: {
        ...TOOLTIP,
        trigger: 'item',
        formatter: (p: any) => {
          if (p.name === '同群基准') return `${p.name}<br/>同群均值（基线参考）`
          const dims = ['练习频次', '技能覆盖', '概念覆盖', '认知覆盖', '高阶占比']
          const units = ['次/天', '种', '个', 'Bloom 层级', '占比']
          const i = p.dataIndex ?? p.dimensionIndex
          const raw = rawValues[i]
          return `${p.name}<br/>${dims[i]}: <b>${typeof raw === 'number' ? raw.toFixed(2) : raw}</b> ${units[i]}<br/>归一化: ${(raw / maxes[i] * 100).toFixed(1)} / 100`
        },
      },
      radar: {
        indicator: [
          { name: '练习频次\n（次/天）', max: 100 },
          { name: '技能覆盖\n（种）', max: 100 },
          { name: '概念覆盖\n（个）', max: 100 },
          { name: '认知覆盖\n（Bloom 1–6）', max: 100 },
          { name: '高阶占比\n（Bloom ≥3）', max: 100 },
        ],
        center: ['50%', '52%'],
        radius: '68%',
        splitNumber: 4,
        axisName: { color: PALETTE.ink, fontSize: 12 },
        splitLine: { lineStyle: { color: PALETTE.line } },
        splitArea: { areaStyle: { color: ['#fff', '#FAF8F3'] } },
        axisLine: { lineStyle: { color: PALETTE.line } },
      },
      series: [
        {
          type: 'radar',
          symbolSize: 5,
          data: [
            {
              value: BASELINE_RADAR,
              name: '同群基准',
              lineStyle: { color: PALETTE.ink, type: 'dashed', width: 1.5 },
              itemStyle: { color: PALETTE.ink },
              areaStyle: { color: 'rgba(90, 107, 130, 0.08)' },
            },
            {
              value: normalizedValues,
              name: '当前学生',
              lineStyle: { color: PALETTE.brand, width: 2.5 },
              itemStyle: { color: PALETTE.brand },
              areaStyle: { color: 'rgba(30, 102, 240, 0.22)' },
            },
          ],
        },
      ],
    }),
    [normalizedValues],
  )
  return <EChart option={option} style={{ height: 320 }} />
}

function ProblemsetCorrectnessBar({ labels }: { labels: ApiProblemsetLabel[] }) {
  const sorted = [...labels].sort((a, b) => a.correct_rate_on_set - b.correct_rate_on_set)
  const names = sorted.map((ps) => ps.problem_set_name || ps.problem_set_id)
  const vals = sorted.map((ps) => +(ps.correct_rate_on_set * 100).toFixed(1))
  const droppedFlags = sorted.map((ps) => ps.dropped_on_set === 1)

  const option = useMemo<EChartsOption>(
    () => ({
      tooltip: {
        ...TOOLTIP,
        trigger: 'axis',
        formatter: (p: any) => {
          const item = p[0]
          const idx = item.dataIndex
          const flag = droppedFlags[idx] ? ' [掉队]' : ''
          return `${names[idx]}${flag}<br/>正确率：<b>${vals[idx]}%</b>`
        },
      },
      grid: { left: 8, right: 20, top: 8, bottom: 80 },
      xAxis: {
        type: 'category',
        data: names,
        axisLine: AXIS_LINE,
        axisLabel: { color: PALETTE.ink, fontSize: 10, rotate: 35, interval: 0, overflow: 'truncate', width: 80 },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        min: 0,
        max: 100,
        axisLine: AXIS_LINE,
        splitLine: SPLIT_LINE,
        axisLabel: { color: PALETTE.ink, fontSize: 10, formatter: '{value}%' },
      },
      series: [
        {
          type: 'bar',
          data: vals.map((v, i) => ({
            value: v,
            itemStyle: {
              color: droppedFlags[i] ? PALETTE.high : PALETTE.brandLight,
              borderRadius: [3, 3, 0, 0],
            },
          })),
          barWidth: '60%',
        },
      ],
    }),
    [names, vals, droppedFlags],
  )
  return <EChart option={option} style={{ height: 240 }} />
}

/* ============ 子组件 ============ */

function RiskFactorCard({ factor }: { factor: ApiRiskFactor }) {
  const isBelow = factor.factor_value < factor.reference_value
  const rankColors = ['bg-risk-high text-white', 'bg-risk-mid text-white', 'bg-ink-300 text-white']

  return (
    <div className="rounded-lg border border-line p-3.5 hover:border-brand-300 hover:shadow-cardHover transition-all">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold ${rankColors[factor.rank - 1] || rankColors[2]}`}>
            {factor.rank}
          </span>
          <span className="text-[13.5px] font-medium text-ink-900">{factor.factor_name}</span>
          <span className="tag-info">题集 {factor.problem_set_id}</span>
        </div>
        <span className={`text-[11.5px] font-medium ${isBelow ? 'text-risk-high' : 'text-risk-low'}`}>
          {isBelow ? '低于' : '高于'}基准
        </span>
      </div>
      {/* 学生值 vs 基准 */}
      <div className="mt-2.5 flex items-center gap-3">
        <div className="flex-1">
          <div className="flex justify-between text-[11px] text-ink-400 mb-1">
            <span>当前 {factor.factor_value.toFixed(3)}</span>
            <span>基准 {factor.reference_value.toFixed(3)}</span>
          </div>
          <div className="relative h-2 rounded-full bg-warm-200">
            <div
              className="absolute h-full rounded-full"
              style={{
                left: 0,
                width: `${Math.min(100, (factor.factor_value / Math.max(factor.reference_value, factor.factor_value)) * 100)}%`,
                background: isBelow ? PALETTE.high : PALETTE.brand,
              }}
            />
            <div
              className="absolute top-1/2 -translate-y-1/2 w-0.5 h-3.5 bg-ink-700"
              style={{ left: `${(factor.reference_value / Math.max(factor.reference_value, factor.factor_value || 1)) * 100}%` }}
            />
          </div>
        </div>
        <span className="text-[11px] font-medium text-ink-500 w-16 text-right">{factor.direction}</span>
      </div>
      {factor.reason_text && (
        <div className="mt-1.5 text-[11.5px] text-ink-400 leading-relaxed">{factor.reason_text}</div>
      )}
    </div>
  )
}

function DroppedSetCard({ label }: { label: ApiProblemsetLabel }) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-lg border border-line hover:bg-warm-50 transition-colors">
      <div className="w-10 h-10 rounded-lg bg-risk-high/10 text-risk-high flex items-center justify-center text-[15px] font-bold">
        {label.problem_set_id.slice(0, 2).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-ink-900 truncate">{label.problem_set_name || label.problem_set_id}</div>
        <div className="text-[11.5px] text-ink-400 mt-0.5">
          作答 {label.n_attempts} 次
        </div>
      </div>
      <div className="text-right">
        <div className="text-[16px] font-semibold text-risk-high tabular-nums">
          {(label.correct_rate_on_set * 100).toFixed(0)}%
        </div>
        <div className="text-[10.5px] text-ink-400">正确率</div>
      </div>
    </div>
  )
}

function LearningAdviceSection({ advices }: { advices: ApiLearningAdvice[] }) {
  if (advices.length === 0) return null
  return (
    <div className="space-y-2">
      <div className="text-[12px] font-semibold text-ink-700 mb-1">学习建议</div>
      {advices.slice(0, 3).map((a, i) => (
        <div
          key={i}
          className="flex items-start gap-2 p-2.5 rounded-md bg-brand-50/60 border border-brand-100"
        >
          <span className="text-[14px] mt-0.5">
            {a.advice_type === '复习' ? '📖' : a.advice_type === '练习' ? '✏️' : '🎯'}
          </span>
          <div className="flex-1">
            <span className="text-[12px] text-ink-700 leading-relaxed">{a.advice_text}</span>
            {a.actionability && (
              <span className={`inline-block ml-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium ${
                a.actionability === '高' ? 'bg-risk-low/10 text-risk-low' : 'bg-warm-100 text-ink-500'
              }`}>
                {a.actionability}可执行
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

function InterventionPlanList({ plans }: { plans: ApiInterventionPlanItem[] }) {
  const colors: Record<string, string> = {
    now: PALETTE.high,
    future: PALETTE.brand,
  }
  const labels: Record<string, string> = {
    now: '立即',
    future: '后续',
  }

  const sorted = [...plans].sort((a, b) => (a.intervention_rank || 999) - (b.intervention_rank || 999))

  return (
    <div className="relative pl-6">
      <div className="absolute left-[9px] top-1 bottom-1 w-px bg-line" />
      {sorted.map((p, i) => {
        const color = colors[p.timing] || PALETTE.ink
        return (
          <div key={i} className="relative pb-5 last:pb-0">
            <div
              className="absolute -left-[22px] top-0.5 w-[18px] h-[18px] rounded-full border-[3px] border-white shadow-sm"
              style={{ background: color }}
            />
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] font-semibold text-ink-900">{p.action_name}</span>
              <span
                className="px-1.5 h-5 rounded text-[10.5px] font-medium"
                style={{ background: `${color}1A`, color }}
              >
                {labels[p.timing] || p.timing}
              </span>
              <span className="text-[10.5px] text-ink-400">{p.intervention_category}</span>
              {p.urgency === '高' && (
                <span className="tag-high text-[10px]">紧急</span>
              )}
            </div>
            <p className="text-[12.5px] text-ink-500 mt-1 leading-relaxed">{p.action_detail}</p>
          </div>
        )
      })}
    </div>
  )
}

function RecommendTable({ items }: { items: ApiRecommendation[] }) {
  return (
    <table className="w-full">
      <thead>
        <tr>
          <th className="table-head-cell">题目</th>
          <th className="table-head-cell">题集</th>
          <th className="table-head-cell">难度</th>
          <th className="table-head-cell">区分度</th>
          <th className="table-head-cell">Bloom</th>
        </tr>
      </thead>
      <tbody>
        {items.map((r) => (
          <tr key={r.problem_id} className="hover:bg-brand-50/40 transition-colors group">
            <td className="table-cell">
              <div className="font-medium text-ink-900">{r.problem_id}</div>
              <div className="text-[11px] text-ink-400 font-mono mt-0.5 leading-tight">
                {r.concepts || r.recommendation_reason?.slice(0, 30) || ''}
              </div>
            </td>
            <td className="table-cell">
              <span className="tag-info">{r.problem_set_id}</span>
            </td>
            <td className="table-cell tabular-nums">{r.difficulty?.toFixed(2) ?? '--'}</td>
            <td className="table-cell tabular-nums">{r.discrimination?.toFixed(2) ?? '--'}</td>
            <td className="table-cell">
              <span className="tag-neutral">{r.cognitive_dimension ?? '--'}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/* ============ 辅助 ============ */

function InfoItem({ label, value, accent }: { label: string; value: string; accent?: 'high' }) {
  return (
    <div>
      <div className="text-[11.5px] text-ink-400">{label}</div>
      <div className={`text-[14px] font-medium mt-0.5 ${accent === 'high' ? 'text-risk-high' : 'text-ink-900'}`}>
        {value}
      </div>
    </div>
  )
}

function SeverityTag({ severity }: { severity: string }) {
  if (severity === '高') return <span className="tag-high">高风险</span>
  if (severity === '中') return <span className="tag-mid">中风险</span>
  if (severity === '低') return <span className="tag-low">低风险</span>
  return <span className="tag-neutral">未知</span>
}

function BackIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
      <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
