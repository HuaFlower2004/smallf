import type { ReactNode } from 'react'

interface Props {
  title: string
  description: string
  breadcrumb?: string[]
  actions?: ReactNode
}

export default function PageHeader({ title, description, breadcrumb, actions }: Props) {
  return (
    <div className="flex items-end justify-between pb-4">
      <div>
        {breadcrumb && (
          <div className="text-[12px] text-ink-400 mb-1.5 flex items-center gap-1.5">
            {breadcrumb.map((b, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-ink-300">/</span>}
                <span className={i === breadcrumb.length - 1 ? 'text-ink-700' : ''}>
                  {b}
                </span>
              </span>
            ))}
          </div>
        )}
        <h1 className="text-[22px] font-semibold text-ink-900 tracking-tight">{title}</h1>
        <p className="text-[13px] text-ink-500 mt-1">{description}</p>
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  )
}
