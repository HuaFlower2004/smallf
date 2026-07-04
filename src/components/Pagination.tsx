interface Props {
  total: number
  current: number
  pageSize: number
  onPage: (p: number) => void
  onPageSize: (s: number) => void
}

export default function Pagination({ total, current, pageSize, onPage, onPageSize }: Props) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const pages = pageList(current, totalPages)

  return (
    <div className="flex items-center justify-between px-1 pt-3 text-[12.5px] text-ink-500">
      <div className="flex items-center gap-3">
        <span>
          共 <span className="text-ink-700 font-medium">{total}</span> 条
        </span>
        <span className="text-ink-300">|</span>
        <label className="flex items-center gap-2">
          每页
          <select
            className="select h-7 w-[78px] text-[12.5px]"
            value={pageSize}
            onChange={(e) => onPageSize(Number(e.target.value))}
          >
            {[10, 20, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n} 条
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-1">
        <PagerBtn disabled={current <= 1} onClick={() => onPage(current - 1)}>
          ‹
        </PagerBtn>
        {pages.map((p, i) =>
          p === '...' ? (
            <span key={`e${i}`} className="px-1.5 text-ink-300">
              …
            </span>
          ) : (
            <PagerBtn key={p} active={p === current} onClick={() => onPage(p)}>
              {p}
            </PagerBtn>
          ),
        )}
        <PagerBtn disabled={current >= totalPages} onClick={() => onPage(current + 1)}>
          ›
        </PagerBtn>
      </div>
    </div>
  )
}

function PagerBtn({
  children,
  active,
  disabled,
  onClick,
}: {
  children: React.ReactNode
  active?: boolean
  disabled?: boolean
  onClick?: () => void
}) {
  const base =
    'min-w-[30px] h-8 px-2 rounded-md text-[12.5px] border transition-all duration-150 flex items-center justify-center'
  const cls = disabled
    ? `${base} bg-warm-100 text-ink-300 border-line cursor-not-allowed`
    : active
      ? `${base} bg-brand-500 text-white border-brand-500 shadow-sm`
      : `${base} bg-white text-ink-700 border-line hover:border-brand-300 hover:text-brand-600 hover:bg-brand-50 cursor-pointer`
  return (
    <button className={cls} disabled={disabled} onClick={onClick}>
      {children}
    </button>
  )
}

function pageList(current: number, total: number): (number | '...')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const res: (number | '...')[] = [1]
  const left = Math.max(2, current - 1)
  const right = Math.min(total - 1, current + 1)
  if (left > 2) res.push('...')
  for (let i = left; i <= right; i++) res.push(i)
  if (right < total - 1) res.push('...')
  res.push(total)
  return res
}
