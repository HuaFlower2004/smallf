import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '../components/PageHeader'
import Card from '../components/Card'
import Pagination from '../components/Pagination'
import { fetchStudents } from '../services/api'
import type { ApiStudentsResponse, ApiStudentItem } from '../types/api'

const PAGE_SIZE = 20

export default function HighRiskStudents() {
  const [data, setData] = useState<ApiStudentsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)

  async function load(pageNum: number) {
    setLoading(true)
    setError(null)
    const res = await fetchStudents({
      severity: '高',
      sort: 'n_high_risk_sets',
      order: 'desc',
      page: pageNum,
      limit: PAGE_SIZE,
    })
    if (res) {
      setData(res)
    } else {
      setError('加载高风险学生数据失败')
    }
    setLoading(false)
  }

  useEffect(() => {
    load(page)
  }, [page])

  const students = data?.students ?? []

  return (
    <div className="px-7 py-6 max-w-[1920px] mx-auto">
      <PageHeader
        title="高风险学生"
        description={`共 ${data?.total ?? 0} 名高风险学生需立即关注`}
        breadcrumb={['首页', '高风险学生']}
        actions={
          <Link to="/students" className="btn-ghost">
            ← 返回全部学生
          </Link>
        }
      />

      <Card bodyClassName="!p-0">
        {loading ? (
          <div className="py-20 text-center text-ink-400 text-[13px]">加载中...</div>
        ) : error ? (
          <div className="py-20 text-center text-red-500 text-[13px]">{error}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-head-cell">学生ID</th>
                    <th className="table-head-cell">风险类型</th>
                    <th className="table-head-cell">行为类型</th>
                    <th className="table-head-cell">掉队题集数</th>
                    <th className="table-head-cell">主风险题集</th>
                    <th className="table-head-cell">题集正确率</th>
                    <th className="table-head-cell">反事实风险</th>
                    <th className="table-head-cell">严重度</th>
                    <th className="table-head-cell">诊断摘要</th>
                    <th className="table-head-cell text-right">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {students.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-16 text-center text-ink-400 text-[13px]">
                        暂无高风险学生数据
                      </td>
                    </tr>
                  ) : (
                    students.map((s) => (
                      <HighRiskRow key={s.user_id} s={s} />
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {data && data.pages > 1 && (
              <div className="px-5 py-4">
                <Pagination
                  total={data.total}
                  current={data.page}
                  pageSize={PAGE_SIZE}
                  onPage={setPage}
                  onPageSize={() => {}}
                />
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}

function HighRiskRow({ s }: { s: ApiStudentItem }) {
  return (
    <tr className="hover:bg-brand-50/40 transition-colors group">
      <td className="table-cell font-mono text-[12px]">{s.user_id}</td>
      <td className="table-cell">
        <span className="tag-high">{s.risk_type}</span>
      </td>
      <td className="table-cell">
        <span className="tag-neutral">{s.cluster_name}</span>
      </td>
      <td className="table-cell">
        <strong>{s.n_high_risk_sets}</strong>
      </td>
      <td className="table-cell">{s.primary_problem_set_id || '-'}</td>
      <td className="table-cell">
        <span className={s.primary_correct_rate_on_set < 0.5 ? 'text-risk-high font-semibold' : ''}>
          {s.primary_correct_rate_on_set != null
            ? `${(s.primary_correct_rate_on_set * 100).toFixed(1)}%`
            : '-'}
        </span>
      </td>
      <td className="table-cell">
        <span className={s.max_counterfactual_risk > 0.65 ? 'text-risk-high font-semibold' : ''}>
          {s.max_counterfactual_risk != null ? `${(s.max_counterfactual_risk * 100).toFixed(1)}%` : '-'}
        </span>
      </td>
      <td className="table-cell">
        <SeverityBadge severity={s.risk_severity} />
      </td>
      <td className="table-cell max-w-[280px] text-[12px] text-ink-500 truncate" title={s.diagnosis_summary || ''}>
        {s.diagnosis_summary || '-'}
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
  )
}

function SeverityBadge({ severity }: { severity: string }) {
  if (severity === '高') return <span className="tag-high">高</span>
  if (severity === '中') return <span className="tag-mid">中</span>
  return <span className="tag-low">{severity || '-'}</span>
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5">
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
