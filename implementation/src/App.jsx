import { useEffect, useMemo, useState } from 'react'
import { Command, Menu, Plus, Search, Sparkles } from 'lucide-react'
import Sidebar from './components/Sidebar.jsx'
import KanbanBoard from './components/KanbanBoard.jsx'
import AnalyticsDashboard from './components/AnalyticsDashboard.jsx'
import DashboardOverview from './components/DashboardOverview.jsx'
import AddApplicationModal from './components/AddApplicationModal.jsx'
import ApplicationDetailsModal from './components/ApplicationDetailsModal.jsx'
import { getMetrics } from './utils/metrics.js'

const STORAGE_KEY = 'jobtrail-applications-v2'
const LEGACY_STORAGE_KEY = 'jobtrail-applications-v1'

function updateLegacyStage(application) {
  const stage = application.stage === 'Follow Up' ? 'Follow Up / Hold' : application.stage
  const stageHistory = Array.isArray(application.stageHistory)
    ? application.stageHistory.map((entry) => ({
      ...entry,
      stage: entry.stage === 'Follow Up' ? 'Follow Up / Hold' : entry.stage,
    }))
    : application.stageHistory
  return { ...application, stage, stageHistory }
}

function loadApplications() {
  try {
    localStorage.removeItem(LEGACY_STORAGE_KEY)
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return []
    const parsed = JSON.parse(saved)
    if (Array.isArray(parsed)) return parsed.map(updateLegacyStage)
    console.error('Saved Jobtrail applications were not a list; starting with an empty board.')
    return []
  } catch (error) {
    console.error('Unable to load saved Jobtrail applications; starting with an empty board.', error)
    return []
  }
}

export default function App() {
  const [applications, setApplications] = useState(loadApplications)
  const [activeView, setActiveView] = useState('Kanban board')
  const [addOpen, setAddOpen] = useState(false)
  const [newApplicationStage, setNewApplicationStage] = useState('Applied')
  const [selectedApp, setSelectedApp] = useState(null)
  const [search, setSearch] = useState('')
  const [collapsed, setCollapsed] = useState(false)
  const metrics = useMemo(() => getMetrics(applications), [applications])
  const todayLabel = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(applications))
    } catch (error) {
      console.error('Unable to persist Jobtrail applications to local storage.', error)
    }
  }, [applications])

  useEffect(() => {
    const handler = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        document.querySelector('.global-search input')?.focus()
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'n') {
        event.preventDefault()
        setAddOpen(true)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const addApplication = (application) => {
    setApplications((current) => [application, ...current])
    setAddOpen(false)
  }

  const openAddApplication = (stage = 'Applied') => {
    setNewApplicationStage(stage)
    setAddOpen(true)
  }

  const moveApplication = (id, stage) => {
    setApplications((current) => current.map((app) => {
      if (app.id !== id || app.stage === stage) return app
      const enteredAt = new Date().toISOString()
      return {
        ...app,
        stage,
        stageEnteredAt: enteredAt,
        updatedAt: enteredAt,
        stageHistory: [...(app.stageHistory || []), { stage, enteredAt }],
      }
    }))
  }

  const saveApplication = (updated) => {
    if (updated.stage !== selectedApp.stage) {
      const enteredAt = new Date().toISOString()
      updated.stageEnteredAt = enteredAt
      updated.stageHistory = [...(updated.stageHistory || []), { stage: updated.stage, enteredAt }]
    }
    setApplications((current) => current.map((app) => app.id === updated.id ? updated : app))
    setSelectedApp(updated)
  }

  const deleteApplication = (id) => {
    const application = applications.find((item) => item.id === id)
    if (!application) return
    if (!window.confirm(`Delete "${application.roleTitle}" at ${application.companyName}? This cannot be undone.`)) return
    setApplications((current) => current.filter((app) => app.id !== id))
    setSelectedApp(null)
  }

  const navigate = (view) => {
    setActiveView(view)
    setCollapsed(false)
  }
  const viewClass = activeView.toLowerCase().replace(/\s+/g, '-')
  const pageDescription = {
    Dashboard: 'Your search at a glance.',
    'Kanban board': applications.length ? 'Every application, moving you one step closer.' : 'Add an application to start building your pipeline.',
    Analytics: `Updated from your Application Pipeline, ${todayLabel}.`,
  }[activeView]
  const viewLabel = {
    Dashboard: 'Search Insights',
    'Kanban board': 'Application Pipeline',
    Analytics: 'Analytics',
  }[activeView]
  const pageTitle = activeView === 'Analytics' ? 'Analytics Dashboard' : viewLabel

  return (
    <div className={`app-shell view-${viewClass} ${collapsed ? 'nav-is-collapsed' : ''}`}>
      <Sidebar activeView={activeView} onNavigate={navigate} weeklyGoal={metrics.thisWeek} collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <main className="workspace">
        <header className="top-header">
          <div className="mobile-brand"><div className="brand-mark"><Sparkles size={17} /></div><strong>Jobtrail</strong></div>
          <div className="page-heading"><span className="breadcrumb">YOUR WORKSPACE <span>/</span> {viewLabel.toUpperCase()}</span><h1>{pageTitle} <span className="heading-period">·</span> <small>{todayLabel}</small></h1><p>{pageDescription}</p></div>
          <div className="header-actions">
            {activeView !== 'Analytics' && <label className="global-search"><Search size={15} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search company or role..." /><kbd><Command size={10} /> K</kbd></label>}
            <button className="primary-button header-add" onClick={() => openAddApplication()}><Plus size={16} /><span>Add application</span></button>
            <button className="mobile-menu" aria-label="Toggle navigation" onClick={() => setCollapsed((value) => !value)}><Menu size={19} /></button>
          </div>
        </header>
        {activeView === 'Kanban board' && <KanbanBoard applications={applications} onAdd={openAddApplication} onMove={moveApplication} onOpen={setSelectedApp} search={search} onSearch={setSearch} />}
        {activeView === 'Dashboard' && <DashboardOverview applications={applications} metrics={metrics} search={search} onOpen={setSelectedApp} onNavigate={navigate} />}
        {activeView === 'Analytics' && <AnalyticsDashboard metrics={metrics} onOpen={(target) => typeof target === 'string' ? navigate(target) : setSelectedApp(target)} />}
        <footer className="app-footer"><span>JOBTRAIL <span className="footer-dot">✳</span> MAKE THE NEXT MOVE</span><span>Private by design · Your data stays in this browser</span></footer>
      </main>
      {addOpen && <AddApplicationModal initialStage={newApplicationStage} onClose={() => setAddOpen(false)} onCreate={addApplication} />}
      {selectedApp && <ApplicationDetailsModal application={selectedApp} onClose={() => setSelectedApp(null)} onSave={saveApplication} onDelete={deleteApplication} />}
    </div>
  )
}
