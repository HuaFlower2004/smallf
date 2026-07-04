import type { ReactNode } from 'react'

interface Props {
  label: string
  value: ReactNode
  unit?: string
  trend?: { value: string; dir: 'up' | 'down' | 'flat' }
  icon: ReactNode
  accent: 'brand' | 'high' | 'mid' | 'low'
  sub?: string
}

const ACCENTS = {
  brand: { bg: 'bg-brand-50', text: 'text-brand-600', ring: 'ring-brand-100' },
  high: { bg: 'bg-risk-high/10', text: 'text-risk-high', ring: 'ring-risk-high/15' },
  mid: { bg: 'bg-risk-mid/12', text: 'text-risk-mid', ring: 'ring-risk-mid/15' },
  low: { bg: 'bg-risk-low/12', text: 'text-risk-low', ring: 'ring-risk-low/15' },
}

export default function KpiCard({ label, value, unit, trend, icon, accent, sub }: Props) {
  const a = ACCENTS[accent]
  return (
    <div className="card card-hover p-5 group">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[12.5px] text-ink-500 font-medium">{label}</div>
          <div className="mt-2 flex items-end gap-1.5">
            <span className="text-[28px] font-semibold text-ink-900 leading-none tracking-tight">
              {value}
            </span>
            {unit && <span className="text-[13px] text-ink-400 mb-0.5">{unit}</span>}
          </div>
          {sub && <div className="text-[11.5px] text-ink-400 mt-1.5">{sub}</div>}
        </div>
        <div
          className={`w-11 h-11 rounded-xl ${a.bg} ${a.text} flex items-center justify-center ring-4 ${a.ring} group-hover:scale-105 transition-transform`}
        >
          {icon}
        </div>
      </div>

      {trend && (
        <div className="mt-3 flex items-center gap-2 text-[12px]">
          <span
            className={`inline-flex items-center gap-0.5 px-1.5 h-5 rounded font-medium ${
              trend.dir === 'up'
                ? 'bg-risk-low/12 text-risk-low'
                : trend.dir === 'down'
                  ? 'bg-risk-high/10 text-risk-high'
                  : 'bg-warm-100 text-ink-500'
            }`}
          >
            {trend.dir === 'up' ? '▲' : trend.dir === 'down' ? '▼' : '—'} {trend.value}
          </span>
          <span className="text-ink-400">较基线模型</span>
        </div>
      )}
    </div>
  )
}
