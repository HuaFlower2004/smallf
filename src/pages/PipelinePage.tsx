import { useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import { pipelineNodes } from '../data/pipeline'
import type { PipelineNode, PipelineFigure } from '../data/pipeline'
import {
  PracticeCountHist, ActiveDaysHist, AvgAttemptsHist,
  ActivityDecayChart, BloomBehaviorBar, FeatureCorrelationHeatmap,
  ClusterRadar, ClusterKMetrics,
  ProblemDifficultyHist, DifficultyDiscriminationScatter,
  BloomDifficultyBoxplot, BloomMeanDifficultyBar,
  ProblemsetDropoutBar, ProblemsetDropoutHeatmap,
  ModelCompareT4b, ShapT4b, CounterfactualT4b,
  AblationT4b, EarlyWarningT4b,
} from '../components/PipelineCharts'

/**
 * 图片 → ECharts 组件路由表
 * key = `${sourceDir}/${filename}`
 * 未匹配的图片仍然从后端 PNG 加载
 */
const ECHARTS_MAP: Record<string, React.FC> = {
  // Phase 1 — 学生行为画像
  'phase1-task1/student_practice_count_distribution.png': PracticeCountHist,
  'phase1-task1/student_active_days_distribution.png': ActiveDaysHist,
  'phase1-task1/student_avg_attempts_distribution.png': AvgAttemptsHist,
  'phase1-task1/activity_decay_curve.png': ActivityDecayChart,
  'phase1-task1/bloom_practice_distribution.png': BloomBehaviorBar,
  'phase1-task1/feature_correlation_heatmap.png': FeatureCorrelationHeatmap,
  'phase1-task1/behavior_cluster_radar.png': ClusterRadar,
  'phase1-task1/behavior_cluster_k_selection.png': ClusterKMetrics,
  // PCA 散点图保留原始 PNG（簇中心密集，前端重绘效果不佳）
  // Phase 1 — 题目质量分析
  'phase1-task2/problem_difficulty_distribution.png': ProblemDifficultyHist,
  'phase1-task2/difficulty_discrimination_scatter.png': DifficultyDiscriminationScatter,
  'phase1-task2/bloom_difficulty_boxplot.png': BloomDifficultyBoxplot,
  'phase1-task2/bloom_difficulty_bar.png': BloomMeanDifficultyBar,
  // Phase 2 — 题集条件标签（仅 task3b）
  'phase2-task3b/problemset_dropout_overall.png': ProblemsetDropoutBar,
  'phase2-task3b/student_type_problemset_heatmap.png': ProblemsetDropoutHeatmap,
  // Phase 2 — 掉队风险建模（仅 task4b）
  'phase2-task4b/model_comparison.png': ModelCompareT4b,
  'phase2-task4b/feature_importance_top15.png': ShapT4b,
  'phase2-task4b/counterfactual_heatmap.png': CounterfactualT4b,
  'phase2-task4b/ablation_study.png': AblationT4b,
  'phase2-task4b/early_warning.png': EarlyWarningT4b,
}

const FIGURE_BASE = '/api/pipeline/figures'

export default function PipelinePage() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const selectedNode = selectedId
    ? pipelineNodes.find((n) => n.id === selectedId) ?? null
    : null

  return (
    <div className="px-7 py-6 max-w-[1920px] mx-auto">
      <PageHeader
        title="数据分析流程"
        description="Phase 0 → Phase 3 全链路可视化 · 点击节点查看各阶段输出图表"
        breadcrumb={['首页', '数据分析流程']}
        actions={
          <Link to="/" className="btn-ghost">
            ← 返回总览
          </Link>
        }
      />

      {/* ======== 横向流程图 ======== */}
      <Card bodyClassName="!py-5">
        <div className="overflow-x-auto pb-2">
          <div className="flex items-start gap-0 min-w-[1100px]">
            {pipelineNodes.map((node, i) => (
              <div key={node.id} className="flex items-start shrink-0">
                <PipelineNodeCard
                  node={node}
                  isSelected={selectedId === node.id}
                  onClick={() =>
                    setSelectedId(selectedId === node.id ? null : node.id)
                  }
                />
                {i < pipelineNodes.length - 1 && (
                  <div className="flex items-center pt-9 px-1 shrink-0">
                    <FlowArrow />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* ======== 图片画廊（条件渲染） ======== */}
      {selectedNode && (
        <div className="mt-5">
          <FigureGallery node={selectedNode} />
        </div>
      )}

      {/* ======== 技术栈 ======== */}
      <div className="mt-4">
        <Card title="技术栈与工具链">
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: '数据清洗', tools: 'Python · Pandas · JSON Lines 解析' },
              { label: '特征工程', tools: 'Leakage-safe 行为特征 · 聚类 · Bloom 标注' },
              { label: '建模与归因', tools: 'XGBoost · LightGBM · SHAP · GroupKFold' },
              { label: '反事实分析', tools: '行为×题集 风险矩阵 · 干预模拟' },
              { label: '诊断与推荐', tools: '风险类型分类 · 干预策略映射 · 资源推荐' },
              { label: '前后端展示', tools: 'Flask · React · TypeScript · ECharts · D3.js' },
            ].map((t) => (
              <div key={t.label} className="rounded-lg border border-line p-4 hover:bg-warm-50 transition-colors">
                <div className="text-[13px] font-semibold text-ink-900 mb-1">{t.label}</div>
                <div className="text-[12px] text-ink-500">{t.tools}</div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

/* ==================== 流程节点卡片 ==================== */
function PipelineNodeCard({
  node,
  isSelected,
  onClick,
}: {
  node: PipelineNode
  isSelected: boolean
  onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className={`w-[175px] text-left rounded-xl border-2 p-4 transition-all duration-200 cursor-pointer
        hover:shadow-cardHover
        ${isSelected
          ? 'border-brand-500 ring-2 ring-brand-200 shadow-md bg-brand-50/60'
          : 'border-line bg-white hover:border-brand-300'
        }`}
    >
      {/* Phase 标签 + 状态 */}
      <div className="flex items-center justify-between mb-2">
        <span className="text-[10px] font-bold text-brand-600 tracking-wide uppercase bg-brand-100 px-2 py-0.5 rounded-full">
          {node.phase}
        </span>
        <span
          className={`w-2 h-2 rounded-full ${
            node.status === 'done' ? 'bg-risk-low' : 'bg-brand-500 animate-pulse'
          }`}
          title={node.status === 'done' ? '已完成' : '运行中'}
        />
      </div>

      <h3 className="text-[14px] font-semibold text-ink-900 mb-1.5">{node.title}</h3>
      <p className="text-[11.5px] text-ink-500 leading-relaxed mb-3 line-clamp-3">{node.desc}</p>

      <div className="border-t border-line/70 pt-2.5 flex items-center justify-between gap-1">
        <div className="flex flex-col gap-0.5 min-w-0">
          <code className="text-[10.5px] text-ink-500 font-mono truncate max-w-[110px]" title={node.out}>
            {node.out}
          </code>
          <span className="text-[11px] font-semibold text-ink-700">{node.records}</span>
        </div>
        <span
          className={`shrink-0 text-[11px] px-1.5 py-0.5 rounded-full font-medium whitespace-nowrap ${
            node.figures.length > 0
              ? 'bg-brand-100 text-brand-700'
              : 'bg-warm-100 text-ink-400'
          }`}
        >
          {node.figures.length > 0 ? `${node.figures.length} 图` : '无图表'}
        </span>
      </div>

      {isSelected && (
        <div className="mt-2 pt-2 border-t border-brand-200">
          <span className="text-[11px] text-brand-600 font-medium flex items-center gap-1">
            <span className="text-[14px] leading-none">▾</span> 查看图表
          </span>
        </div>
      )}
    </button>
  )
}

/* ==================== 流程箭头 ==================== */
function FlowArrow() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-ink-300 shrink-0">
      <path
        d="M9 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

/* ==================== 图片画廊 ==================== */
function FigureGallery({ node }: { node: PipelineNode }) {
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set())
  const echartCount = node.figures.filter(f => ECHARTS_MAP[`${f.sourceDir}/${f.filename}`]).length
  const pngCount = node.figures.length - echartCount

  const handleImageError = (filename: string) => {
    setFailedImages((prev) => new Set(prev).add(filename))
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-[15px] font-semibold text-ink-900">
            {node.phase} · {node.title}
            <span className="ml-2 text-[13px] font-normal text-ink-400">
              共 {node.figures.length} 张图表
            </span>
          </h3>
          <p className="text-[12px] text-ink-500 mt-0.5">{node.desc}</p>
        </div>
        <div className="flex items-center gap-2">
          {pngCount > 0 && (
            <span className="text-[11px] text-ink-400 bg-warm-100 px-2.5 py-1 rounded-full">
              {pngCount} 张 PNG 占位
            </span>
          )}
          <span className="text-[11px] text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full">
            {echartCount} 张交互图表
          </span>
        </div>
      </div>

      {node.figures.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-ink-400">
          <svg viewBox="0 0 24 24" fill="none" className="w-12 h-12 mb-3 text-ink-300">
            <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
            <path d="M3 16l5-5 3 3 5-6 5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <p className="text-[14px] font-medium">该阶段无图表输出</p>
          <p className="text-[12px] mt-1">数据分析产物为 parquet / CSV 文件，请查看对应报告获取详情</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {node.figures.map((fig) => {
            const key = `${fig.sourceDir}/${fig.filename}`
            const ChartComponent = ECHARTS_MAP[key]

            return (
              <FigureCard
                key={key}
                fig={fig}
                echartComponent={ChartComponent}
                imageFailed={failedImages.has(fig.filename)}
                onImageError={() => handleImageError(fig.filename)}
              />
            )
          })}
        </div>
      )}
    </Card>
  )
}

function FigureCard({
  fig,
  echartComponent: ChartComp,
  imageFailed,
  onImageError,
}: {
  fig: PipelineFigure
  echartComponent?: React.FC
  imageFailed: boolean
  onImageError: () => void
}) {
  const url = `${FIGURE_BASE}/${fig.sourceDir}/${fig.filename}`

  return (
    <div className="rounded-lg border border-line bg-white overflow-hidden hover:shadow-cardHover transition-all">
      {/* 图表区 */}
      <div className="bg-[#fafbfd] flex items-center justify-center p-3">
        {ChartComp ? (
          <div className="w-full">
            <ChartComp />
          </div>
        ) : imageFailed ? (
          <div className="flex flex-col items-center gap-2 text-ink-400 py-12">
            <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-ink-300">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="1.5" />
              <path d="M3 16l5-5 3 3 5-6 5 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="8.5" cy="8.5" r="1.5" fill="currentColor" />
              <line x1="3" y1="21" x2="21" y2="3" stroke="#dc2626" strokeWidth="1.2" />
            </svg>
            <span className="text-[11px]">图片加载失败</span>
            <span className="text-[10px] text-ink-300 font-mono">{fig.filename}</span>
          </div>
        ) : (
          <img
            src={url}
            alt={fig.label}
            loading="lazy"
            onError={onImageError}
            className="max-w-full max-h-[350px] object-contain rounded group-hover:scale-[1.02] transition-transform duration-200"
          />
        )}
      </div>

      {/* 标签区 */}
      <div className="px-3 py-2.5 border-t border-line flex items-center justify-between">
        <div>
          <p className="text-[12.5px] font-medium text-ink-800 leading-tight">{fig.label}</p>
          <p className="text-[10.5px] text-ink-400 font-mono mt-0.5">{fig.filename}</p>
        </div>
        <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded ${
          ChartComp
            ? 'bg-brand-100 text-brand-700'
            : 'bg-warm-200 text-ink-500'
        }`}>
          {ChartComp ? '交互图表' : 'PNG 占位'}
        </span>
      </div>
    </div>
  )
}
