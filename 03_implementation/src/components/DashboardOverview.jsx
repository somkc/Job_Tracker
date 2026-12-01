import { Activity, ArrowRight, BriefcaseBusiness, CalendarClock, TrendingUp } from 'lucide-react'
import { daysInStage, isFollowUpDue } from '../utils/metrics.js'

export default function DashboardOverview({ applications, metrics, search, onOpen, onNavigate }) {
  const query = search.trim().toLowerCase()
  const inProgress = applications
    .filter((app) => app.stage === 'In Progress')
    .filter((app) => !query || `${app.companyName} ${app.roleTitle}`.toLowerCase().includes(query))
    .sort((a, b) => Number(isFollowUpDue(b)) - Number(isFollowUpDue(a)) || daysInStage(b) - daysInStage(a))
    .slice(0, 4)
  const stageMix = [
    { label: 'Applied', count: metrics.stageCount('Applied'), color: '#8b8cfb' },
    { label: 'In progress', count: metrics.stageCount('In Progress'), color: '#47dfb5' },
    { label: 'Follow Up / Hold', count: metrics.stageCount('Follow Up / Hold'), color: '#f3bb68' },
    { label: 'Rejected', count: metrics.stageCount('Rejected'), color: '#f17b75' },
    { label: 'Offered', count: metrics.stageCount('Offered'), color: '#9a88ff' },
  ]
  const donutStyle = { background: donutGradient(stageMix, metrics.total) }
  const weekly = getWeeklyBuckets(applications)
  const maxWeekly = Math.max(...weekly.map((item) => item.count), 1)

  return (
    <section className="dashboard-overview">
      <div className="overview-metrics">
        <SummaryCard label="Total applications" value={metrics.total} caption={`+${metrics.thisWeek} more than last week`} tone="rust" icon={BriefcaseBusiness} />
        <SummaryCard label="In progress" value={metrics.inProgress} caption="Applications moving forward" tone="ochre" icon={Activity} />
        <SummaryCard label="Response rate" value={`${metrics.responseRate}%`} caption={`${metrics.replied} of ${metrics.total} replied`} tone="gold" icon={TrendingUp} />
        <SummaryCard label="Follow-ups due" value={metrics.followUpsDue} caption="In Follow Up / Hold or overdue" tone="coral" icon={CalendarClock} />
      </div>

      <div className="overview-grid">
        <section className="overview-card stage-mix-card">
          <CardHeading eyebrow="PIPELINE HEALTH" title="Time-in-stage metrics" />
          <div className="stage-mix-layout">
            <div className="stage-donut" style={donutStyle}><div><strong>{metrics.total}</strong><span>total</span></div></div>
            <div className="stage-legend">
              {stageMix.map((item) => <div className="stage-legend-row" key={item.label}><i style={{ background: item.color }} /><span>{item.label}</span><b>{item.count}</b><small>{metrics.total ? Math.round((item.count / metrics.total) * 100) : 0}%</small></div>)}
            </div>
          </div>
        </section>

        <section className="overview-card weekly-chart-card">
          <CardHeading eyebrow="WEEKLY VELOCITY" title="Applications per week" />
          <div className="weekly-chart">
            {weekly.map((item) => <div className="weekly-bar-slot" key={item.key}><span className="weekly-bar-count">{item.count || ''}</span><div className="weekly-bar-track"><span style={{ height: `${item.count ? Math.max(8, (item.count / maxWeekly) * 100) : 0}%` }} /></div><small>{item.label}</small></div>)}
          </div>
          <div className="chart-caption"><TrendingUp size={13} /> {metrics.thisWeek} applications added in the last 7 days</div>
        </section>

        <section className="overview-card in-progress-card">
          <CardHeading eyebrow="KEEP THE MOMENTUM" title="In progress" action={<button className="overview-link" onClick={() => onNavigate('Kanban board')}>View on board <ArrowRight size={13} /></button>} />
          {inProgress.length ? <div className="overview-app-list">{inProgress.map((app) => (
            <button className="overview-app-row" key={app.id} onClick={() => onOpen(app)}>
              <span className="overview-company-mark">{app.companyName.charAt(0).toUpperCase()}</span>
              <span className="overview-app-copy"><b>{app.roleTitle}</b><small>{app.companyName}</small></span>
              <span className={`overview-status status-${statusTone(app)}`}>{isFollowUpDue(app) ? 'Follow up now' : app.stage}</span>
              <span className="overview-age">{daysInStage(app)} days</span>
            </button>
          ))}</div> : <div className="overview-empty">{query ? 'No matching applications.' : 'Applications in progress will appear here.'}</div>}
        </section>

        <section className="overview-card roi-card">
          <CardHeading eyebrow="CONVERSION & CHANNELS" title="Hiring funnel & source ROI" />
          <div className="overview-funnel">
            {metrics.funnel.map((item) => <div className="overview-funnel-row" key={item.label}><span>{item.label}</span><div><i style={{ width: `${metrics.total ? Math.max(3, (item.value / metrics.total) * 100) : 0}%` }} /></div><b>{item.value}</b></div>)}
          </div>
          <div className="roi-divider" />
          <div className="roi-source-list">
            {metrics.sources.map((row) => <div className="roi-source-row" key={row.source}><span>{row.source}</span><b>{row.count}</b><small>{row.responseRate}% replied</small></div>)}
          </div>
        </section>
      </div>
      <div className="overview-footnote"><span><span className="warm-live-dot" /> LIVE FROM YOUR APPLICATION PIPELINE</span><button onClick={() => onNavigate('Analytics')}>Explore analytics <ArrowRight size={13} /></button><span>Every figure is calculated from your application cards.</span></div>
    </section>
  )
}

function SummaryCard({ label, value, caption, tone, icon: Icon }) {
  return <article className={`overview-metric tone-${tone}`}><div className="overview-metric-top"><span>{label}</span><Icon size={16} /></div><strong>{value}</strong><small>{caption}</small></article>
}

function CardHeading({ eyebrow, title, action }) {
  return <div className="overview-card-heading"><div><span>{eyebrow}</span><h2>{title}</h2></div>{action}</div>
}

function donutGradient(items, total) {
  if (!total) return 'conic-gradient(#2a2d39 0deg 360deg)'
  let current = 0
  const stops = items.map((item) => {
    const start = current
    current += (item.count / total) * 360
    return `${item.color} ${start}deg ${current}deg`
  })
  return `conic-gradient(${stops.join(', ')})`
}

function getWeeklyBuckets(applications) {
  const now = new Date()
  const currentWeekStart = new Date(now)
  currentWeekStart.setHours(0, 0, 0, 0)
  currentWeekStart.setDate(currentWeekStart.getDate() - currentWeekStart.getDay())
  return Array.from({ length: 8 }, (_, index) => {
    const start = new Date(currentWeekStart)
    start.setDate(start.getDate() - (7 - index) * 7)
    const end = new Date(start)
    end.setDate(end.getDate() + 7)
    const count = applications.filter((app) => {
      const appliedAt = new Date(app.createdAt || app.dateApplied)
      return appliedAt >= start && appliedAt < end
    }).length
    return {
      key: start.toISOString(),
      count,
      label: start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    }
  })
}

function statusTone(application) {
  if (application.stage === 'Rejected') return 'rejected'
  if (application.stage === 'Offered') return 'offered'
  if (application.stage === 'Follow Up / Hold') return 'followup'
  if (isFollowUpDue(application)) return 'followup'
  return 'progress'
}
