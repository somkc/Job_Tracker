import { Activity, ArrowDownRight, ArrowUpRight, ChevronRight, Sparkles } from 'lucide-react'

export default function AnalyticsDashboard({ metrics, onOpen }) {
  const maxFunnel = Math.max(...metrics.funnel.map((item) => item.value), 1)
  const strongestRole = [...metrics.roleMatch.slice(0, 3)].sort((a, b) => b.value - a.value)[0]

  return (
    <section className="analytics-panel analytics-page">
      <div className="analytics-heading">
        <div><div className="section-eyebrow"><span className="live-dot" /> LIVE ANALYTICS</div><h2>Live report summary cards</h2></div>
      </div>
      <div className="metric-grid">
        <MetricCard label="Total applications" value={metrics.total} caption={`+${metrics.thisWeek} this week`} icon={Activity} tone="violet" />
        <MetricCard label="Response rate" value={`${metrics.responseRate}%`} caption={`${metrics.replied} replies received`} icon={ArrowUpRight} tone="mint" />
        <MetricCard label="In progress" value={metrics.inProgress} caption="Applications moving forward" icon={Activity} tone="blue" />
        <MetricCard label="Follow-ups due" value={metrics.followUpsDue} caption="Needs a follow-up" icon={ArrowDownRight} tone="coral" />
      </div>

      <section className="analytics-card match-card">
        <div className="analytics-card-heading"><div><span className="section-eyebrow">LAST 8 WEEKS, BY THE DATE YOU ADDED EACH CARD</span><h3>Role Match Score</h3></div><button className="subtle-link" onClick={() => onOpen('Kanban board')}>View matches <ChevronRight size={13} /></button></div>
        <div className="match-rows">
          {metrics.roleMatch.map((row) => <div className="match-row" key={row.label}><span>{row.label}</span><div className="match-track"><span className={`match-fill fill-${row.color}`} style={{ width: `${row.value}%` }} /></div><b>{row.value}%</b></div>)}
        </div>
        <div className="match-foot"><Sparkles size={13} /> {strongestRole?.value ? `${strongestRole.label} is your strongest lane` : metrics.total ? 'No role matches in your current pipeline.' : 'Add applications to see role trends.'}</div>
      </section>

      <section className="analytics-card funnel-card">
        <div className="analytics-card-heading"><div><span className="section-eyebrow">CONVERSION</span><h3>Funnel Breakdown</h3></div><button className="subtle-link" onClick={() => onOpen('Kanban board')}>View on board <ChevronRight size={13} /></button></div>
        <div className="funnel-graphic analytics-funnel-graphic">
          {metrics.funnel.map((item, index) => {
            const width = metrics.total ? Math.max(18, (item.value / maxFunnel) * 100) : 0
            return (
              <div className={`funnel-row funnel-${index}`} key={item.label}>
                <span className="funnel-label">{item.label}</span>
                <div className="funnel-bar-wrap"><div className={`funnel-bar ${item.color}`} style={{ width: `${width}%` }}><b>{item.value}</b></div></div>
                <b className="funnel-value">{item.value}</b>
              </div>
            )
          })}
        </div>
      </section>

      <div className="analytics-disclaimer"><span className="live-dot" /> Calculated from your current application pipeline</div>
    </section>
  )
}

function MetricCard({ label, value, caption, icon: Icon, tone }) {
  return <div className={`metric-card metric-${tone}`}><div className="metric-top"><span>{label}</span><Icon size={15} /></div><strong>{value}</strong><small>{caption}</small></div>
}
