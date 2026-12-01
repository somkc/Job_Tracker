import { useEffect, useState } from 'react'
import { BriefcaseBusiness, CalendarDays, ChevronDown, X } from 'lucide-react'
import { columns } from './KanbanBoard.jsx'

const today = () => new Date().toISOString().slice(0, 10)
const initialForm = (stage = 'Applied') => ({
  companyName: '', roleTitle: '', roleLevel: 'Senior', workMode: 'Remote',
  source: 'LinkedIn', jobUrl: '', resumeUsed: 'Standard Resume', dateApplied: today(),
  stage, followUpEnabled: true, followUpDays: 7, recruiterName: '',
  expectedSalary: '', notes: '',
})

export default function AddApplicationModal({ initialStage = 'Applied', onClose, onCreate }) {
  const [form, setForm] = useState(() => initialForm(initialStage))
  const [error, setError] = useState('')

  useEffect(() => {
    const onKeyDown = (event) => event.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const update = (event) => {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  const submit = (event) => {
    event.preventDefault()
    if (!form.companyName.trim() || !form.roleTitle.trim()) {
      setError('Company name and role title are required.')
      return
    }
    if (form.jobUrl && !/^https?:\/\//i.test(form.jobUrl)) {
      setError('Enter a complete URL starting with http:// or https://.')
      return
    }
    const enteredAt = new Date().toISOString()
    onCreate({
      ...form,
      id: `app-${crypto.randomUUID()}`,
      companyName: form.companyName.trim(),
      roleTitle: form.roleTitle.trim(),
      expectedSalary: form.expectedSalary.trim(),
      notes: form.notes.trim(),
      stageEnteredAt: enteredAt,
      createdAt: enteredAt,
      updatedAt: enteredAt,
      reason: '',
      interviewAt: '',
      stageHistory: [{ stage: form.stage, enteredAt }],
    })
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="modal-card application-modal" role="dialog" aria-modal="true" aria-labelledby="add-modal-title">
        <div className="modal-header"><div className="modal-title-group"><div className="modal-icon"><BriefcaseBusiness size={17} /></div><div><h2 id="add-modal-title">Add new application</h2><p>One small step closer to your next thing.</p></div></div><button className="icon-button" aria-label="Close modal" onClick={onClose}><X size={18} /></button></div>
        <form onSubmit={submit}>
          <div className="modal-body">
            <FormSection number="01" title="General info">
              <Field label="Company name" required><input name="companyName" value={form.companyName} onChange={update} placeholder="e.g. Google" autoFocus /></Field>
              <Field label="Role title" required><input name="roleTitle" value={form.roleTitle} onChange={update} placeholder="e.g. Senior Frontend Engineer" /></Field>
              <Field label="Role level"><SelectField name="roleLevel" value={form.roleLevel} onChange={update} options={['Senior', 'Mid', 'Junior']} /></Field>
              <Field label="Location / work mode"><SelectField name="workMode" value={form.workMode} onChange={update} options={['Remote', 'Hybrid', 'On-site']} /></Field>
            </FormSection>
            <FormSection number="02" title="Source & tracking">
              <Field label="Application source"><SelectField name="source" value={form.source} onChange={update} options={['LinkedIn', 'Referral', 'Company Website', 'Recruiter']} /></Field>
              <Field label="Job posting URL"><input name="jobUrl" type="url" value={form.jobUrl} onChange={update} placeholder="https://..." /></Field>
              <Field label="Resume used"><SelectField name="resumeUsed" value={form.resumeUsed} onChange={update} options={['Standard Resume', 'Tech-focused Resume']} /></Field>
              <div />
            </FormSection>
            <FormSection number="03" title="Initial status & dates">
              <Field label="Date applied"><div className="input-with-icon"><input name="dateApplied" type="date" value={form.dateApplied} onChange={update} /><CalendarDays size={15} /></div></Field>
              <Field label="Current stage"><SelectField name="stage" value={form.stage} onChange={update} options={columns.map((column) => column.title)} /></Field>
              <div className="reminder-field"><label className="check-label"><input name="followUpEnabled" type="checkbox" checked={form.followUpEnabled} onChange={update} /><span className="custom-check" /> Set reminder for follow-up</label><div className={`days-input ${!form.followUpEnabled ? 'disabled' : ''}`}><input name="followUpDays" type="number" min="1" max="90" value={form.followUpDays} onChange={update} disabled={!form.followUpEnabled} /><span>days after application</span></div></div>
            </FormSection>
            <FormSection number="04" title="Optional details">
              <Field label="Recruiter contact name"><input name="recruiterName" value={form.recruiterName} onChange={update} placeholder="Name (optional)" /></Field>
              <Field label="Expected salary range"><input name="expectedSalary" value={form.expectedSalary} onChange={update} placeholder="e.g. $130k – $160k" /></Field>
              <Field label="Notes" className="field-full"><textarea name="notes" value={form.notes} onChange={update} rows="3" placeholder="Anything you want to remember about this role..." /></Field>
            </FormSection>
            {error && <div className="form-error" role="alert">{error}</div>}
          </div>
          <div className="modal-footer"><span><span className="required-star">*</span> Required fields</span><div><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button">Create application <span>↗</span></button></div></div>
        </form>
      </div>
    </div>
  )
}

function FormSection({ number, title, children }) {
  return <section className="form-section"><div className="form-section-title"><span>{number}</span><h3>{title}</h3></div><div className="form-grid">{children}</div></section>
}

function Field({ label, required, className = '', children }) {
  return <label className={`form-field ${className}`}><span>{label}{required && <i className="required-star"> *</i>}</span>{children}</label>
}

function SelectField({ name, value, onChange, options }) {
  return <div className="select-field"><select name={name} value={value} onChange={onChange}>{options.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={14} /></div>
}
