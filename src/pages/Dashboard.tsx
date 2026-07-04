import { useMemo, useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import KpiCard from '../components/KpiCard'
import Card from '../components/Card'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import EChart from '../components/EChart'
import { PALETTE, TOOLTIP, AXIS_LINE, SPLIT_LINE } from '../components/chartTheme'
import { keyFindings, pipeline } from '../data/mock'
import {
  fetchSummary,
  fetchRiskDistribution,
  fetchModelComparison,
  fetchFeatureImportance,
  fetchCounterfactual,
} from '../services/api'
import type {
  ApiSummary,
  ApiRiskItem,
  ApiModelCompare,
  ApiFeatureImportance,
  ApiCounterfactualItem,
} from '../types/api'

// ── 风险类型 → 颜色映射（对齐后端实际风险类型） ──
const RISK_COLORS: Record<string, string> = {
  '高阶失分型': '#c0392b',
  '活跃衰减型': '#e67e22',
  '知识点断层型': '#2e7d32',
  '挣扎型': '#1565c0',
}

function getRiskColor(name: string): string {
  return RISK_COLORS[name] || PALETTE.ink
}

// ── 特征名英→中映射 ──
const FEATURE_NAME_MAP: Record<string, string> = {
  avg_interval_hours: '平均提交间隔 (h)',
  interval_cv: '间隔变异系数',
  interval_std_hours: '间隔标准差 (h)',
  avg_concepts_per_submission: '每次提交平均概念数',
  interval_entropy: '间隔熵',
  activity_decay_slope: '活跃衰减斜率',
  ix_coverage_div_diff: '交互覆盖×难度差异',
  bloom_2_share: 'Bloom 2 占比',
  avg_daily_practice: '日均练习量',
  practice_count: '练习总数',
  interval_count: '间隔次数',
  concept_practice_total: '概念练习总量',
  active_span_days: '活跃跨度 (天)',
  ix_freq_x_discrim: '交互频率×区分度',
  practice_frequency: '练习频率',
}

// ── 聚类名英文缩写→中文映射（后端实际值） ──
const CLUSTER_NAME_MAP: Record<string, string> = {
  '高投入稳健型': '高投入稳健型',
  '持续低活跃型': '持续低活跃型',
  '间歇低频型': '间歇低频型',
  '短期突击型': '短期突击型',
}

// ── 题集ID→中文名映射（对齐后端实际值） ──
const PROBLEM_SET_NAME_MAP: Record<string, string> = {
  all_non_sparse: '全体非稀疏',
  easy: '送分题集',
  normal: '普通题集',
  hard_top30: '高难题集\n(难度前30%)',
  high_bloom: '高阶认知题集\n(Bloom≥3)',
  killer: '杀手题集',
}

export default function Dashboard() {
  const [summary, setSummary] = useState<ApiSummary | null>(null)
  const [riskDistribution, setRiskDistribution] = useState<ApiRiskItem[]>([])
  const [modelComparison, setModelComparison] = useState<ApiModelCompare[]>([])
  const [featureImportance, setFeatureImportance] = useState<ApiFeatureImportance[]>([])
  const [counterfactualItems, setCounterfactualItems] = useState<ApiCounterfactualItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const [s, rd, mc, fi, cf] = await Promise.all([
          fetchSummary(),
          fetchRiskDistribution(),
          fetchModelComparison(),
          fetchFeatureImportance(),
          fetchCounterfactual(),
        ])
        if (s) setSummary(s)
        if (rd) setRiskDistribution(rd)
        if (mc) setModelComparison(mc)
        if (fi) setFeatureImportance(fi)
        if (cf) setCounterfactualItems(cf)
      } catch (e) {
        console.error('Dashboard 数据加载失败:', e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // 从 modelComparison 中提取最佳模型 AUC
  const bestModelAuc = summary?.model_auc ?? 0

  // 从 modelComparison 中提取最佳模型 AUC（仅用于确定最高柱）
  const aucValues = useMemo(() => {
    return modelComparison
      .map((m) => Number(m['AUC']))
      .filter((v) => !isNaN(v))
  }, [modelComparison])

  const totalStudents = summary?.total_students ?? 0
  const highRiskStudents = summary?.total_high_risk_students ?? 0
  const midRiskStudents = summary?.total_mid_risk_students ?? 0
  const lowRiskStudents = summary?.total_low_risk_students ?? 0

  const description = loading
    ? '加载中...'
    : `全量 ${totalStudents.toLocaleString()} 名学生风险态势`

  return (
    <div className="px-7 py-6 max-w-[1920px] mx-auto">
      <PageHeader
        title="总览 Dashboard"
        description={description}
        actions={null}
      />

      {/* KPI 行 */}
      <div className="grid grid-cols-4 gap-4">
        <KpiCard
          label="学生总数"
          value={totalStudents.toLocaleString()}
          unit="人"
          accent="brand"
          sub={summary ? `高风险 ${summary.total_high_risk_students} · 中风险 ${summary.total_mid_risk_students}` : ''}
          icon={<UsersIcon />}
        />
        <KpiCard
          label="高风险学生"
          value={highRiskStudents}
          unit="人"
          accent="high"
          trend={{
            value: totalStudents > 0 ? `${((highRiskStudents / totalStudents) * 100).toFixed(1)}%` : '0%',
            dir: 'down',
          }}
          sub={totalStudents > 0 ? `占比 ${((highRiskStudents / totalStudents) * 100).toFixed(1)}%` : ''}
          icon={<AlertIcon />}
        />
        <KpiCard
          label="识别问题数"
          value={(summary?.total_problems ?? 0).toLocaleString()}
          unit="道"
          accent="mid"
          sub={`共 ${summary?.total_problem_sets ?? 0} 个题集`}
          icon={<BugIcon />}
        />
        <KpiCard
          label="模型 AUC"
          value={bestModelAuc.toFixed(3)}
          accent="low"
          trend={{ value: `+${(bestModelAuc - 0.8).toFixed(3)}`, dir: 'up' }}
          sub={summary?.model_name ?? ''}
          icon={<ChartIcon />}
        />
      </div>

      {/* 第二行：风险环形图 + 关键发现 */}
      <div className="grid grid-cols-12 gap-4 mt-4">
        <div className="col-span-4">
          <Card title="风险类型分布" subtitle={`高风险池共 ${highRiskStudents} 人`}>
            <RiskDonut riskDistribution={riskDistribution} highRiskStudents={highRiskStudents} />
            <div className="mt-3 grid grid-cols-2 gap-2">
              {riskDistribution.map((r) => (
                <div
                  key={r.risk_type}
                  className="flex items-center justify-between px-2.5 py-1.5 rounded-md hover:bg-warm-100 transition-colors cursor-default"
                >
                  <span className="flex items-center gap-2 text-[12.5px] text-ink-700">
                    <span className="w-2.5 h-2.5 rounded-sm" style={{ background: getRiskColor(r.risk_type) }} />
                    {r.risk_type}
                  </span>
                  <span className="text-[12.5px] font-semibold text-ink-900">{r.count}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="col-span-8">
          <Card
            title="关键发现"
            subtitle="基于 SHAP 归因与题集条件分析"
            extra={<button className="btn-ghost h-7 px-2.5 text-[12px]">查看全部</button>}
          >
            <div className="grid grid-cols-2 gap-3">
              {keyFindings.map((f, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-line p-3.5 hover:border-brand-300 hover:shadow-cardHover transition-all cursor-default bg-warm-50/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className={`tag-${f.level === 'info' ? 'info' : f.level} mb-2`}>
                      {levelLabel(f.level)}
                    </span>
                    <span className="text-[18px] font-semibold text-ink-900">{f.metric}</span>
                  </div>
                  <h4 className="text-[13.5px] font-semibold text-ink-900 leading-snug">{f.title}</h4>
                  <p className="text-[12px] text-ink-500 mt-1.5 leading-relaxed">{f.detail}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>

      {/* 第三行：SHAP + 反事实热力图 */}
      <div className="grid grid-cols-12 gap-4 mt-4">
        <div className="col-span-7">
          <Card
            title="SHAP 特征重要性"
            subtitle="XGBoost@v2.3 全局平均绝对 SHAP 值"
            extra={
              <div className="flex items-center gap-1.5 text-[11.5px]">
                <LegendDot color={PALETTE.high} label="正向风险" />
                <LegendDot color={PALETTE.low} label="负向保护" />
              </div>
            }
          >
            <ShapChart featureImportance={featureImportance} />
          </Card>
        </div>
        <div className="col-span-5">
          <Card
            title="反事实风险热力图"
            subtitle="行为特征 × 题集难度 → 预测掉队概率"
          >
            <CounterfactualHeatmap counterfactualItems={counterfactualItems} />
          </Card>
        </div>
      </div>

      {/* 第四行：数据流程 */}
      <div className="mt-4">
        <Card
          title="数据分析流程"
          subtitle="Phase 0 → Phase 3 全链路状态"
          extra={<Link to="/pipeline" className="btn-ghost h-7 px-2.5 text-[12px]">查看完整流程 →</Link>}
        >
          <PipelineSummary />
        </Card>
      </div>

      {/* 快速入口 */}
      <div className="mt-4">
        <Card bodyClassName="!py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-[28px]">⚠️</span>
              <div>
                <div className="text-[14px] font-semibold text-ink-900">高风险学生需立即关注</div>
                <div className="text-[12px] text-ink-500 mt-0.5">
                  当前共有 <strong className="text-red-600">{highRiskStudents}</strong> 名高风险学生，建议尽快查看并采取干预措施
                </div>
              </div>
            </div>
            <Link to="/high-risk" className="btn-primary">
              查看全部高风险学生 →
            </Link>
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ============ 图表 ============ */

interface RiskDonutProps {
  riskDistribution: ApiRiskItem[]
  highRiskStudents: number
}

function RiskDonut({ riskDistribution, highRiskStudents }: RiskDonutProps) {
  const option = useMemo<EChartsOption>(
    () => ({
      tooltip: { ...TOOLTIP, trigger: 'item', formatter: '{b}: {c} ({d}%)' },
      legend: { show: false },
      series: [
        {
          type: 'pie',
          radius: ['58%', '82%'],
          center: ['50%', '50%'],
          avoidLabelOverlap: true,
          itemStyle: { borderColor: '#fff', borderWidth: 3, borderRadius: 4 },
          label: {
            show: true,
            position: 'center',
            formatter: () => `{a|${highRiskStudents}}\n{b|高风险}`,
            rich: {
              a: { fontSize: 26, fontWeight: 700, color: PALETTE.navy, lineHeight: 32 },
              b: { fontSize: 12, color: PALETTE.ink },
            },
          },
          emphasis: {
            scale: true,
            scaleSize: 6,
            label: { show: true },
            itemStyle: { shadowBlur: 16, shadowColor: 'rgba(0,0,0,0.12)' },
          },
          data: riskDistribution.map((r) => ({
            name: r.risk_type,
            value: r.count,
            itemStyle: { color: getRiskColor(r.risk_type) },
          })),
        },
      ],
    }),
    [riskDistribution, highRiskStudents],
  )
  return <EChart option={option} style={{ height: 200 }} />
}

interface ShapChartProps {
  featureImportance: ApiFeatureImportance[]
}

function PipelineSummary() {
  return (
    <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
      {pipeline.map((p, i) => (
        <div key={i} className="flex items-stretch shrink-0">
          <div
            className={`w-[170px] rounded-lg border p-3 transition-all hover:shadow-cardHover hover:-translate-y-0.5 cursor-default ${
              p.status === 'done'
                ? 'border-line bg-white'
                : 'border-brand-200 bg-brand-50/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold text-brand-600 tracking-wide uppercase shrink-0">
                {p.phase}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  p.status === 'done' ? 'bg-risk-low' : 'bg-brand-500 animate-pulse'
                }`}
              />
            </div>
            <h4 className="text-[13px] font-semibold text-ink-900 mt-1.5 truncate">{p.title}</h4>
            <p className="text-[11px] text-ink-500 mt-0.5 leading-snug line-clamp-2 h-8" title={p.desc}>
              {p.desc}
            </p>
            <div className="mt-2 pt-1.5 border-t border-line/70 flex items-center justify-between gap-1">
              <code className="text-[10px] text-ink-500 font-mono truncate max-w-[90px]" title={p.out}>
                {p.out}
              </code>
              <span className="text-[11px] font-semibold text-ink-700 shrink-0">{p.records}</span>
            </div>
          </div>
          {i < pipeline.length - 1 && (
            <div className="flex items-center px-0.5 text-ink-300 shrink-0">
              <ChevronIcon />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function ShapChart({ featureImportance }: ShapChartProps) {
  const data = useMemo(() => {
    return [...featureImportance]
      .sort((a, b) => a.importance - b.importance)
      .map((d) => ({
        display: FEATURE_NAME_MAP[d.feature] || d.feature,
        value: d.importance,
      }))
  }, [featureImportance])

  const option = useMemo<EChartsOption>(
    () => ({
      grid: { left: 110, right: 30, top: 8, bottom: 24 },
      tooltip: {
        ...TOOLTIP,
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        formatter: (p: any) =>
          `${p[0].name}<br/>SHAP 值：<b>${p[0].value}</b>`,
      },
      xAxis: {
        type: 'value',
        axisLine: AXIS_LINE,
        axisLabel: { color: PALETTE.ink, fontSize: 11 },
        splitLine: SPLIT_LINE,
      },
      yAxis: {
        type: 'category',
        data: data.map((d) => d.display),
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: PALETTE.ink, fontSize: 11.5 },
      },
      series: [
        {
          type: 'bar',
          data: data.map((d) => ({
            value: d.value,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
                { offset: 0, color: '#17456f' },
                { offset: 1, color: '#0f766e' },
              ]),
              borderRadius: [0, 4, 4, 0],
            },
          })),
          barWidth: 14,
          label: {
            show: true,
            position: 'right',
            formatter: '{c}',
            color: PALETTE.ink,
            fontSize: 11,
          },
        },
      ],
    }),
    [data],
  )
  return <EChart option={option} style={{ height: 350 }} />
}

interface CounterfactualHeatmapProps {
  counterfactualItems: ApiCounterfactualItem[]
}

function CounterfactualHeatmap({ counterfactualItems }: CounterfactualHeatmapProps) {
  const { rowLabels, colLabels, matrixData } = useMemo(() => {
    // 去重原始值
    const rowSet = new Set<string>()
    const colSet = new Set<string>()
    counterfactualItems.forEach((item) => {
      rowSet.add(item.cluster_name)
      colSet.add(item.problem_set_id)
    })
    const rowArr = Array.from(rowSet)
    const colArr = Array.from(colSet)

    // col order: all_non_sparse, easy, normal, hard_top30, high_bloom, killer
    const colOrder = ['all_non_sparse', 'easy', 'normal', 'hard_top30', 'high_bloom', 'killer']
    colArr.sort((a, b) => colOrder.indexOf(a) - colOrder.indexOf(b))

    // 行按中文映射后排序
    const rowLabels = rowArr.map((r) => CLUSTER_NAME_MAP[r] || r)
    const colLabels = colArr.map((c) => PROBLEM_SET_NAME_MAP[c] || c)

    const matrix: number[][] = rowArr.map(() => colArr.map(() => 0))
    const lookup = new Map<string, number>()
    counterfactualItems.forEach((item) => {
      const key = `${item.cluster_name}|${item.problem_set_id}`
      lookup.set(key, item.pred_dropout_prob)
    })
    rowArr.forEach((r, i) => {
      colArr.forEach((c, j) => {
        matrix[i][j] = lookup.get(`${r}|${c}`) ?? 0
      })
    })
    return { rowLabels, colLabels, matrixData: matrix }
  }, [counterfactualItems])

  const option = useMemo<EChartsOption>(
    () => ({
      grid: { left: 100, right: 30, top: 20, bottom: 80 },
      tooltip: {
        ...TOOLTIP,
        trigger: 'item',
        formatter: (p: any) => {
          const colName = colLabels[p.value[0]]
          const rowName = rowLabels[p.value[1]]
          const pct = (p.value[2] * 100).toFixed(0)
          return `${rowName} × ${colName}<br/>掉队概率：<b>${pct}%</b>`
        },
      },
      xAxis: {
        type: 'category',
        data: colLabels,
        position: 'bottom',
        axisLine: AXIS_LINE,
        axisLabel: { color: PALETTE.ink, fontSize: 9.5, rotate: 30, overflow: 'break', width: 80 },
        splitArea: { show: false },
      },
      yAxis: {
        type: 'category',
        data: rowLabels,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { color: PALETTE.ink, fontSize: 10.5 },
      },
      visualMap: {
        min: 0,
        max: 1,
        show: true,
        orient: 'horizontal',
        left: 'center',
        bottom: 0,
        itemWidth: 14,
        itemHeight: 90,
        text: ['高风险', '低风险'],
        textStyle: { color: PALETTE.ink, fontSize: 11 },
        inRange: { color: ['#e8f5e9', '#fff7cc', '#fed7aa', '#fca5a5', '#ca0020'] },
      },
      series: [
        {
          type: 'heatmap',
          data: matrixData.flatMap((row, i) =>
            row.map((v, j) => ({ value: [j, i, v], name: `${rowLabels[i]} × ${colLabels[j]}` })),
          ),
          label: {
            show: true,
            color: '#333',
            fontSize: 12,
            fontWeight: 700,
            formatter: (p: any) => (p.value[2] * 100).toFixed(0),
          },
          emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' } },
        },
      ],
    }),
    [colLabels, matrixData, rowLabels],
  )
  return <EChart option={option} style={{ height: 420 }} />
}

function Pipeline() {
  return (
    <div className="flex items-stretch gap-2 overflow-x-auto pb-1">
      {pipeline.map((p, i) => (
        <div key={i} className="flex items-stretch">
          <div
            className={`w-[200px] rounded-lg border p-3.5 transition-all hover:shadow-cardHover hover:-translate-y-0.5 cursor-default ${
              p.status === 'done'
                ? 'border-line bg-white'
                : 'border-brand-200 bg-brand-50/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold text-brand-600 tracking-wide uppercase">
                {p.phase}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  p.status === 'done' ? 'bg-risk-low' : 'bg-brand-500 animate-pulse'
                }`}
              />
            </div>
            <h4 className="text-[13.5px] font-semibold text-ink-900 mt-1.5">{p.title}</h4>
            <p className="text-[11.5px] text-ink-500 mt-1 leading-relaxed h-8">{p.desc}</p>
            <div className="mt-2 pt-2 border-t border-line/70 flex items-center justify-between">
              <code className="text-[10.5px] text-ink-500 font-mono">{p.out}</code>
              <span className="text-[11px] font-semibold text-ink-700">{p.records}</span>
            </div>
          </div>
          {i < pipeline.length - 1 && (
            <div className="flex items-center px-1 text-ink-300">
              <ChevronIcon />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

/* ============ 小图标/标签 ============ */
function levelLabel(l: string) {
  return l === 'high' ? '高风险' : l === 'mid' ? '中风险' : l === 'low' ? '保护因子' : '模型'
}
function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1 text-ink-500">
      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
      {label}
    </span>
  )
}
function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
      <path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
function RefreshIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
      <path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
function UsersIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <path d="M12 3l9 16H3L12 3z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 10v4M12 17v.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  )
}
function BugIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <rect x="8" y="7" width="8" height="12" rx="4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M4 11h4M16 11h4M4 16h4M16 16h4M9 4l1.5 3M15 4l-1.5 3M12 19v2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
function ChartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <path d="M4 20V4M4 20h16M8 16l3-4 3 3 4-6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
