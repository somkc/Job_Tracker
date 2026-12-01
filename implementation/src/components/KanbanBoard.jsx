import { useMemo, useState } from 'react'
import { ChevronDown, CirclePlus, Filter, Search, SlidersHorizontal, X } from 'lucide-react'
import KanbanCard from './KanbanCard.jsx'
import { isFollowUpDue } from '../utils/metrics.js'

export const columns = [
  { title: 'Applied', icon: '↗', color: 'blue', sub: 'Applications sent' },
  { title: 'In Progress', icon: '◌', color: 'purple', sub: 'Moving forward' },
  { title: 'Follow Up / Hold', icon: '↻', color: 'amber', sub: 'Needs a nudge or a pause' },
  { title: 'Rejected', icon: '×', color: 'coral', sub: 'Closed out' },
  { title: 'Offered', icon: '✦', color: 'green', sub: 'Offer received' },
]

export default function KanbanBoard({ applications, onAdd, onMove, onOpen, search, onSearch }) {
  const [sourceFilter, setSourceFilter] = useState('All sources')
  const [resumeFilter, setResumeFilter] = useState('All resumes')
  const [followFilter, setFollowFilter] = useState('Any status')
  const [dragOver, setDragOver] = useState('')
  const [compact, setCompact] = useState(false)

  const filtered = useMemo(() => applications.filter((app) => {
    const query = search.trim().toLowerCase()
    const matchesSearch = !query || `${app.companyName} ${app.roleTitle}`.toLowerCase().includes(query)
    const matchesSource = sourceFilter === 'All sources' || app.source === sourceFilter
    const matchesResume = resumeFilter === 'All resumes' || app.resumeUsed === resumeFilter
    const matchesFollow = followFilter === 'Any status'
      || (followFilter === 'Due' && isFollowUpDue(app))
      || (followFilter === 'Not due' && !isFollowUpDue(app))
    return matchesSearch && matchesSource && matchesResume && matchesFollow
  }), [applications, search, sourceFilter, resumeFilter, followFilter])

  const handleDrop = (event, stage) => {
    event.preventDefault()
    const id = event.dataTransfer.getData('text/plain')
    if (id) onMove(id, stage)
    setDragOver('')
  }

  return (
    <section className="board-panel">
      <div className="board-toolbar">
        <div className="filter-row">
          <span className="filter-label"><Filter size={13} /> QUICK FILTER</span>
          <label className="select-shell">
            <select aria-label="Filter by source" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)}>
              <option>All sources</option><option>LinkedIn</option><option>Referral</option><option>Company Website</option><option>Recruiter</option>
            </select><ChevronDown size={13} />
          </label>
          <label className="select-shell">
            <select aria-label="Filter by resume" value={resumeFilter} onChange={(event) => setResumeFilter(event.target.value)}>
              <option>All resumes</option><option>Standard Resume</option><option>Tech-focused Resume</option>
            </select><ChevronDown size={13} />
          </label>
          <label className="select-shell">
            <select aria-label="Filter follow-ups" value={followFilter} onChange={(event) => setFollowFilter(event.target.value)}>
              <option>Any status</option><option>Due</option><option>Not due</option>
            </select><ChevronDown size={13} />
          </label>
          <button className={`filter-clear ${sourceFilter !== 'All sources' || resumeFilter !== 'All resumes' || followFilter !== 'Any status' ? 'visible' : ''}`} onClick={() => { setSourceFilter('All sources'); setResumeFilter('All resumes'); setFollowFilter('Any status') }}>Reset</button>
        </div>
        <div className="board-tools">
          <div className="board-search"><Search size={14} /><input placeholder="Search role or company..." value={search} onChange={(event) => onSearch(event.target.value)} /><kbd>⌘ K</kbd>{search && <button aria-label="Clear search" onClick={() => onSearch('')}><X size={12} /></button>}</div>
          <button className={`icon-button ${compact ? 'selected' : ''}`} aria-label="Toggle compact board" title="Toggle compact board" onClick={() => setCompact((value) => !value)}><SlidersHorizontal size={15} /></button>
          <button className="primary-button add-button" onClick={() => onAdd()}><CirclePlus size={16} /><span>Add application</span></button>
        </div>
      </div>
      <div className={`kanban-scroll ${compact ? 'compact-board' : ''}`}>
        <div className="kanban-columns">
          {columns.map((column) => {
            const cards = filtered.filter((app) => app.stage === column.title)
            const followups = cards.filter((app) => isFollowUpDue(app)).length
            return (
              <div
                key={column.title}
                className={`kanban-column column-${column.color} ${dragOver === column.title ? 'column-drag-over' : ''}`}
                onDragOver={(event) => { event.preventDefault(); setDragOver(column.title) }}
                onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setDragOver('') }}
                onDrop={(event) => handleDrop(event, column.title)}
              >
                <header className="column-head">
                  <div className="column-name-row">
                    <span className={`column-glyph glyph-${column.color}`}>{column.icon}</span>
                    <h2>{column.title}</h2>
                    <span className="column-count">{cards.length}</span>
                  </div>
                  <p>{column.sub}</p>
                  <div className="column-progress"><span style={{ width: `${applications.length ? Math.min((cards.length / applications.length) * 100 * 4, 100) : 0}%` }} /></div>
                  {followups > 0 && <span className={`column-followup ${column.color === 'amber' ? 'followup-amber' : ''}`}><AlertIcon /> {followups} follow-up{followups === 1 ? '' : 's'} due</span>}
                </header>
                <div className="column-cards">
                  {cards.map((app) => <KanbanCard key={app.id} application={app} onOpen={onOpen} onDragStart={(event, id) => event.dataTransfer.setData('text/plain', id)} />)}
                  {cards.length === 0 && <div className="empty-column">{search ? 'No matching applications' : 'No applications yet'}<span>{search ? 'Try another search.' : 'Add one to get started.'}</span></div>}
                </div>
                <button className="column-add" onClick={() => onAdd(column.title)}><CirclePlus size={13} /> Add to {column.title}</button>
              </div>
            )
          })}
        </div>
      </div>
      <div className="board-footnote"><span><span className="live-dot" /> LIVE PIPELINE</span><span>{filtered.length} of {applications.length} applications shown · Drag cards between stages to update your pipeline</span></div>
    </section>
  )
}

function AlertIcon() {
  return <span className="alert-dot">!</span>
}
