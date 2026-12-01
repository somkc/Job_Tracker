import { useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, Clock3, ExternalLink, FileText, Pencil, Save, Trash2, X } from 'lucide-react'
import { columns } from './KanbanBoard.jsx'
import { daysInStage } from '../utils/metrics.js'

export default function ApplicationDetailsModal({ application, onClose, onSave, onDelete }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(application)
  useEffect(() => setDraft(application), [application])
  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const update = (event) => setDraft((current) => ({ ...current, [event.target.name]: event.target.value }))
  const save = () => {
    onSave({ ...draft, updatedAt: new Date().toISOString() })
    setEditing(false)
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-card details-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
        <div className="modal-header"><div><span className="section-eyebrow">APPLICATION DETAILS</span><h2 id="detail-title">{application.roleTitle}</h2><p>{application.companyName} · {application.roleLevel} · {application.workMode}</p></div><button className="icon-button" aria-label="Close details" onClick={onClose}><X size={18} /></button></div>
        <div className="details-body">
          <div className="detail-stats"><div><span>Current stage</span>{editing ? <select name="stage" value={draft.stage} onChange={update}>{columns.map((column) => <option key={column.title}>{column.title}</option>)}</select> : <strong>{application.stage}</strong>}</div><div><span>Time in stage</span><strong><Clock3 size={14} /> {daysInStage(application)} days</strong></div><div><span>Date applied</span><strong><CalendarDays size={14} /> {application.dateApplied}</strong></div></div>
          <div className="detail-fields">
            <DetailField label="Source" value={application.source} />
            <DetailField label="Resume used" value={application.resumeUsed} />
            <DetailField label="Recruiter contact" value={editing ? draft.recruiterName : application.recruiterName} name="recruiterName" editing={editing} onChange={update} />
            <DetailField label="Expected salary" value={editing ? draft.expectedSalary : application.expectedSalary} name="expectedSalary" editing={editing} onChange={update} />
            <div className="detail-field detail-wide"><span>Job posting</span>{application.jobUrl ? <a href={application.jobUrl} target="_blank" rel="noreferrer">{application.jobUrl}<ExternalLink size={12} /></a> : <small>No job URL added</small>}</div>
            <div className="detail-field detail-wide"><span>Notes</span>{editing ? <textarea name="notes" rows="4" value={draft.notes} onChange={update} placeholder="Add a note..." /> : <p>{application.notes || 'No notes yet.'}</p>}</div>
          </div>
          <div className="history-title"><FileText size={14} /> Stage history</div>
          <div className="stage-history">{[...(application.stageHistory || [])].reverse().map((entry, index) => <div className="history-entry" key={`${entry.enteredAt}-${index}`}><span className={index === 0 ? 'history-dot-current' : ''} /><b>{entry.stage}</b><small>{new Date(entry.enteredAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</small>{index < application.stageHistory.length - 1 && <ArrowRight size={12} />}</div>)}</div>
        </div>
        <div className="modal-footer"><button className="danger-button" onClick={() => onDelete(application.id)}><Trash2 size={14} /> Delete application</button><div>{editing ? <><button className="secondary-button" onClick={() => { setDraft(application); setEditing(false) }}>Cancel</button><button className="primary-button" onClick={save}><Save size={14} /> Save changes</button></> : <button className="secondary-button" onClick={() => setEditing(true)}><Pencil size={14} /> Edit details</button>}</div></div>
      </div>
    </div>
  )
}

function DetailField({ label, value, name, editing, onChange }) {
  return <div className="detail-field"><span>{label}</span>{editing && name ? <input name={name} value={value || ''} onChange={onChange} /> : <strong>{value || '—'}</strong>}</div>
}
