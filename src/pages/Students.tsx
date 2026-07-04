import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Pagination from '../components/Pagination'
import { PALETTE } from '../components/chartTheme'
import { fetchStudents, fetchFilterOptions } from '../services/api'
import type { ApiStudentsResponse, ApiFilterOptions } from '../types/api'

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

const SEVERITY_OPTIONS = [
  { value: '', label: '全部严重度' },
  { value: '高', label: '高' },
  { value: '中', label: '中' },
  { value: '低', label: '低' },
]

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: 'n_high_risk_sets', label: '掉队题集数' },
  { value: 'max_counterfactual_risk', label: '反事实风险' },
  { value: 'primary_correct_rate_on_set', label: '主题集正确率' },
]

export default function Students() {
  const [data, setData] = useState<ApiStudentsResponse | null>(null)
  const [options, setOptions] = useState<ApiFilterOptions | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // 筛选状态
  const [riskType, setRiskType] = useState('')
  const [cluster, setCluster] = useState('')
  const [primarySet, setPrimarySet] = useState('')
  const [severity, setSeverity] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [sort, setSort] = useState('n_high_risk_sets')
  const [order, setOrder] = useState<'desc' | 'asc'>('desc')

  // 加载筛选选项
  useEffect(() => {
    fetchFilterOptions().then((res) => {
      if (res) setOptions(res)
    })
  }, [])

  // 加载学生列表
  useEffect(() => {
    loadStudents()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [riskType, cluster, primarySet, severity, search, page, pageSize, sort, order])

  async function loadStudents() {
    setLoading(true)
    setError(null)
    try {
      const res = await fetchStudents({
        risk_type: riskType || undefined,
        cluster: cluster || undefined,
        primary_set: primarySet || undefined,
        severity: severity || undefined,
        search: search || undefined,
        sort,
        order,
        page,
        limit: pageSize,
      })
      if (res) {
        setData(res)
      } else {
        setError('获取学生列表失败，请稍后重试')
      }
    } catch {
      setError('网络异常，无法连接服务器')
    } finally {
      setLoading(false)
    }
  }

  function handleSearch(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const val = (fd.get('keyword') as string) || ''
    setSearch(val)
    setPage(1)
  }

  function toggleSort(key: string) {
    if (sort === key) {
      setOrder(order === 'desc' ? 'asc' : 'desc')
    } else {
      setSort(key)
      setOrder('desc')
    }
    setPage(1)
  }

  function clearFilters() {
    setRiskType('')
    setCluster('')
    setPrimarySet('')
    setSeverity('')
    setSearch('')
    setPage(1)
  }

  const hasFilters = riskType || cluster || primarySet || severity || search
  const students = data?.students ?? []
  const total = data?.total ?? 0
  const pages = data?.pages ?? 0

  return (
    <div className="px-7 py-6 max-w-[1920px] mx-auto">
      <PageHeader
        title="学生管理"
        description="按风险类型 / 行为类型 / 题集筛选与检索，点击学生进入完整诊断链路"
        breadcrumb={['首页', '学生管理']}
        actions={null}
      />

      {/* 筛选行 */}
      <Card bodyClassName="!py-3">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          {/* 风险类型 */}
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-ink-500 mr-1">风险类型</span>
            <select
              className="select w-36"
              value={riskType}
              onChange={(e) => {
                setRiskType(e.target.value)
                setPage(1)
              }}
            >
              <option value="">全部类型</option>
              {(options?.risk_types ?? []).map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* 行为类型 */}
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-ink-500">行为类型</span>
            <select
              className="select w-36"
              value={cluster}
              onChange={(e) => {
                setCluster(e.target.value)
                setPage(1)
              }}
            >
              <option value="">全部类型</option>
              {(options?.clusters ?? []).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* 主风险题集 */}
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-ink-500">主风险题集</span>
            <select
              className="select w-40"
              value={primarySet}
              onChange={(e) => {
                setPrimarySet(e.target.value)
                setPage(1)
              }}
            >
              <option value="">全部题集</option>
              {(options?.problem_sets ?? []).map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* 严重度 */}
          <div className="flex items-center gap-2">
            <span className="text-[12px] text-ink-500">严重度</span>
            <select
              className="select w-24"
              value={severity}
              onChange={(e) => {
                setSeverity(e.target.value)
                setPage(1)
              }}
            >
              {SEVERITY_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* 搜索 */}
          <div className="flex items-center gap-2 ml-auto">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <SearchIcon className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-ink-300" />
                <input
                  name="keyword"
                  className="input pl-8 w-56"
                  placeholder="搜索学生ID…"
                  defaultValue={search}
                />
              </div>
            </form>
            {hasFilters && (
              <button className="btn-ghost h-9" onClick={clearFilters}>
                清除筛选
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* 列表 */}
      <div className="mt-4">
        <Card bodyClassName="!p-0">
          {/* Loading 状态 */}
          {loading && (
            <div className="flex items-center justify-center py-20">
              <LoadingSpinner />
            </div>
          )}

          {/* Error 状态 */}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <ErrorIcon />
              <p className="text-ink-400 text-[13px]">{error}</p>
              <button className="btn-primary h-9 px-5 text-[13px]" onClick={loadStudents}>
                重试
              </button>
            </div>
          )}

          {/* Empty 状态 */}
          {!loading && !error && students.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <EmptyIcon />
              <p className="text-ink-400 text-[13px]">没有匹配的学生记录</p>
              {hasFilters && (
                <button className="btn-ghost h-9 text-[13px]" onClick={clearFilters}>
                  清除筛选条件
                </button>
              )}
            </div>
          )}

          {/* 表格 */}
          {!loading && !error && students.length > 0 && (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="table-head-cell w-10">
                        <input type="checkbox" className="accent-brand-500" />
                      </th>
                      <th className="table-head-cell">学生 ID</th>
                      <th className="table-head-cell">行为类型</th>
                      <SortableTh label="掉队题集数" k="n_high_risk_sets" cur={sort} dir={order} onClick={toggleSort} />
                      <th className="table-head-cell">主风险题集</th>
                      <th className="table-head-cell">风险类型</th>
                      <th className="table-head-cell">严重度</th>
                      <SortableTh label="反事实风险" k="max_counterfactual_risk" cur={sort} dir={order} onClick={toggleSort} />
                      <SortableTh label="主集正确率" k="primary_correct_rate_on_set" cur={sort} dir={order} onClick={toggleSort} />
                      <th className="table-head-cell">诊断摘要</th>
                      <th className="table-head-cell text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.user_id} className="group hover:bg-brand-50/40 transition-colors">
                        <td className="table-cell">
                          <input type="checkbox" className="accent-brand-500" />
                        </td>
                        <td className="table-cell">
                          <div className="font-mono text-[12.5px] text-ink-900">{s.user_id}</div>
                        </td>
                        <td className="table-cell">
                          <ClusterTag label={s.cluster_name} />
                        </td>
                        <td className="table-cell tabular-nums font-medium text-center">{s.n_high_risk_sets}</td>
                        <td className="table-cell max-w-[140px]" title={s.primary_problem_set_name}>
                          <div className="truncate text-[12.5px]">{s.primary_problem_set_name || s.primary_problem_set_id}</div>
                        </td>
                        <td className="table-cell">
                          <RiskTypeTag type={s.risk_type} />
                        </td>
                        <td className="table-cell">
                          <SeverityTag severity={s.risk_severity} />
                        </td>
                        <td className="table-cell">
                          <RiskBar value={s.max_counterfactual_risk} />
                        </td>
                        <td className="table-cell tabular-nums">
                          {(s.primary_correct_rate_on_set * 100).toFixed(1)}%
                        </td>
                        <td className="table-cell max-w-[200px]" title={s.diagnosis_summary}>
                          <div className="truncate text-[12px] text-ink-500">{s.diagnosis_summary}</div>
                        </td>
                        <td className="table-cell text-right">
                          <Link
                            to={`/students/${s.user_id}`}
                            className="inline-flex items-center gap-1 text-[12px] text-brand-600 hover:text-brand-700 font-medium opacity-70 group-hover:opacity-100 transition-opacity"
                          >
                            诊断 <ArrowIcon />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="px-5 pb-4">
                <Pagination
                  total={total}
                  current={page}
                  pageSize={pageSize}
                  onPage={setPage}
                  onPageSize={(s) => {
                    setPageSize(s)
                    setPage(1)
                  }}
                />
              </div>
            </>
          )}
        </Card>
      </div>
    </div>
  )
}

// ── 子组件 ──

function SortableTh({
  label,
  k,
  cur,
  dir,
  onClick,
}: {
  label: string
  k: string
  cur: string
  dir: 'desc' | 'asc'
  onClick: (k: string) => void
}) {
  const active = cur === k
  return (
    <th className="table-head-cell">
      <button
        onClick={() => onClick(k)}
        className={`inline-flex items-center gap-1 hover:text-brand-600 transition-colors ${
          active ? 'text-brand-600' : ''
        }`}
      >
        {label}
        <span className={`text-[10px] ${active ? 'opacity-100' : 'opacity-30'}`}>
          {active && dir === 'asc' ? '▲' : '▼'}
        </span>
      </button>
    </th>
  )
}

const RISK_TYPE_STYLES: Record<string, string> = {
  '活跃衰减型': 'bg-orange-50 text-orange-700 border-orange-200',
  '高阶失分型': 'bg-red-50 text-red-700 border-red-200',
  '知识点断层型': 'bg-green-50 text-green-700 border-green-200',
  '挣扎型': 'bg-blue-50 text-blue-700 border-blue-200',
}

function RiskTypeTag({ type }: { type: string }) {
  const cls = RISK_TYPE_STYLES[type] || 'bg-warm-100 text-ink-600 border-line'
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-[11.5px] font-medium border ${cls}`}>
      {type}
    </span>
  )
}

const SEVERITY_STYLES: Record<string, string> = {
  '高': 'tag-high',
  '中': 'tag-mid',
  '低': 'tag-low',
}

function SeverityTag({ severity }: { severity: string }) {
  const cls = SEVERITY_STYLES[severity] || 'tag-neutral'
  const label = severity || '未知'
  return <span className={cls}>{label}</span>
}

function ClusterTag({ label }: { label: string }) {
  return <span className="tag-neutral">{label || '-'}</span>
}

function RiskBar({ value }: { value: number }) {
  const color = value > 0.65 ? PALETTE.high : value > 0.4 ? PALETTE.mid : PALETTE.low
  return (
    <div className="flex items-center gap-2">
      <div className="w-20 h-1.5 rounded-full bg-warm-200 overflow-hidden">
        <div
          className="h-full rounded-full transition-all"
          style={{ width: `${Math.min(value, 1) * 100}%`, background: color }}
        />
      </div>
      <span className="text-[12px] font-semibold tabular-nums w-9" style={{ color }}>
        {value.toFixed(2)}
      </span>
    </div>
  )
}

function LoadingSpinner() {
  return (
    <div className="flex flex-col items-center gap-3">
      <svg className="animate-spin h-8 w-8 text-brand-500" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" className="opacity-25" />
        <path
          d="M4 12a8 8 0 018-8"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          className="opacity-75"
        />
      </svg>
      <span className="text-ink-400 text-[13px]">加载中…</span>
    </div>
  )
}

function ErrorIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-red-400">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 8v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="12" cy="16" r="0.8" fill="currentColor" />
    </svg>
  )
}

function EmptyIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-10 h-10 text-ink-300">
      <rect x="3" y="3" width="18" height="18" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 12h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  )
}

function SearchIcon({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-3.2-3.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
