import type { ReactNode } from 'react'

interface Props {
  title?: string
  subtitle?: string
  extra?: ReactNode
  children: ReactNode
  className?: string
  bodyClassName?: string
  noPadding?: boolean
}

export default function Card({
  title,
  subtitle,
  extra,
  children,
  className = '',
  bodyClassName = '',
  noPadding = false,
}: Props) {
  return (
    <section className={`card card-hover ${className}`}>
      {(title || extra) && (
        <header className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-line/70">
          <div>
            <h3 className="section-title">{title}</h3>
            {subtitle && (
              <p className="text-[12px] text-ink-400 mt-1 ml-3">{subtitle}</p>
            )}
          </div>
          {extra && <div className="flex items-center gap-2">{extra}</div>}
        </header>
      )}
      <div className={noPadding ? '' : `px-5 py-4 ${bodyClassName}`}>{children}</div>
    </section>
  )
}
