import { NavLink, Outlet, useLocation } from 'react-router-dom'

const NAV = [
  { to: '/', label: '总览', icon: IconDashboard, exact: true },
  { to: '/students', label: '学生管理', icon: IconUsers },
  { to: '/knowledge-graph', label: '知识图谱', icon: IconGraph },
  { to: '/pipeline', label: '分析流程', icon: IconPipeline },
  { to: '/reports', label: '报告中心', icon: IconReport },
]

export default function MainLayout() {
  const location = useLocation()
  const isDetail = location.pathname.startsWith('/students/')

  const bgStyle: React.CSSProperties = {
    backgroundImage: 'url(/background.png)',
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'cover',
    backgroundPosition: 'center center',
    backgroundAttachment: 'fixed',
  }

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ ...bgStyle, backgroundColor: '#faf8f3' }}
    >
      {/* 顶部导航 */}
      <header className="sticky top-0 z-40 h-16 bg-navy-700/90 backdrop-blur text-white shadow-nav">
        <div className="h-full px-6 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-navy-800 border border-white/10 flex items-center justify-center">
                <RadarMark />
              </div>
              <div className="leading-tight">
                <div className="text-[15px] font-semibold tracking-wide">MOOC-Radar</div>
                <div className="text-[11px] text-white/55 -mt-0.5">学生掉队风险分析平台</div>
              </div>
            </div>

            <nav className="flex items-center gap-1">
              {NAV.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.exact}
                    className={({ isActive }) =>
                      `nav-item ${isActive ? 'nav-item-active' : ''}`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                    {item.to === '/students' && isDetail && (
                      <span className="absolute -bottom-[1px] left-3.5 right-3.5 h-0.5 rounded bg-brand-400" />
                    )}
                  </NavLink>
                )
              })}
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2 px-3 h-9 rounded-md bg-white/8 border border-white/10 text-[12px] text-white/70 w-64">
              <SearchIcon className="w-3.5 h-3.5 text-white/50" />
              <span className="text-white/40">全局搜索学生 / 题集…</span>
              <span className="ml-auto px-1.5 rounded bg-white/10 text-[10px]">⌘K</span>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1" style={{ backgroundColor: 'transparent' }}>
        <Outlet />
      </main>

      <footer className="h-10 border-t border-line bg-white/80 backdrop-blur flex items-center justify-between px-6 text-[11.5px] text-ink-400">
        <span>© 2026 MOOC-Radar Analytics · 数据更新于 2026-07-02 23:14</span>
        <span className="flex items-center gap-4">
          <span>模型版本 XGBoost@v2.3</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-risk-low animate-pulse" />
            数据管道运行中
          </span>
        </span>
      </footer>
    </div>
  )
}

/* —— 内联图标 —— */
function RadarMark() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5">
      <circle cx="12" cy="12" r="8" fill="none" stroke="#3A82F6" strokeWidth="1.5" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="#5E9DFF" strokeWidth="1.2" />
      <circle cx="12" cy="12" r="1.6" fill="#1E66F0" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" stroke="#5E9DFF" strokeWidth="1.5" strokeLinecap="round" />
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
function IconDashboard({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="3" y="3" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}
function IconUsers({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="9" cy="8" r="3.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.5 19.5c0-3 2.5-5 5.5-5s5.5 2 5.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16.5" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M15 14.6c2.7-.6 5.5 1 5.5 4.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
function IconGraph({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <circle cx="6" cy="7" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="18" cy="6" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <circle cx="12" cy="17" r="2.4" stroke="currentColor" strokeWidth="1.7" />
      <path d="M7.6 8.2l3 7M16.4 7.4L13 15.2M8 6.5h8" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
function IconReport({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M6 3h8l4 4v14H6z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M14 3v4h4M9 12h6M9 15.5h6M9 8.5h2.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  )
}
function IconPipeline({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="2" y="4" width="5" height="16" rx="1" stroke="currentColor" strokeWidth="1.7" />
      <rect x="9.5" y="7" width="5" height="10" rx="1" stroke="currentColor" strokeWidth="1.7" />
      <rect x="17" y="10" width="5" height="4" rx="1" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  )
}
