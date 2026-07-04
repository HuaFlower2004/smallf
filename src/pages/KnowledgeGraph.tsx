import { useEffect, useRef, useState, useCallback } from 'react'
import G6, { Graph, IG6GraphEvent } from '@antv/g6'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import { fetchKnowledgeGraph } from '../services/api'
import type { ApiKnowledgeGraph, ApiGraphNode, ApiGraphEdge } from '../types/api'

// ── 节点类型元数据：颜色 / 浅底 / 形状 / 大小 / 中文名 ──
interface TypeMeta {
  color: string
  light: string
  shape: 'circle' | 'diamond' | 'rect' | 'triangle'
  size: number
  cn: string
  icon: string
}
const TYPE_META: Record<string, TypeMeta> = {
  Student: { color: '#3A82F6', light: '#DBEAFE', shape: 'circle', size: 22, cn: '学生', icon: 'S' },
  Cluster: { color: '#7C5CFF', light: '#EDE9FE', shape: 'rect', size: 24, cn: '行为类型', icon: 'C' },
  ProblemSet: { color: '#E89B2C', light: '#FEF3C7', shape: 'diamond', size: 26, cn: '题集', icon: 'P' },
  RiskType: { color: '#DC3D43', light: '#FEE2E2', shape: 'triangle', size: 24, cn: '风险类型', icon: 'R' },
  Problem: { color: '#0EA5E9', light: '#E0F2FE', shape: 'circle', size: 16, cn: '题目', icon: 'Q' },
  Concept: { color: '#10B981', light: '#D1FAE5', shape: 'circle', size: 13, cn: '概念', icon: 'K' },
}
const fallbackMeta: TypeMeta = { color: '#94A3B8', light: '#F1F5F9', shape: 'circle', size: 14, cn: '其他', icon: '·' }
function metaOf(type?: string) { return (type && TYPE_META[type]) || fallbackMeta }

// ── 边关系样式 ──
function edgeStyleFromRelation(rel: string, dimmed = false) {
  const opacity = dimmed ? 0.12 : 0.55
  const base = { lineWidth: 1, opacity, endArrow: false, lineDash: [] as number[] }
  if (!rel) return { ...base, stroke: '#C7D6EA' }
  const r = rel.toLowerCase()
  if (r.includes('risk') || r.includes('风险')) return { ...base, stroke: '#FCA5A5', lineWidth: 1.4 }
  if (r === 'belongs_to' || r === 'classified_as') return { ...base, stroke: '#C7D6EA' }
  if (r === 'dropped_on') return { ...base, stroke: '#F87171', lineWidth: 1.4 }
  if (r === 'recommended') return { ...base, stroke: '#60A5FA', lineDash: [5, 4] }
  return { ...base, stroke: '#CBD5E1' }
}

const RELATION_LABELS: Record<string, string> = {
  belongs_to: '属于',
  classified_as: '分类为',
  dropped_on: '掉队',
  recommended: '推荐',
  in_set: '属于题集',
  has_concept: '涉及',
}

function toG6Node(n: ApiGraphNode) {
  const type = n.type || 'Concept'
  const m = metaOf(type)
  return {
    id: n.id,
    label: n.label,
    type: m.shape,
    size: m.size,
    _type: type,
    _color: n.color || m.color,
    _light: m.light,
    _cluster: n.cluster,
    _risk_type: n.risk_type,
    _bloom: n.bloom,
    _difficulty: n.difficulty,
  }
}

function toG6Edge(e: ApiGraphEdge, idx: number) {
  const rel = e.relation || ''
  return {
    id: `e${idx}`,
    source: e.source,
    target: e.target,
    label: RELATION_LABELS[rel] || rel,
    data: { relation: rel },
  }
}

export default function KnowledgeGraph() {
  const containerRef = useRef<HTMLDivElement>(null)
  const graphRef = useRef<Graph | null>(null)

  const [graphData, setGraphData] = useState<ApiKnowledgeGraph | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [focusStudent, setFocusStudent] = useState<string | null>(null)
  const [keyword, setKeyword] = useState('')
  const [selected, setSelected] = useState<ApiGraphNode | null>(null)
  const [hoverInfo, setHoverInfo] = useState<{ node: ApiGraphNode; x: number; y: number } | null>(null)
  const [highlightType, setHighlightType] = useState<string | null>(null)

  const typeCounts: Record<string, number> = {}
  if (graphData) {
    graphData.nodes.forEach((n) => {
      const t = n.type || 'Concept'
      typeCounts[t] = (typeCounts[t] || 0) + 1
    })
  }

  const loadGraph = useCallback(async (studentId?: string) => {
    setLoading(true); setError(null); setSelected(null)
    const data = await fetchKnowledgeGraph(studentId)
    if (data && data.nodes && data.edges) setGraphData(data)
    else { setError('加载图谱数据失败，请稍后重试'); setGraphData(null) }
    setLoading(false)
  }, [])

  useEffect(() => { loadGraph() }, [])
  useEffect(() => { loadGraph(focusStudent || undefined) }, [focusStudent, loadGraph])

  // ── G6 渲染 ──
  useEffect(() => {
    if (!containerRef.current || !graphData) return
    const width = containerRef.current.offsetWidth
    const height = containerRef.current.offsetHeight

    const graph = new G6.Graph({
      container: containerRef.current,
      width, height,
      layout: {
        type: 'force',
        preventOverlap: true,
        nodeSize: 40,
        nodeStrength: -260,
        edgeStrength: 0.6,
        collideStrength: 1.0,
        linkDistance: 140,
        alpha: 0.4,
        alphaDecay: 0.025,
        alphaMin: 0.01,
        forceSimulation: null,
      },
      defaultNode: {
        type: 'circle',
        size: 20,
        style: (d: any) => ({
          fill: d._light || '#F1F5F9',
          stroke: d._color || '#94A3B8',
          lineWidth: 2.5,
          cursor: 'pointer',
          shadowColor: 'rgba(15,30,54,0.12)',
          shadowBlur: 8,
        }),
        labelCfg: {
          style: { fill: '#1E293B', fontSize: 11, fontWeight: 500, background: { fill: '#ffffff', padding: [2, 4, 2, 4], radius: 3 } as any },
          position: 'bottom', offset: 8,
        },
      },
      defaultEdge: {
        type: 'line',
        size: 1,
        color: '#CBD5E1',
        style: (e: any) => {
          const rel = e?.model?.data?.relation || ''
          return edgeStyleFromRelation(rel)
        },
        labelCfg: {
          style: { fill: '#64748B', fontSize: 9, background: { fill: '#ffffff', padding: [1, 3, 1, 3], radius: 2 } as any },
          refY: 4, autoRotate: true,
        },
      },
      modes: { default: ['drag-canvas', 'zoom-canvas', 'drag-node', 'wheel-zoom'] },
      nodeStateStyles: {
        hover: { shadowBlur: 20, shadowColor: 'rgba(30,102,240,0.5)', lineWidth: 3.5 },
        selected: { lineWidth: 4, stroke: '#0F1E36', shadowBlur: 18, shadowColor: 'rgba(15,30,54,0.45)' },
        dim: { opacity: 0.18 },
      },
      edgeStateStyles: {
        hover: { lineWidth: 2.2, stroke: '#1E66F0', opacity: 1 },
        dim: { opacity: 0.05 },
        highlight: { opacity: 1, stroke: '#1E66F0', lineWidth: 2 },
      },
      animate: true,
    })

    const nodes = graphData.nodes.map(toG6Node)
    const edges = graphData.edges.map((e, i) => ({ ...toG6Edge(e, i) }))
    graph.data({ nodes, edges })
    graph.render()

    // 隐藏所有边标签（hover 时才显示）
    graph.getEdges().forEach((edge) => {
      const model = edge.getModel() as any
      model.label = ''
      graph.refreshItem(edge)
    })

    const applyHighlight = (type: string | null) => {
      graph.getNodes().forEach((node) => {
        const m = node.getModel() as any
        if (!type) graph.setItemState(node, 'dim', false)
        else graph.setItemState(node, 'dim', m._type !== type)
      })
      graph.getEdges().forEach((edge) => {
        if (!type) graph.setItemState(edge, 'dim', false)
      })
    }
    ;(graph as any)._applyHighlight = applyHighlight

    graph.on('node:mouseenter', (e: IG6GraphEvent) => {
      const node = e.item; if (!node) return
      graph.setItemState(node, 'hover', true)
      graph.getEdges().forEach((edge) => {
        if (edge.getSource() === node || edge.getTarget() === node) {
          graph.setItemState(edge, 'hover', true)
          const model = edge.getModel() as any
          model.label = model.label || RELATION_LABELS[model.data?.relation] || ''
          graph.refreshItem(edge)
        }
      })
      const model = node.getModel() as any
      const point = graph.getCanvasByPoint(model.x, model.y)
      setHoverInfo({
        node: {
          id: model.id, label: model.label, type: model._type,
          color: model._color, cluster: model._cluster, risk_type: model._risk_type,
          bloom: model._bloom, difficulty: model._difficulty,
        },
        x: point.x, y: point.y,
      })
    })
    graph.on('node:mouseleave', (e: IG6GraphEvent) => {
      if (!e.item) return
      graph.setItemState(e.item, 'hover', false)
      graph.getEdges().forEach((edge) => {
        graph.setItemState(edge, 'hover', false)
        const model = edge.getModel() as any
        model.label = ''
        graph.refreshItem(edge)
      })
      setHoverInfo(null)
    })
    graph.on('node:click', (e: IG6GraphEvent) => {
      const model = e.item?.getModel() as any
      if (!model) return
      const node: ApiGraphNode = {
        id: model.id, label: model.label, type: model._type || 'Concept',
        color: model._color, cluster: model._cluster, risk_type: model._risk_type,
        bloom: model._bloom, difficulty: model._difficulty,
      }
      setSelected(node)
    })
    graph.on('canvas:click', () => setSelected(null))
    graphRef.current = graph

    const handleResize = () => {
      if (!containerRef.current || !graphRef.current) return
      graphRef.current.changeSize(containerRef.current.offsetWidth, containerRef.current.offsetHeight)
    }
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      graph.destroy()
      graphRef.current = null
    }
  }, [graphData])

  // 图例点击高亮
  useEffect(() => {
    const g = graphRef.current as any
    if (g && g._applyHighlight) g._applyHighlight(highlightType)
  }, [highlightType, graphData])

  // 搜索定位
  useEffect(() => {
    if (!graphRef.current || !keyword || !graphData) return
    const g = graphRef.current
    const target = graphData.nodes.find((n) => n.label.toLowerCase().includes(keyword.trim().toLowerCase()))
    if (target) {
      g.focusItem(target.id, true, { easing: 'easeCubic', duration: 500 })
      const item = g.findById(target.id)
      if (item) {
        g.setItemState(item, 'selected', true)
        setSelected(target)
        setTimeout(() => g.setItemState(item, 'selected', false), 2000)
      }
    }
  }, [keyword, graphData])

  const fitView = () => graphRef.current?.fitView(40)
  const zoomIn = () => { const g = graphRef.current; if (g) g.zoomTo(g.getZoom() * 1.25, g.getGraphCenterPoint()) }
  const zoomOut = () => { const g = graphRef.current; if (g) g.zoomTo(g.getZoom() / 1.25, g.getGraphCenterPoint()) }

  const handleSearchStudent = () => {
    const trimmed = keyword.trim()
    if (!trimmed) return
    setFocusStudent(trimmed)
  }
  const handleGlobalView = () => { setFocusStudent(null); setKeyword('') }

  const relatedNodes = selected && graphData
    ? graphData.edges
        .filter((e) => e.source === selected.id || e.target === selected.id)
        .map((e) => {
          const otherId = e.source === selected.id ? e.target : e.source
          return { node: graphData.nodes.find((n) => n.id === otherId), rel: e.relation }
        })
        .filter((x): x is { node: ApiGraphNode; rel: string } => x.node != null)
    : []

  if (loading) {
    return (
      <div className="px-7 py-6 max-w-[1920px] mx-auto">
        <PageHeader title="知识图谱" description="学生 · 题集 · 知识点关系网络" breadcrumb={['首页', '知识图谱']} />
        <Card bodyClassName="!p-0" noPadding>
          <div className="flex items-center justify-center" style={{ height: 660 }}>
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-2 border-brand-200 border-t-brand-500 rounded-full animate-spin" />
              <div className="text-ink-400 text-[13px]">图谱加载中...</div>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  if (error) {
    return (
      <div className="px-7 py-6 max-w-[1920px] mx-auto">
        <PageHeader title="知识图谱" description="学生 · 题集 · 知识点关系网络" breadcrumb={['首页', '知识图谱']} />
        <Card bodyClassName="!p-0" noPadding>
          <div className="flex items-center justify-center" style={{ height: 660 }}>
            <div className="text-center">
              <div className="text-risk-high text-[16px] mb-2">加载失败</div>
              <div className="text-ink-400 text-[13px] mb-4">{error}</div>
              <button className="btn-primary" onClick={() => loadGraph(focusStudent || undefined)}>重新加载</button>
            </div>
          </div>
        </Card>
      </div>
    )
  }

  const isFocusMode = focusStudent !== null
  const totalNodes = graphData?.nodes.length ?? 0
  const totalEdges = graphData?.edges.length ?? 0
  const legendTypes = graphData ? [...new Set(graphData.nodes.map((n) => n.type || 'Concept'))].sort() : []

  return (
    <div className="px-7 py-6 max-w-[1920px] mx-auto">
      <PageHeader
        title="知识图谱"
        description={isFocusMode ? `学生 ${focusStudent} 的聚焦图谱 · 深度 2 层` : '全局知识图谱 · 学生、题集、知识点关系网络'}
        breadcrumb={['首页', '知识图谱']}
        actions={
          <>
            <div className="relative">
              <SearchIcon className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-300" />
              <input
                className="input pl-8 w-64"
                placeholder={isFocusMode ? `聚焦: ${focusStudent} (回车搜索节点)` : '搜索节点 / 输入学生ID 聚焦…'}
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSearchStudent() }}
              />
            </div>
            {isFocusMode ? (
              <button className="btn-primary text-[12px]" onClick={handleGlobalView}>
                ← 返回全局视图
              </button>
            ) : (
              <button className="btn-ghost text-[12px]" onClick={handleSearchStudent} title="输入学生ID后点击聚焦">
                聚焦学生
              </button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-12 gap-4">
        {/* 图谱主体 */}
        <div className="col-span-9">
          <Card bodyClassName="!p-0" noPadding>
            <div className="relative">
              {/* 渐变背景 */}
              <div
                ref={containerRef}
                className="w-full rounded-xl2 overflow-hidden"
                style={{
                  height: 660,
                  background: 'radial-gradient(circle at 30% 20%, #f8fafc 0%, #eef2f7 55%, #e2e8f0 100%)',
                }}
              />

              {/* 图例（左上，可点击高亮） */}
              {graphData && (
                <div className="absolute top-4 left-4 bg-white/95 backdrop-blur border border-line rounded-xl px-3.5 py-3 shadow-card max-w-[210px]">
                  <div className="text-[11px] font-semibold text-ink-600 mb-2 flex items-center justify-between">
                    <span>节点类型</span>
                    {highlightType && (
                      <button onClick={() => setHighlightType(null)} className="text-[10px] text-brand-600 hover:underline">清除</button>
                    )}
                  </div>
                  <div className="space-y-1 text-[11.5px]">
                    {legendTypes.map((t) => {
                      const m = metaOf(t)
                      const active = highlightType === t
                      return (
                        <button
                          key={t}
                          onClick={() => setHighlightType(active ? null : t)}
                          className={`w-full flex items-center gap-2 px-1.5 py-1 rounded-md transition-colors ${
                            active ? 'bg-brand-50 ring-1 ring-brand-200' : 'hover:bg-warm-50'
                          }`}
                        >
                          <TypeGlyph meta={m} size={14} />
                          <span className="text-ink-700 flex-1 text-left">{m.cn}</span>
                          <span className="text-ink-400 tabular-nums">{typeCounts[t] ?? 0}</span>
                        </button>
                      )
                    })}
                  </div>
                  <div className="mt-2.5 pt-2 border-t border-line/70 text-[10.5px] text-ink-400">
                    {totalNodes} 节点 · {totalEdges} 关系
                    {isFocusMode && <span className="ml-1 text-brand-500 font-medium">[聚焦]</span>}
                    {highlightType && <div className="text-brand-600 mt-0.5">已高亮：{metaOf(highlightType).cn}</div>}
                  </div>
                </div>
              )}

              {/* 浮动工具栏（右上） */}
              <div className="absolute top-4 right-4 flex flex-col gap-1.5 bg-white/95 backdrop-blur border border-line rounded-xl p-1.5 shadow-card">
                <ToolBtn onClick={zoomIn} title="放大"><PlusIcon /></ToolBtn>
                <ToolBtn onClick={zoomOut} title="缩小"><MinusIcon /></ToolBtn>
                <div className="h-px bg-line my-0.5" />
                <ToolBtn onClick={fitView} title="适应屏幕"><FitIcon /></ToolBtn>
              </div>

              {/* 操作提示（左下） */}
              <div className="absolute bottom-4 left-4 text-[11px] text-ink-500 bg-white/90 backdrop-blur border border-line rounded-lg px-3 py-1.5 shadow-sm flex items-center gap-3">
                <span className="flex items-center gap-1"><span className="text-ink-400">🖱</span> 滚轮缩放</span>
                <span className="w-px h-3 bg-line" />
                <span>拖拽节点 / 画布</span>
                <span className="w-px h-3 bg-line" />
                <span>点击节点查看详情</span>
              </div>

              {/* hover 浮层 */}
              {hoverInfo && <HoverCard node={hoverInfo.node} x={hoverInfo.x} y={hoverInfo.y} />}
            </div>
          </Card>
        </div>

        {/* 右侧详情面板 */}
        <div className="col-span-3 space-y-4">
          <Card title="节点详情">
            {selected ? renderNodeDetail(selected, relatedNodes) : (
              <div className="py-10 text-center text-ink-400 text-[12.5px]">
                <div className="text-[32px] mb-2 opacity-30">◌</div>
                <p>点击图谱中的节点</p>
                <p className="text-[11px] mt-1">查看详情与关联关系</p>
              </div>
            )}
          </Card>

          {isFocusMode && (
            <Card title="聚焦模式">
              <div className="text-[12px] text-ink-500 leading-relaxed">
                当前聚焦学生 <span className="font-semibold text-brand-600">{focusStudent}</span>，
                展示其行为类型、风险分类、掉队题集与推荐题目构成的局部网络。
              </div>
            </Card>
          )}

          {!isFocusMode && (
            <Card title="使用提示">
              <ul className="text-[11.5px] text-ink-500 space-y-1.5 leading-relaxed list-disc pl-4">
                <li>点击左上图例可<strong className="text-ink-700">高亮</strong>某一类型</li>
                <li>悬停节点显示<strong className="text-ink-700">关系标签</strong></li>
                <li>输入完整学生 ID 可进入<strong className="text-ink-700">聚焦模式</strong></li>
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

/* ============ 详情渲染 ============ */
function renderNodeDetail(node: ApiGraphNode, related: { node: ApiGraphNode; rel: string }[]) {
  const type = node.type || 'Concept'
  const m = metaOf(type)
  return (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center text-[15px] font-bold shadow-sm" style={{ background: m.light, color: m.color }}>
          {m.icon}
        </div>
        <div className="min-w-0">
          <div className="text-[15px] font-semibold text-ink-900 truncate">{node.label}</div>
          <div className="text-[11.5px]" style={{ color: m.color }}>{m.cn}</div>
        </div>
      </div>

      <div className="rounded-lg border border-line p-3 bg-warm-50/50 space-y-1.5 text-[12px]">
        <InfoRow label="ID" value={node.id} />
        {node.risk_type && <InfoRow label="风险类型" value={node.risk_type} />}
        {node.cluster && <InfoRow label="行为聚类" value={node.cluster} />}
        {node.bloom !== undefined && <InfoRow label="Bloom 认知维度" value={String(node.bloom)} />}
        {node.difficulty !== undefined && <InfoRow label="难度" value={`${(node.difficulty * 100).toFixed(0)}%`} />}
      </div>

      {related.length > 0 && (
        <div className="mt-3">
          <div className="text-[11px] font-semibold text-ink-500 mb-1.5">关联节点（{related.length}）</div>
          <div className="space-y-1 max-h-[180px] overflow-y-auto">
            {related.slice(0, 12).map(({ node: rn, rel }, i) => {
              const rm = metaOf(rn.type)
              return (
                <div key={i} className="flex items-center gap-2 text-[11.5px] py-0.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: rm.color }} />
                  <span className="text-ink-700 truncate flex-1">{rn.label}</span>
                  <span className="text-ink-400 shrink-0">{RELATION_LABELS[rel] || rel}</span>
                </div>
              )
            })}
            {related.length > 12 && <div className="text-[10.5px] text-ink-400 pt-0.5">还有 {related.length - 12} 个…</div>}
          </div>
        </div>
      )}
    </div>
  )
}

/* ============ 子组件 ============ */
function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-ink-500 shrink-0">{label}</span>
      <span className="font-medium text-ink-800 text-right truncate max-w-[150px]" title={value}>{value}</span>
    </div>
  )
}

function ToolBtn({ onClick, title, children }: { onClick: () => void; title: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={title}
      className="w-8 h-8 flex items-center justify-center rounded-lg text-ink-600 hover:bg-brand-50 hover:text-brand-600 transition-colors"
    >
      {children}
    </button>
  )
}

function TypeGlyph({ meta, size = 14 }: { meta: TypeMeta; size?: number }) {
  const s = size
  if (meta.shape === 'diamond') return <span style={{ width: s, height: s, background: meta.light, border: `2px solid ${meta.color}`, transform: 'rotate(45deg)' }} className="inline-block rounded-sm shrink-0" />
  if (meta.shape === 'triangle') return <span style={{ width: 0, height: 0, borderLeft: `${s / 2}px solid transparent`, borderRight: `${s / 2}px solid transparent`, borderBottom: `${s}px solid ${meta.color}` }} className="inline-block shrink-0" />
  if (meta.shape === 'rect') return <span style={{ width: s, height: s, background: meta.light, border: `2px solid ${meta.color}` }} className="inline-block rounded shrink-0" />
  return <span style={{ width: s, height: s, background: meta.light, border: `2px solid ${meta.color}` }} className="inline-block rounded-full shrink-0" />
}

function HoverCard({ node, x, y }: { node: ApiGraphNode; x: number; y: number }) {
  const m = metaOf(node.type)
  // 避免超出右边界
  const left = Math.min(x + 16, 560)
  const top = Math.max(y - 10, 8)
  return (
    <div
      className="absolute z-20 bg-white/97 backdrop-blur border border-line rounded-lg px-3 py-2 shadow-lg pointer-events-none"
      style={{ left, top, maxWidth: 220 }}
    >
      <div className="flex items-center gap-1.5 mb-1">
        <span className="w-2 h-2 rounded-full" style={{ background: m.color }} />
        <span className="text-[11px] font-semibold text-ink-700">{node.label}</span>
        <span className="text-[10px] px-1 rounded" style={{ background: m.light, color: m.color }}>{m.cn}</span>
      </div>
      <div className="text-[10.5px] text-ink-500 space-y-0.5">
        {node.risk_type && <div>风险：<span className="text-ink-700">{node.risk_type}</span></div>}
        {node.cluster && <div>聚类：<span className="text-ink-700">{node.cluster}</span></div>}
        {node.difficulty !== undefined && <div>难度：<span className="text-ink-700">{(node.difficulty * 100).toFixed(0)}%</span></div>}
        <div className="text-ink-400 font-mono truncate">{node.id}</div>
      </div>
    </div>
  )
}

/* ============ 图标 ============ */
function SearchIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3.2-3.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
function PlusIcon() {
  return <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
}
function MinusIcon() {
  return <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4"><path d="M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
}
function FitIcon() {
  return <svg viewBox="0 0 24 24" fill="none" className="w-4 h-4"><path d="M4 9V5a1 1 0 011-1h4M20 9V5a1 1 0 00-1-1h-4M4 15v4a1 1 0 001 1h4M20 15v4a1 1 0 01-1 1h-4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
}
