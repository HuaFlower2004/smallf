/**
 * Pipeline 各阶段 ECharts 图表组件
 *
 * 每个组件对应 phase 某节点的一个图表，从 API 获取数据后用 ECharts 渲染。
 */
import { useState, useEffect } from 'react'
import EChart from './EChart'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { PALETTE, TOOLTIP, AXIS_LINE, SPLIT_LINE, AXIS_LABEL, AXIS_NAME, LEGEND_STYLE } from './chartTheme'

const API = '/api/pipeline-data'

// ── 统一样式片段 ──
const TITLE_DARK = { textStyle: { fontSize: 13, color: '#0F1E36', fontWeight: 'bold' as const } }
const GRID_STD = { left: 55, right: 25, top: 35, bottom: 35 }
const GRID_WIDE = { left: 60, right: 30, top: 35, bottom: 50 }
const X_AXIS_DARK = { axisLine: AXIS_LINE, axisLabel: AXIS_LABEL, nameTextStyle: AXIS_NAME }
const Y_AXIS_DARK = { axisLine: AXIS_LINE, axisLabel: AXIS_LABEL, nameTextStyle: AXIS_NAME, splitLine: SPLIT_LINE }
const LINE_STYLE = { width: 2 }
const LABEL_DARK = { color: '#1E293B', fontSize: 11, fontWeight: 'bold' as const }

// ── 通用 fetch hook ──
function useApi<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!url) { setLoading(false); return }
    setLoading(true)
    fetch(url)
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false) })
      .catch(() => setLoading(false))
  }, [url])
  return { data, loading }
}

function Spinner() {
  return (
    <div className="flex items-center justify-center h-full min-h-[200px] text-ink-400 text-[13px]">
      加载图表数据...
    </div>
  )
}

/* ===================================================================
 * Phase 1 — 学生行为画像 (9 charts)
 * =================================================================== */

// 1. 练习次数分布直方图
export function PracticeCountHist() {
  const { data, loading } = useApi<Record<string, { label: string; bins: { min: number; max: number; count: number }[] }>>(
    `${API}/behavior-histograms?bins=50`
  )
  if (loading) return <Spinner />
  const hist = data?.practice_count
  if (!hist) return <EmptyChart />
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    grid: { ...GRID_STD, bottom: 45 },
    xAxis: { ...X_AXIS_DARK, type: 'category', data: hist.bins.map(b => `${b.min.toFixed(0)}`), axisLabel: { ...AXIS_LABEL, rotate: 45, fontSize: 10 } },
    yAxis: { ...Y_AXIS_DARK, type: 'value', name: '学生数' },
    series: [{ type: 'bar', data: hist.bins.map(b => b.count), color: '#4C78A8', barWidth: '90%' }],
    title: { ...TITLE_DARK, text: '学生练习次数分布（截断至99分位）', left: 'center' },
  }
  return <EChart option={option} style={{ height: 320 }} />
}

// 2. 活跃天数分布直方图
export function ActiveDaysHist() {
  const { data, loading } = useApi<Record<string, { label: string; bins: { min: number; max: number; count: number }[] }>>(
    `${API}/behavior-histograms`
  )
  if (loading) return <Spinner />
  const hist = data?.active_days
  if (!hist) return <EmptyChart />
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    grid: { ...GRID_STD, bottom: 45 },
    xAxis: { ...X_AXIS_DARK, type: 'category', data: hist.bins.map(b => `${b.min.toFixed(0)}`), axisLabel: { ...AXIS_LABEL, fontSize: 10 } },
    yAxis: { ...Y_AXIS_DARK, type: 'value', name: '学生数' },
    series: [{ type: 'bar', data: hist.bins.map(b => b.count), color: '#4C78A8', barWidth: '90%' }],
    title: { ...TITLE_DARK, text: '学生活跃天数分布', left: 'center' },
  }
  return <EChart option={option} style={{ height: 320 }} />
}

// 3. 平均尝试次数分布直方图
export function AvgAttemptsHist() {
  const { data, loading } = useApi<Record<string, { label: string; bins: { min: number; max: number; count: number }[] }>>(
    `${API}/behavior-histograms`
  )
  if (loading) return <Spinner />
  const hist = data?.avg_attempts
  if (!hist) return <EmptyChart />
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    grid: { ...GRID_STD, bottom: 45 },
    xAxis: { ...X_AXIS_DARK, type: 'category', data: hist.bins.map(b => `${b.min.toFixed(1)}`), axisLabel: { ...AXIS_LABEL, rotate: 45, fontSize: 10 } },
    yAxis: { ...Y_AXIS_DARK, type: 'value', name: '学生数' },
    series: [{ type: 'bar', data: hist.bins.map(b => b.count), color: '#4C78A8', barWidth: '90%' }],
    title: { ...TITLE_DARK, text: '学生平均尝试次数分布', left: 'center' },
  }
  return <EChart option={option} style={{ height: 320 }} />
}

// 4. 活跃衰减曲线（双轴折线图）
export function ActivityDecayChart() {
  const { data, loading } = useApi<{ date: string; practice_count: number; active_students: number }[]>(
    `${API}/activity-decay?window=60`
  )
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    legend: { ...LEGEND_STYLE, data: ['每日练习次数', '每日活跃学生数'], bottom: 0 },
    grid: { left: 60, right: 60, top: 35, bottom: 55 },
    xAxis: { ...X_AXIS_DARK, type: 'category', data: data.map(d => d.date), axisLabel: { ...AXIS_LABEL, rotate: 30, fontSize: 10 } },
    yAxis: [
      { ...Y_AXIS_DARK, type: 'value', name: '练习次数' },
      { ...Y_AXIS_DARK, type: 'value', name: '活跃学生数' },
    ],
    series: [
      { name: '每日练习次数', type: 'line', data: data.map(d => d.practice_count), yAxisIndex: 0, color: '#4C78A8', smooth: true, lineStyle: LINE_STYLE, symbol: 'circle', symbolSize: 4 },
      { name: '每日活跃学生数', type: 'line', data: data.map(d => d.active_students), yAxisIndex: 1, color: '#F58518', smooth: true, lineStyle: LINE_STYLE, symbol: 'circle', symbolSize: 4 },
    ],
    title: { ...TITLE_DARK, text: '近 60 天全局活跃度变化', left: 'center' },
  }
  return <EChart option={option} style={{ height: 350 }} />
}

// 5. Bloom 认知层级练习分布柱状图
export function BloomBehaviorBar() {
  const { data, loading } = useApi<{ cognitive_dimension: number; practice_count: number }[]>(
    `${API}/bloom-behavior-bar`
  )
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    grid: { ...GRID_STD },
    xAxis: { ...X_AXIS_DARK, type: 'category', data: data.map(d => `Bloom ${d.cognitive_dimension}`), name: 'Bloom 认知层级' },
    yAxis: { ...Y_AXIS_DARK, type: 'value', name: '练习次数' },
    series: [{ type: 'bar', data: data.map(d => d.practice_count), color: '#72B7B2', barWidth: '60%' }],
    title: { ...TITLE_DARK, text: 'Bloom 层级练习量分布', left: 'center' },
  }
  return <EChart option={option} style={{ height: 320 }} />
}

// 特征名英→中映射
const FEAT_CN: Record<string, string> = {
  practice_count: '练习总数',
  unique_problem_count: '去重题目数',
  total_attempts: '总尝试次数',
  avg_attempts: '平均尝试次数',
  single_attempt_count: '单次尝试数',
  multi_attempt_ratio: '多次尝试占比',
  active_days: '活跃天数',
  active_span_days: '活跃跨度(天)',
  avg_daily_practice: '日均练习量',
  practice_frequency: '练习频率',
  recent_7d_practice_count: '近7天练习数',
  recent_14d_practice_count: '近14天练习数',
  avg_interval_hours: '平均提交间隔(h)',
  interval_cv: '间隔变异系数',
  interval_entropy: '间隔熵',
  activity_decay_slope: '活跃衰减斜率',
  high_order_count: '高阶认知计数',
  high_order_share: '高阶认知占比',
  cognitive_coverage: '认知覆盖率',
  concept_coverage: '概念覆盖率',
  skill_coverage: '技能覆盖率',
}

// 6. 特征相关性热力图
export function FeatureCorrelationHeatmap() {
  const { data, loading } = useApi<{ features: string[]; matrix: number[][] }>(
    `${API}/feature-correlation`
  )
  if (loading) return <Spinner />
  if (!data || !data.features.length) return <EmptyChart />
  const labelsEn = data.features
  const labelsCn = labelsEn.map(f => FEAT_CN[f] || f)
  const heatData: [number, number, number][] = []
  data.matrix.forEach((row, i) => { row.forEach((v, j) => heatData.push([j, i, v])) })
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'item', formatter: (p: any) => `${labelsCn[p.value[0]]} × ${labelsCn[p.value[1]]}<br/>r = <b>${p.value[2].toFixed(2)}</b>` },
    grid: { left: 85, right: 30, top: 35, bottom: 80 },
    xAxis: { ...X_AXIS_DARK, type: 'category', data: labelsCn, axisLabel: { ...AXIS_LABEL, rotate: 45, fontSize: 9, interval: 0 }, position: 'bottom' },
    yAxis: { ...Y_AXIS_DARK, type: 'category', data: labelsCn, axisLabel: { ...AXIS_LABEL, fontSize: 9 } },
    visualMap: { min: -1, max: 1, orient: 'horizontal', bottom: 0, left: 'center', itemWidth: 12, itemHeight: 70, textStyle: { color: '#1E293B' }, inRange: { color: ['#2166ac', '#f7f7f7', '#b2182b'] }, text: ['1', '-1'] },
    series: [{ type: 'heatmap', data: heatData, label: { show: false }, itemStyle: { borderColor: '#fff', borderWidth: 0.5 } }],
    title: { ...TITLE_DARK, text: '学生行为画像核心特征相关性热力图', left: 'center' },
  }
  // 通过动态宽度让绘图区域保持正方形：21 个格子，左85右30边距，格子用像素
  const gridPx = 21 * 18  // 21 columns × 18px per cell
  const totalW = gridPx + 115  // grid px + left(85) + right(30)
  return <EChart option={option} style={{ height: 560, width: totalW, margin: '0 auto' }} />
}

// 7. K 值选择双轴折线图
export function ClusterKMetrics() {
  const { data, loading } = useApi<{ k: number; inertia: number; silhouette: number }[]>(`${API}/cluster-k-metrics`)
  if (loading) return <Spinner />
  const rows = data && data.length ? data : Array.from({ length: 10 }, (_, i) => ({ k: i + 1, inertia: 0, silhouette: 0 }))
  const ks = rows.map(r => r.k)
  const rawInertias = rows.map(r => r.inertia)
  const sils = rows.map(r => r.silhouette)
  // inertia 归一化（除以最大值），让两条曲线在同一量级可比
  const maxInertia = Math.max(...rawInertias)
  const inertiasNorm = rawInertias.map(v => v / maxInertia)
  // silhouette 轴聚焦到数据区间（忽略 null），放大差异
  const validSils = sils.filter((v): v is number => v != null)
  const silMin = validSils.length ? Math.min(...validSils) : 0
  const silMax = validSils.length ? Math.max(...validSils) : 1
  const silPad = (silMax - silMin) * 1.5 || 0.05
  const selectedK = 4
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis', formatter: (p: any) => {
      const i = p[0].dataIndex
      const silTxt = sils[i] != null ? `<br/>轮廓系数：<b>${sils[i].toFixed(4)}</b>` : '<br/>轮廓系数：—（K=1 无定义）'
      return `K=${ks[i]}<br/>inertia：<b>${rawInertias[i].toLocaleString()}</b>（相对 ${(inertiasNorm[i] * 100).toFixed(1)}%）${silTxt}`
    }},
    legend: { ...LEGEND_STYLE, data: ['inertia（归一化）', '轮廓系数 silhouette'], bottom: 0 },
    grid: { left: 55, right: 55, top: 35, bottom: 55 },
    xAxis: { ...X_AXIS_DARK, type: 'category', data: ks.map(k => `K=${k}`) },
    yAxis: [
      { ...Y_AXIS_DARK, type: 'value', name: 'inertia (相对)', min: 0, max: 1, axisLabel: { ...AXIS_LABEL, formatter: (v: number) => `${(v * 100).toFixed(0)}%` } },
      { ...Y_AXIS_DARK, type: 'value', name: 'silhouette', min: (silMin - silPad), max: (silMax + silPad), axisLabel: { ...AXIS_LABEL, formatter: (v: number) => v.toFixed(3) } },
    ],
    series: [
      {
        name: 'inertia（归一化）', type: 'line', data: inertiasNorm, yAxisIndex: 0,
        color: '#4C78A8', symbol: 'circle', symbolSize: 8, lineStyle: LINE_STYLE,
        markLine: { symbol: 'none', data: [{ xAxis: `K=${selectedK}` }], lineStyle: { color: '#3AAE67', type: 'dashed', width: 1.5 }, label: { formatter: `选定 K=${selectedK}`, color: '#3AAE67', position: 'insideEndTop', fontSize: 11 } },
      },
      { name: '轮廓系数 silhouette', type: 'line', data: sils, yAxisIndex: 1, color: '#E45756', symbol: 'diamond', symbolSize: 8, lineStyle: LINE_STYLE, connectNulls: true },
    ],
    title: { ...TITLE_DARK, text: '行为聚类 K 选择：肘部法（归一化 inertia）与轮廓系数', left: 'center' },
  }
  return <EChart option={option} style={{ height: 360 }} />
}

// 8. 聚类雷达图
export function ClusterRadar() {
  const { data, loading } = useApi<Record<string, any>[]>(`${API}/cluster-centers`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const featEn = [
    'practice_count', 'unique_problem_count', 'active_days', 'avg_daily_practice',
    'recent_14d_practice_count', 'avg_interval_hours', 'interval_cv', 'interval_entropy',
    'activity_decay_slope', 'high_order_share', 'cognitive_coverage', 'concept_coverage',
  ]
  // 雷达轴标签中文
  const featCn: Record<string, string> = {
    practice_count: '练习总数',
    unique_problem_count: '去重题目数',
    active_days: '活跃天数',
    avg_daily_practice: '日均练习量',
    recent_14d_practice_count: '近14天练习数',
    avg_interval_hours: '平均提交间隔',
    interval_cv: '间隔变异系数',
    interval_entropy: '间隔熵',
    activity_decay_slope: '活跃衰减斜率',
    high_order_share: '高阶认知占比',
    cognitive_coverage: '认知覆盖率',
    concept_coverage: '概念覆盖率',
  }
  const colors = ['#4C78A8', '#F58518', '#E45756', '#72B7B2']
  const indicator = featEn.map(f => ({ name: featCn[f] || f, max: 1 }))
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'item' },
    legend: { ...LEGEND_STYLE, data: data.map((d: any) => d.cluster_name), bottom: 0 },
    radar: { indicator, center: ['50%', '50%'], radius: '50%' },
    series: [{
      type: 'radar',
      data: data.map((d: any, i: number) => ({
        name: d.cluster_name,
        value: featEn.map(f => {
          const allVals = data.map((r: any) => parseFloat(r[f]) || 0)
          const fmin = Math.min(...allVals); const fmax = Math.max(...allVals)
          const span = fmax - fmin || 1
          return ((parseFloat(d[f]) || 0) - fmin) / span
        }),
        lineStyle: { color: colors[i % colors.length] },
        areaStyle: { color: colors[i % colors.length], opacity: 0.12 },
      })),
    }],
    title: { text: '学生行为分群雷达图', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 420 }} />
}

// 9. PCA 散点图
export function ClusterPCAScatter() {
  const { data, loading } = useApi<{ students: any[]; centers: any[]; var_ratio: number[] }>(
    `${API}/cluster-pca`
  )
  if (loading) return <Spinner />
  if (!data || !data.students.length) return <EmptyChart />
  const clusterNames = [...new Set(data.students.map((s: any) => s.cluster_name).filter(Boolean))]
  const colors = ['#4C78A8', '#F58518', '#E45756', '#72B7B2']
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'item', formatter: (p: any) => {
      if (p.seriesName === '簇中心')
        return `${(p.data as any).label}<br/>簇中心<br/>PC1: ${p.value[0].toFixed(2)}, PC2: ${p.value[1].toFixed(2)}`
      return `${p.seriesName}<br/>${p.name}<br/>PC1: ${p.value[0].toFixed(2)}, PC2: ${p.value[1].toFixed(2)}`
    }},
    legend: { ...LEGEND_STYLE, data: [...clusterNames, '簇中心'], bottom: 0 },
    grid: { left: 55, right: 40, top: 30, bottom: 60 },
    // 底部 X 轴滑块 + 鼠标滚轮缩放，便于拖拽查看细节
    dataZoom: [
      { type: 'slider', xAxisIndex: 0, start: 0, end: 100, bottom: 8, height: 20 },
      { type: 'inside', xAxisIndex: 0 },
      { type: 'inside', yAxisIndex: 0 },
    ],
    xAxis: { type: 'value', name: 'PC1 (82.3%)', min: -150, max: 650 },
    yAxis: { type: 'value', name: 'PC2 (6.4%)', min: -300, max: 100 },
    // 在主图内嵌入一个 inset 放大左侧簇中心区域
    series: [
      ...clusterNames.map((cn, i) => ({
        name: cn,
        type: 'scatter' as const,
        data: data.students.filter((s: any) => s.cluster_name === cn).map((s: any) => [s.pc1, s.pc2]),
        symbolSize: 4,
        itemStyle: { color: colors[i % colors.length], opacity: 0.45 },
      })),
      {
        name: '簇中心',
        type: 'scatter' as const,
        data: data.centers.map((c: any) => ({
          value: [c.pc1, c.pc2],
          label: c.cluster_name,
        })),
        symbol: 'pin',
        symbolSize: 36,
        itemStyle: { color: '#1a1a2e', borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: (p: any) => (p.data as any).label || '', position: 'top', fontSize: 11, fontWeight: 'bold', distance: 8 },
      },
    ],
    title: { text: '学生行为分群 PCA 二维投影', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 450 }} />
}

/* ===================================================================
 * Phase 1 — 题目质量分析 (4 charts)
 * =================================================================== */

// 10. 题目难度分布直方图
export function ProblemDifficultyHist() {
  const { data, loading } = useApi<any[]>(`${API}/problem-profile`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const difficulties = data.map(d => d.difficulty).filter(v => v != null)
  // ECharts histogram
  const bins = 30
  const dmin = Math.min(...difficulties); const dmax = Math.max(...difficulties)
  const step = (dmax - dmin) / bins
  const counts = new Array(bins).fill(0)
  difficulties.forEach(v => {
    const idx = Math.min(bins - 1, Math.floor((v - dmin) / step))
    counts[idx]++
  })
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    grid: { left: 60, right: 20, top: 30, bottom: 40 },
    xAxis: { type: 'category', data: counts.map((_, i) => (dmin + i * step).toFixed(2)), axisLabel: { rotate: 45, fontSize: 10 }, name: '难度 = 1 - 正确率' },
    yAxis: { type: 'value', name: '题目数量' },
    series: [{ type: 'bar', data: counts, color: '#4C78A8', barWidth: '95%' }],
    title: { text: '题目难度分布', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 320 }} />
}

// 11. 难度-区分度散点图
export function DifficultyDiscriminationScatter() {
  const { data, loading } = useApi<any[]>(`${API}/problem-profile`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const groups: Record<string, [number, number][]> = {}
  data.forEach(d => {
    if (d.difficulty == null || d.discrimination == null) return
    const label = d.problem_type_label || '普通题'
    if (!groups[label]) groups[label] = []
    groups[label].push([d.difficulty, d.discrimination])
  })
  const typeColors: Record<string, string> = { '杀手题': '#D62728', '无效题': '#7F7F7F', '送分题': '#2CA02C', '负区分题': '#9467BD', '稀疏题': '#BCBD22', '普通题': '#1F77B4' }
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'item', formatter: (p: any) => `${p.seriesName}<br/>难度: ${p.value[0].toFixed(2)}<br/>区分度: ${p.value[1].toFixed(2)}` },
    legend: { data: Object.keys(groups), bottom: 0 },
    grid: { left: 60, right: 20, top: 30, bottom: 55 },
    xAxis: { type: 'value', name: '难度', min: 0, max: 1 },
    yAxis: { type: 'value', name: '区分度' },
    series: Object.entries(groups).map(([name, pts]) => ({
      name, type: 'scatter' as const, data: pts, symbolSize: 6,
      itemStyle: { color: typeColors[name] || '#1F77B4', opacity: 0.65 },
    })),
    title: { text: '难度 vs 区分度', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 420 }} />
}

// 12. Bloom 难度箱线图
export function BloomDifficultyBoxplot() {
  const { data, loading } = useApi<any[]>(`${API}/problem-profile`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const dims = [1, 2, 3, 4, 5, 6]
  const boxData = dims.map(dim => {
    const vals = data.filter(p => p.cognitive_dimension === dim).map(p => p.difficulty).filter(v => v != null).sort((a: number, b: number) => a - b)
    if (!vals.length) return [0, 0, 0, 0, 0]
    const q1 = vals[Math.floor(vals.length * 0.25)]
    const median = vals[Math.floor(vals.length * 0.5)]
    const q3 = vals[Math.floor(vals.length * 0.75)]
    return [vals[0], q1, median, q3, vals[vals.length - 1]]
  })
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'item' },
    grid: { left: 60, right: 20, top: 30, bottom: 30 },
    xAxis: { type: 'category', data: dims.map(d => `层级 ${d}`), name: 'Bloom 认知层级' },
    yAxis: { type: 'value', name: '难度' },
    series: [{
      type: 'boxplot', data: boxData,
      itemStyle: { color: '#4C78A8' },
    }],
    title: { text: 'Bloom 认知层级 vs 实际难度', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 320 }} />
}

// 13. Bloom 平均难度柱状图
export function BloomMeanDifficultyBar() {
  const { data, loading } = useApi<any[]>(`${API}/problem-profile`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const dims = [1, 2, 3, 4, 5, 6]
  const means = dims.map(dim => {
    const vals = data.filter(p => p.cognitive_dimension === dim).map(p => p.difficulty).filter(v => v != null)
    return vals.length ? vals.reduce((a: number, b: number) => a + b, 0) / vals.length : 0
  })
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    grid: { left: 60, right: 20, top: 30, bottom: 30 },
    xAxis: { type: 'category', data: dims.map(d => `层级 ${d}`), name: 'Bloom 认知层级' },
    yAxis: { type: 'value', name: '平均难度', min: 0, max: 1 },
    series: [{ type: 'bar', data: means, color: '#F58518', barWidth: '55%' }],
    title: { text: 'Bloom 各认知层级平均难度', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 320 }} />
}

/* ===================================================================
 * Phase 2 — 题集条件标签 (2 charts)
 * =================================================================== */

// 14. 各题集整体掉队率（task3b）
export function ProblemsetDropoutBar() {
  const { data, loading } = useApi<{ problem_set_id: string; problem_set_name: string; n_students: number; n_dropped: number; dropped_rate: number }[]>(
    `${API}/problemset-dropout-overall`
  )
  if (loading) return <Spinner />
  if (!data || !data.length) return <EmptyChart />
  const nameMap: Record<string, string> = {
    easy: '送分题集', normal: '普通题集', all_non_sparse: '全体非稀疏',
    high_bloom: '高阶认知题集', hard_top30: '高难题集', killer: '杀手题集',
  }
  const labels = data.map(d => nameMap[d.problem_set_id] || d.problem_set_name || d.problem_set_id)
  const rates = data.map(d => +(d.dropped_rate * 100).toFixed(2))
  const counts = data.map(d => d.n_dropped)
  // 颜色按掉队率深浅
  const maxRate = Math.max(...rates)
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis', formatter: (p: any) => {
      const i = p[0].dataIndex
      return `${labels[i]}<br/>掉队率：<b>${rates[i]}%</b><br/>掉队人数：${counts[i]} / ${data[i].n_students}`
    }},
    grid: { left: 55, right: 25, top: 40, bottom: 50 },
    xAxis: { ...X_AXIS_DARK, type: 'category', data: labels, axisLabel: { ...AXIS_LABEL, rotate: 20, interval: 0 } },
    yAxis: { ...Y_AXIS_DARK, type: 'value', name: '掉队率 (%)', max: Math.ceil(maxRate * 1.15) },
    series: [{
      type: 'bar', data: rates, barWidth: '55%',
      itemStyle: {
        color: (p: any) => {
          const r = p.value / maxRate
          // 浅橙→深红 渐变
          return r > 0.9 ? '#b91c1c' : r > 0.8 ? '#dc2626' : r > 0.75 ? '#ea580c' : '#f59e0b'
        },
        borderRadius: [4, 4, 0, 0],
      },
      label: { show: true, position: 'top', formatter: '{c}%', color: '#1E293B', fontSize: 11 },
    }],
    title: { ...TITLE_DARK, text: '各题集整体掉队率（题集内正确率后 27%）', left: 'center' },
  }
  return <EChart option={option} style={{ height: 360 }} />
}

// 15. 行为类型 × 题集 掉队率热力图
export function ProblemsetDropoutHeatmap() {
  const { data, loading } = useApi<{ cluster_name: string; problem_set_id: string; dropped_rate: number; problem_set_name: string }[]>(
    `${API}/problemset-observed-heatmap`
  )
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />

  const rowSet = [...new Set(data.map(d => d.cluster_name))]
  const colOrder = ['easy', 'normal', 'all_non_sparse', 'high_bloom', 'hard_top30', 'killer']
  const colSet = colOrder.filter(c => data.some(d => d.problem_set_id === c))
  const nameMap: Record<string, string> = { easy: '送分题集', normal: '普通题集', all_non_sparse: '全体非稀疏', high_bloom: '高阶认知题集', hard_top30: '高难题集', killer: '杀手题集' }
  const colLabels = colSet.map(c => nameMap[c] || c)

  const lookup = new Map<string, number>()
  data.forEach(d => lookup.set(`${d.cluster_name}|${d.problem_set_id}`, d.dropped_rate))
  // 缺失格子用 -1 哨兵，配合 visualMap.outOfRange 显示灰色
  const MISS = -1
  const matrix: { value: [number, number, number] }[] = []
  rowSet.forEach((r, i) => {
    colSet.forEach((c, j) => {
      const key = `${r}|${c}`
      const v = lookup.has(key) ? lookup.get(key)! : MISS
      matrix.push({ value: [j, i, v] })
    })
  })
  const validVals = matrix.map(m => m.value[2]).filter(v => v >= 0)
  const vmax = validVals.length ? Math.max(...validVals) : 0.01

  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'item', formatter: (p: any) => {
      const v = p.value[2]
      if (v < 0)
        return `${rowSet[p.value[1]]} × ${colLabels[p.value[0]]}<br/><b style="color:#94a3b8">样本不足</b><br/>该行为类型在此题集上无足够观测记录`
      return `${rowSet[p.value[1]]} × ${colLabels[p.value[0]]}<br/>掉队率：<b>${(v * 100).toFixed(2)}%</b>`
    }},
    grid: { left: 90, right: 30, top: 30, bottom: 80 },
    xAxis: { type: 'category', data: colLabels, axisLabel: { color: '#1E293B', rotate: 25, fontSize: 10 } },
    yAxis: { type: 'category', data: rowSet, axisLabel: { color: '#1E293B', fontSize: 10 } },
    visualMap: {
      min: 0, max: vmax, orient: 'horizontal', left: 'center', bottom: 0,
      text: ['高', '低'], textStyle: { color: '#1E293B' },
      inRange: { color: ['#fff5f0', '#fcbba1', '#fb6a4a', '#cb181d'] },
      // 低于 min 的值（哨兵 -1 = 缺失）显示灰色
      outOfRange: { color: '#e2e8f0' },
    },
    series: [{
      type: 'heatmap', data: matrix,
      label: {
        show: true,
        formatter: (p: any) => p.value[2] < 0 ? 'N/A' : `${(p.value[2] * 100).toFixed(0)}%`,
        fontSize: 11, fontWeight: 'bold',
        color: '#1E293B',
      },
      itemStyle: { borderColor: '#fff', borderWidth: 0.5 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(0,0,0,0.3)' } },
    }],
    title: { text: '学生行为类型 × 题集类型：掉队率热力图（灰色=样本不足）', left: 'center', textStyle: { fontSize: 13, color: '#0F1E36', fontWeight: 'bold' } },
  }
  return <EChart option={option} style={{ height: 420 }} />
}

/* ===================================================================
 * Phase 2 — 掉队风险建模 (9 charts from task4 + task4b)
 * =================================================================== */

// 16. 模型对比（task4b）
export function ModelCompareT4b() {
  const { data, loading } = useApi<any[]>(`/api/model-comparison`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const models = data.map(d => d['模型'] || '')
  const metrics = ['AUC', 'Macro-F1']
  const recCol = data[0] && ('掉队召回率' in data[0] ? '掉队召回率' : Object.keys(data[0]).find(k => k.includes('召回')))
  if (recCol) metrics.push(recCol)
  const colors = ['#2563eb', '#16a34a', '#dc2626']
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    legend: { data: metrics, bottom: 0 },
    grid: { left: 50, right: 20, top: 30, bottom: 50 },
    xAxis: { type: 'category', data: models },
    yAxis: { type: 'value', name: '指标值', max: 1.0 },
    series: metrics.map((m, i) => ({
      name: m, type: 'bar', data: data.map(d => parseFloat(d[m]) || 0),
      color: colors[i], barWidth: '25%',
      label: { show: true, position: 'top', formatter: (p: any) => (typeof p.value === 'number' ? p.value.toFixed(2) : p.value), fontSize: 8 },
    })),
    title: { text: '题集条件掉队预测：多模型对比（按学生分组交叉验证）', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 340 }} />
}

// 21. SHAP Top-15（task4b）
export function ShapT4b() {
  const { data, loading } = useApi<any[]>(`/api/feature-importance`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const featCol = 'feature'
  const impCol = 'importance'
  // 特征名英→中映射
  const featCn: Record<string, string> = {
    avg_interval_hours: '平均提交间隔(h)',
    interval_cv: '间隔变异系数',
    interval_std_hours: '间隔标准差(h)',
    avg_concepts_per_submission: '每次提交平均概念数',
    interval_entropy: '间隔熵',
    activity_decay_slope: '活跃衰减斜率',
    ix_coverage_div_diff: '交互覆盖×难度差异',
    bloom_2_share: 'Bloom 2 占比',
    avg_daily_practice: '日均练习量',
    practice_count: '练习总数',
    interval_count: '间隔次数',
    concept_practice_total: '概念练习总量',
    active_span_days: '活跃跨度(天)',
    ix_freq_x_discrim: '交互频率×区分度',
    practice_frequency: '练习频率',
  }
  const sorted = [...data].sort((a, b) => (a[impCol] || 0) - (b[impCol] || 0))
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis', axisPointer: { type: 'shadow' } },
    grid: { left: 140, right: 50, top: 20, bottom: 24 },
    xAxis: { type: 'value', name: 'SHAP 平均绝对值（全局重要性）' },
    yAxis: { type: 'category', data: sorted.map(d => featCn[d[featCol]] || d[featCol]), axisLabel: { fontSize: 11 } },
    series: [{
      type: 'bar', data: sorted.map(d => ({
        value: d[impCol] || 0,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#17456f' }, { offset: 1, color: '#0f766e' },
          ]),
          borderRadius: [0, 4, 4, 0],
        },
      })),
      barWidth: 14, label: { show: true, position: 'right', formatter: (p: any) => (typeof p.value === 'number' ? p.value.toFixed(2) : p.value), fontSize: 11 },
    }],
    title: { text: '题集条件掉队驱动因素 Top-15（SHAP）', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 500 }} />
}

// 22. 反事实热力图（task4b）
export function CounterfactualT4b() {
  const { data, loading } = useApi<any[]>(`/api/counterfactual-matrix`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const rowSet = [...new Set(data.map(d => d.cluster_name))]
  const colOrder = ['easy', 'normal', 'all_non_sparse', 'high_bloom', 'hard_top30', 'killer']
  const colSet = colOrder.filter(c => data.some(d => d.problem_set_id === c))
  const nameMap: Record<string, string> = { easy: '送分题集', normal: '普通题集', all_non_sparse: '全体非稀疏', high_bloom: '高阶认知题集', hard_top30: '高难题集', killer: '杀手题集' }
  const colLabels = colSet.map(c => nameMap[c] || c)

  const lookup = new Map<string, number>()
  data.forEach(d => lookup.set(`${d.cluster_name}|${d.problem_set_id}`, d.pred_dropout_prob))
  const matrix: [number, number, number][] = []
  rowSet.forEach((r, i) => {
    colSet.forEach((c, j) => {
      matrix.push([j, i, lookup.get(`${r}|${c}`) ?? 0])
    })
  })

  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'item', formatter: (p: any) => `${rowSet[p.value[1]]} × ${colLabels[p.value[0]]}<br/>掉队概率：<b>${(p.value[2] * 100).toFixed(2)}%</b>` },
    grid: { left: 90, right: 30, top: 30, bottom: 80 },
    xAxis: { type: 'category', data: colLabels, axisLabel: { color: '#1E293B', rotate: 25, fontSize: 10 } },
    yAxis: { type: 'category', data: rowSet, axisLabel: { color: '#1E293B', fontSize: 10 } },
    visualMap: { min: 0, max: 1, orient: 'horizontal', left: 'center', bottom: 0, text: ['高风险', '低风险'], textStyle: { color: '#1E293B' }, inRange: { color: ['#e8f5e9', '#fff7cc', '#fed7aa', '#fca5a5', '#ca0020'] } },
    series: [{
      type: 'heatmap', data: matrix,
      label: { show: true, formatter: (p: any) => `${(p.value[2] * 100).toFixed(0)}%`, fontSize: 12, fontWeight: 'bold' },
      itemStyle: { borderColor: '#fff', borderWidth: 0.5 },
    }],
    title: { text: '反事实扫描：预测掉队概率', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 420 }} />
}

// 23. 消融研究（task4b）
export function AblationT4b() {
  const { data, loading } = useApi<any[]>(`${API}/ablation-t4b`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const expCol = Object.keys(data[0]).find(k => k === '实验' || k === 'ʵ��') || ''
  const aucCol = 'AUC'
  const baseRow = data.find(d => (d[expCol] as string).includes('全特征'))
  const baseAuc = baseRow ? (parseFloat(baseRow[aucCol]) || 0) : 0
  const onlyData = data.filter(d => (d[expCol] as string).startsWith('仅用')).map(d => {
    const name = (d[expCol] as string).replace(/仅用「/, '').replace(/」/, '')
    return { name, auc: parseFloat(d[aucCol]) || 0 }
  })
  const leaveData = data.filter(d => (d[expCol] as string).startsWith('去掉')).map(d => {
    const name = (d[expCol] as string).replace(/去掉「/, '').replace(/」/, '')
    const auc = parseFloat(d[aucCol]) || 0
    return { name, delta: baseAuc - auc }
  })
  const option1: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    grid: { left: 120, right: 80, top: 25, bottom: 55, containLabel: false },
    yAxis: { type: 'category', data: onlyData.map(d => d.name), axisLabel: { fontSize: 11 } },
    xAxis: { type: 'value', name: 'AUC', min: 0.5, max: Math.max(baseAuc, ...onlyData.map(d => d.auc)) * 1.08 },
    series: [{
      type: 'bar', data: onlyData.map(d => ({
        value: d.auc,
        itemStyle: { color: d.auc >= baseAuc ? '#ED7D31' : '#5B9BD5' },
      })), barWidth: '40%',
      label: { show: true, position: 'right', formatter: (p: any) => (typeof p.value === 'number' ? p.value.toFixed(2) : p.value), fontSize: 10 },
      markLine: { data: [{ xAxis: baseAuc, lineStyle: { color: 'gray', type: 'dashed' } }], label: { formatter: `基线 ${baseAuc.toFixed(2)}` } },
    }],
    title: { text: '仅用单族预测力', left: 'center', textStyle: { fontSize: 12 } },
  }
  const option2: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    grid: { left: 120, right: 80, top: 25, bottom: 55, containLabel: false },
    yAxis: { type: 'category', data: leaveData.map(d => d.name), axisLabel: { fontSize: 11 } },
    xAxis: { type: 'value', name: 'AUC 下降量', min: Math.min(0, ...leaveData.map(d => d.delta)) * 1.15 },
    series: [{
      type: 'bar', data: leaveData.map(d => ({
        value: d.delta,
        itemStyle: { color: d.delta > 0.01 ? '#C00000' : '#A5A5A5' },
      })), barWidth: '40%',
      label: { show: true, position: 'right', formatter: (p: any) => (typeof p.value === 'number' ? p.value.toFixed(2) : p.value), fontSize: 10 },
    }],
    title: { text: '去掉单族后 AUC 下降量', left: 'center', textStyle: { fontSize: 12 } },
  }
  return (
    <div className="grid grid-cols-2 gap-14" style={{ maxWidth: 1060, margin: '0 auto' }}>
      <EChart option={option1} style={{ height: 440, width: 480 }} />
      <EChart option={option2} style={{ height: 440, width: 480 }} />
    </div>
  )
}

// 24. 早期预警曲线（task4b）
export function EarlyWarningT4b() {
  const { data, loading } = useApi<any[]>(`${API}/early-warning-t4b`)
  if (loading) return <Spinner />
  if (!data || !data.length || data.length < 2) return <EmptyChart />
  const winCol = Object.keys(data[0]).find(k => k === '时间窗口' || k === 'ʱ�䴰��') || ''
  const aucCol = 'AUC'
  const recCol = Object.keys(data[0]).find(k => k.includes('召回') || k.includes('�ٻ�')) || ''
  const aucVals = data.map(d => parseFloat(d[aucCol]) || 0)
  const fullAuc = aucVals[aucVals.length - 1] || 0
  const option: EChartsOption = {
    tooltip: { ...TOOLTIP, trigger: 'axis' },
    legend: { data: ['AUC', '掉队召回率'], bottom: 0 },
    grid: { left: 55, right: 55, top: 30, bottom: 55 },
    xAxis: { type: 'category', data: data.map(d => d[winCol] as string) },
    yAxis: [
      { type: 'value', name: 'AUC', axisLine: AXIS_LINE, min: Math.min(...aucVals) * 0.92 },
      { type: 'value', name: '掉队召回率', axisLine: AXIS_LINE },
    ],
    series: [
      {
        name: 'AUC', type: 'line', data: aucVals, yAxisIndex: 0, color: '#2B579A', symbol: 'circle',
        label: { show: true, formatter: (p: any) => {
          const r = p.value / fullAuc
          return p.dataIndex === aucVals.length - 1 ? `${p.value.toFixed(4)}` : `${p.value.toFixed(4)} (${(r * 100).toFixed(0)}%)`
        }, fontSize: 9 },
      },
      {
        name: '掉队召回率', type: 'line', data: data.map(d => parseFloat(d[recCol]) || 0),
        yAxisIndex: 1, color: '#ED7D31', Symbol: 'circle', lineStyle: { type: 'dashed' },
      },
    ],
    title: { text: '早期预警：不同时间窗口的预测力', left: 'center', textStyle: { fontSize: 13 } },
  }
  return <EChart option={option} style={{ height: 340 }} />
}


// ── 空图表占位 ──
function EmptyChart() {
  return (
    <div className="flex items-center justify-center h-full min-h-[200px] text-ink-400 text-[13px]">
      暂无图表数据
    </div>
  )
}
