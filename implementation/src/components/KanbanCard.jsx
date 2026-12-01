import { AlertCircle, ArrowUpRight, Clock3, GripVertical, MessageCircle, MoreHorizontal } from 'lucide-react'
import { daysInStage, isFollowUpDue } from '../utils/metrics.js'

const logos = {
  Google: ['G', '#e7edf9', '#4285f4'],
  Apple: ['◉', '#e7edf9', '#222b3c'],
  OpenAI: ['◎', '#e7edf9', '#4b6375'],
  Stripe: ['S', '#dce4ff', '#6857ed'],
  AWS: ['a', '#f8ead2', '#d88937'],
  Figma: ['F', '#ffe4dc', '#e76b55'],
  Vercel: ['▲', '#e5e9f2', '#171a25'],
  Finch: ['✳', '#f3dfd8', '#bd795e'],
  Orbit: ['◉', '#e5e8fb', '#7778d4'],
}

export default function KanbanCard({ application, onOpen, onDragStart }) {
  const age = daysInStage(application)
  const due = isFollowUpDue(application)
  const companyStyle = logos[application.companyName] || [application.companyName.charAt(0).toUpperCase(), '#e3e5f7', '#7778d4']
  const followUp = application.stage === 'Follow Up / Hold'
  const rejected = application.stage === 'Rejected'
  const offered = application.stage === 'Offered'
  const stagePill = followUp ? 'Follow Up / Hold' : rejected ? 'Rejected' : offered ? 'Offered' : ''

  return (
    <article
      className={`application-card ${followUp ? 'followup-card' : ''} ${rejected ? 'rejected-card' : ''} ${offered ? 'offered-card' : ''} ${due ? 'card-due' : ''}`}
      draggable
      onDragStart={(event) => onDragStart(event, application.id)}
      onClick={() => onOpen(application)}
      onKeyDown={(event) => event.key === 'Enter' && onOpen(application)}
      tabIndex={0}
      aria-label={`${application.roleTitle} at ${application.companyName}, ${application.stage}`}
    >
      <div className="card-topline">
        <span className="company-logo" style={{ background: companyStyle[1], color: companyStyle[2] }}>{companyStyle[0]}</span>
        <div className="card-title-wrap">
          <h3>{application.roleTitle}</h3>
          <span>{application.companyName}</span>
        </div>
        <button className="card-more" aria-label="Inspect application" onClick={(event) => { event.stopPropagation(); onOpen(application) }}>
          <MoreHorizontal size={17} />
        </button>
      </div>
      {(stagePill || application.reason) && (
        <div className="card-state-line">
          {stagePill && <span className={`mini-state ${followUp ? 'amber' : rejected ? 'muted' : 'green'}`}>{stagePill}</span>}
          {application.reason && <span className={`reason-pill ${rejected ? 'reason-red' : ''}`}>{application.reason}</span>}
        </div>
      )}
      <div className="card-meta">
        <span className="meta-item"><Clock3 size={12} />{age}d in stage</span>
        {application.expectedSalary && <span className="salary-pill">{application.expectedSalary}</span>}
      </div>
      {due && (
        <div className="followup-flag"><AlertCircle size={12} /> Follow-up due</div>
      )}
      <div className="card-tags">
        <span className="tag tag-source">{application.source}</span>
        <span className="tag tag-resume">{application.resumeUsed === 'Tech-focused Resume' ? 'Tech CV' : 'Standard CV'}</span>
        <span className="tag tag-level">{application.roleLevel}</span>
        {application.workMode && <span className="tag tag-mode">{application.workMode}</span>}
      </div>
      {application.notes && <div className="card-note"><MessageCircle size={11} /> {application.notes}</div>}
      <div className="card-bottom"><span><GripVertical size={12} /> Drag to update stage</span><ArrowUpRight size={13} /></div>
    </article>
  )
}
