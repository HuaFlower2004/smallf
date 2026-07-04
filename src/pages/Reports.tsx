import { useState, useEffect } from 'react'
import PageHeader from '../components/PageHeader'
import { fetchReports, fetchReportContent } from '../services/api'
import type { ApiReportInfo } from '../types/api'

const nameMap: Record<string, string> = {
  task6_learning_advice: 'Task 6 学习建议报告',
  task7_intervention_plan: 'Task 7 干预方案报告',
  task8_resource_recommendation: 'Task 8 资源推荐报告',
  task3b_problemset_label: 'Task 3b 题集条件掉队标签',
  task4b_problemset_model: 'Task 4b 题集条件建模',
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function renderMarkdown(md: string): string {
  const lines = md.split('\n')
  const htmlParts: string[] = []
  let inTable = false
  let tableRows: string[] = []
  let inList = false
  let listTag = ''

  function flushTable() {
    if (tableRows.length > 0) {
      htmlParts.push('<table class="report-table"><thead>', tableRows[0], '</thead><tbody>')
      for (let i = 2; i < tableRows.length; i++) {
        htmlParts.push(tableRows[i])
      }
      htmlParts.push('</tbody></table>')
      tableRows = []
    }
  }

  function flushList() {
    if (inList) {
      htmlParts.push(`</${listTag}>`)
      inList = false
    }
  }

  for (const raw of lines) {
    const line = raw.replace(/\r$/, '')

    // Table row
    if (line.startsWith('|') && line.endsWith('|')) {
      if (!inTable) {
        flushList()
        inTable = true
      }
      const cells = line.split('|').filter(c => c.trim() !== '')
      // skip separator row like |---|---|
      if (cells.length > 0 && cells[0].trim().startsWith('---')) continue
      const rowHtml = `<tr>${cells.map(c => {
        const trimmed = c.trim()
        // check if it's header
        const isHeader = inTable && tableRows.length === 0
        const tag = isHeader ? 'th' : 'td'
        return `<${tag}>${renderInline(trimmed)}</${tag}>`
      }).join('')}</tr>\n`
      tableRows.push(rowHtml)
      continue
    } else {
      if (inTable) {
        flushTable()
        inTable = false
      }
    }

    flushTable()

    // Empty line
    if (line.trim() === '') {
      flushList()
      htmlParts.push('<br/><br/>')
      continue
    }

    // Headings
    if (line.startsWith('### ')) {
      flushList()
      htmlParts.push(`<h4>${renderInline(line.slice(4))}</h4>`)
      continue
    }
    if (line.startsWith('## ')) {
      flushList()
      htmlParts.push(`<h3>${renderInline(line.slice(3))}</h3>`)
      continue
    }
    if (line.startsWith('# ')) {
      flushList()
      htmlParts.push(`<h2>${renderInline(line.slice(2))}</h2>`)
      continue
    }

    // Unordered list
    if (line.startsWith('- ')) {
      if (!inList || listTag !== 'ul') {
        flushList()
        inList = true
        listTag = 'ul'
        htmlParts.push('<ul>')
      }
      htmlParts.push(`<li>${renderInline(line.slice(2))}</li>`)
      continue
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      if (!inList || listTag !== 'ol') {
        flushList()
        inList = true
        listTag = 'ol'
        htmlParts.push('<ol>')
      }
      htmlParts.push(`<li>${renderInline(line.replace(/^\d+\.\s/, ''))}</li>`)
      continue
    }

    flushList()

    // Regular paragraph
    htmlParts.push(`<p class="para">${renderInline(line)}</p>`)
  }

  flushTable()
  flushList()

  return htmlParts.join('\n')
}

function renderInline(text: string): string {
  const escaped = escapeHtml(text)
  // Inline code: `code`
  let result = escaped.replace(/`([^`]+)`/g, '<code>$1</code>')
  // Bold: **text**
  result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
  // Italic: *text*
  result = result.replace(/\*([^*]+)\*/g, '<em>$1</em>')
  return result
}

export default function Reports() {
  const [reports, setReports] = useState<ApiReportInfo[]>([])
  const [activeName, setActiveName] = useState<string>('')
  const [content, setContent] = useState<string>('')
  const [loadingList, setLoadingList] = useState(true)
  const [loadingContent, setLoadingContent] = useState(false)

  useEffect(() => {
    fetchReports().then(data => {
      if (data) {
        setReports(data)
        if (data.length > 0) setActiveName(data[0].name)
      }
      setLoadingList(false)
    })
  }, [])

  useEffect(() => {
    if (!activeName) return
    setLoadingContent(true)
    setContent('')
    fetchReportContent(activeName).then(text => {
      if (text !== null) setContent(text)
      setLoadingContent(false)
    })
  }, [activeName])

  return (
    <div className="px-7 py-6 max-w-[1920px] mx-auto h-[calc(100vh-104px)] flex flex-col">
      <PageHeader
        title="报告中心"
        description="正式分析报告 · Task 3b / 4b / 6 / 7 / 8"
        breadcrumb={['首页', '报告中心']}
      />

      <div className="grid grid-cols-12 gap-4 flex-1 min-h-0">
        {/* 左侧目录 */}
        <aside className="col-span-3">
          <div className="card h-full overflow-hidden flex flex-col">
            <div className="px-4 py-3 border-b border-line">
              <h3 className="section-title">报告目录</h3>
              <p className="text-[11.5px] text-ink-400 mt-1 ml-3">
                {loadingList ? '加载中...' : `共 ${reports.length} 份报告`}
              </p>
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {loadingList ? (
                <div className="flex items-center justify-center h-32 text-ink-400 text-[13px]">
                  加载中...
                </div>
              ) : (
                reports.map((r) => (
                  <button
                    key={r.name}
                    onClick={() => setActiveName(r.name)}
                    className={`w-full text-left rounded-lg px-3 py-2.5 mb-1 transition-all border ${
                      activeName === r.name
                        ? 'bg-brand-50 border-brand-200 shadow-sm'
                        : 'bg-white border-transparent hover:bg-warm-100 hover:border-line'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10.5px] font-bold tracking-wide px-1.5 h-5 inline-flex items-center rounded ${
                          activeName === r.name
                            ? 'bg-brand-500 text-white'
                            : 'bg-warm-200 text-ink-500'
                        }`}
                      >
                        {r.name}
                      </span>
                      <span className="text-[10.5px] text-ink-400">{formatSize(r.size)}</span>
                    </div>
                    <div
                      className={`text-[13px] font-medium mt-1.5 ${
                        activeName === r.name ? 'text-brand-700' : 'text-ink-700'
                      }`}
                    >
                      {nameMap[r.name] || r.name}
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </aside>

        {/* 右侧正文 */}
        <section className="col-span-9 min-h-0">
          <div className="card h-full flex flex-col min-h-0">
            <article className="flex-1 overflow-y-auto max-w-[860px] mx-auto px-8 py-7 w-full">
              {loadingContent ? (
                <div className="flex items-center justify-center h-64 text-ink-400 text-[13px]">
                  加载报告内容...
                </div>
              ) : content ? (
                <div dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />
              ) : (
                  <div className="flex items-center justify-center h-64 text-ink-400 text-[13px]">
                    暂无报告内容
                  </div>
                )}
              </article>
            </div>
          </section>
        </div>
      </div>
    )
  }
