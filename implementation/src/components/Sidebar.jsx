import { BarChart3, BriefcaseBusiness, LayoutDashboard, PanelLeftClose, Sprout } from 'lucide-react'

const items = [
  { view: 'Dashboard', label: 'Search Insights', icon: LayoutDashboard },
  { view: 'Kanban board', label: 'Application Pipeline', icon: BriefcaseBusiness },
  { view: 'Analytics', label: 'Analytics', icon: BarChart3 },
]

export default function Sidebar({ activeView, onNavigate, weeklyGoal, collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`}>
      <div className="brand-row">
        <div className="brand-mark"><Sprout size={19} strokeWidth={2.2} /></div>
        {!collapsed && <div className="brand-name">Jobtrail<span>YOUR SEARCH, IN MOTION</span></div>}
        <button className="icon-button sidebar-toggle" onClick={onToggle} aria-label="Toggle sidebar">
          <PanelLeftClose size={16} />
        </button>
      </div>
      <nav className="nav-list" aria-label="Main navigation">
        {items.map(({ view, label, icon: Icon }) => (
          <button key={view} onClick={() => onNavigate(view)} className={`nav-item ${activeView === view ? 'active' : ''}`} aria-current={activeView === view ? 'page' : undefined} title={collapsed ? label : undefined}>
            <Icon size={17} strokeWidth={1.8} />
            {!collapsed && <span>{label}</span>}
            {!collapsed && view === 'Kanban board' && <span className="nav-live-dot" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        {!collapsed ? (
          <div className="weekly-card">
            <div className="weekly-head"><span>WEEKLY GOAL</span><Sprout size={16} /></div>
            <div className="weekly-number">{Math.min(weeklyGoal, 10)}<span> / 10 applications</span></div>
            <div className="progress-track"><span style={{ width: `${Math.min(weeklyGoal * 10, 100)}%` }} /></div>
            <div className="weekly-foot">{weeklyGoal >= 10 ? 'Goal reached — keep going!' : `${10 - weeklyGoal} to go this week`}</div>
          </div>
        ) : <div className="weekly-collapsed"><Sprout size={16} /><b>{Math.min(weeklyGoal, 10)}</b></div>}
      </div>
    </aside>
  )
}
