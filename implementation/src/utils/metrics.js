export const DAYS_IN_MS = 24 * 60 * 60 * 1000

const terminalStages = ['Rejected', 'Offered']

export function daysInStage(application, now = Date.now()) {
  const enteredAt = new Date(application.stageEnteredAt || application.dateApplied).getTime()
  if (!Number.isFinite(enteredAt)) return 0
  return Math.max(0, Math.floor((now - enteredAt) / DAYS_IN_MS))
}

export function isFollowUpDue(application, now = Date.now()) {
  if (application.stage === 'Follow Up / Hold') return true
  if (terminalStages.includes(application.stage) || !application.followUpEnabled) return false
  const followUpDays = Math.max(1, Number(application.followUpDays) || 7)
  return daysInStage(application, now) >= followUpDays
}

export function getMetrics(applications) {
  const total = applications.length
  const stageCount = (stage) => applications.filter((app) => app.stage === stage).length
  const inProgress = stageCount('In Progress')
  const offered = stageCount('Offered')
  const responded = applications.filter((app) => ['In Progress', 'Rejected', 'Offered'].includes(app.stage)).length
  const followUpsDue = applications.filter((app) => isFollowUpDue(app)).length
  const thisWeek = applications.filter((app) => {
    const appliedAt = new Date(app.createdAt || app.dateApplied).getTime()
    return Number.isFinite(appliedAt) && Date.now() - appliedAt < 7 * DAYS_IN_MS
  }).length
  const matchScore = (pattern) => total
    ? Math.round((applications.filter((app) => pattern.test(app.roleTitle)).length / total) * 100)
    : 0
  const roleMatch = [
    { label: 'QA / Automation', value: matchScore(/\b(?:qa|sdet|test|automation)\b/i), color: 'teal' },
    { label: 'ML / AI Testing', value: matchScore(/\b(?:ml|ai)\b|machine learning/i), color: 'blue' },
    { label: 'Data Test', value: matchScore(/\b(?:data|analyst|analytics)\b/i), color: 'purple' },
    { label: 'In Progress', value: total ? Math.round((inProgress / total) * 100) : 0, color: 'mint' },
    { label: 'Offered', value: total ? Math.round((offered / total) * 100) : 0, color: 'amber' },
  ]
  const funnel = [
    { label: 'Applied', value: stageCount('Applied'), color: 'funnel-blue' },
    { label: 'In Progress', value: inProgress, color: 'funnel-indigo' },
    { label: 'Follow Up / Hold', value: stageCount('Follow Up / Hold'), color: 'funnel-green' },
    { label: 'Rejected', value: stageCount('Rejected'), color: 'funnel-red' },
    { label: 'Offered', value: offered, color: 'funnel-amber' },
  ]
  const sources = ['LinkedIn', 'Referral', 'Company Website', 'Recruiter'].map((source) => {
    const sourced = applications.filter((app) => app.source === source)
    const replies = sourced.filter((app) => ['In Progress', 'Rejected', 'Offered'].includes(app.stage)).length
    return {
      source,
      count: sourced.length,
      responseRate: sourced.length ? Math.round((replies / sourced.length) * 100) : 0,
    }
  })

  return {
    total,
    thisWeek,
    responseRate: total ? Math.round((responded / total) * 100) : 0,
    replied: responded,
    inProgress,
    followUpsDue,
    roleMatch,
    funnel,
    sources,
    stageCount,
  }
}
