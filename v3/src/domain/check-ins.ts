import type { CheckInGoal, Workspace } from './models'
import type { Activity } from './activity-history'
import { calendarWeek } from './calendar-week'

export function goalKey(kind: CheckInGoal['kind'], targetId: string) { return kind + ':' + targetId }
export type CheckInEvidence = Pick<Activity, 'source' | 'id' | 'planId' | 'taskId' | 'title' | 'at'>

export function checkInWeek(workspace: Workspace, anchor: string) {
  const days = calendarWeek(anchor, workspace.preferences.weekStartsOn, workspace.preferences.timeZone)
  const goals = (workspace.checkIns || []).map(goal => ({
    goal, evidence: days.map((): CheckInEvidence | undefined => undefined),
  }))
  const targets = new Map(goals.map(row => [goalKey(row.goal.kind, row.goal.targetId), row]))
  function credit(kind: CheckInGoal['kind'], targetId: string, action: CheckInEvidence) {
    const row = targets.get(goalKey(kind, targetId))
    if (!row) return
    const at = Date.parse(action.at)
    const day = days.findIndex(day => day.bounds && day.bounds[0] <= at && at < day.bounds[1])
    if (day < 0) return
    const previous = row.evidence[day]
    if (!previous || Date.parse(previous.at) < at) row.evidence[day] = action
  }
  if (goals.length) {
    for (const record of workspace.records) {
      const action: CheckInEvidence = { source: 'record', id: record.id, at: record.endAt, title: record.title }
      credit('category', record.categoryId, action)
      if (record.planId && !record.logId) credit('plan', record.planId, action)
    }
    for (const plan of workspace.plans) {
      if (!targets.has(goalKey('plan', plan.id))) continue
      for (const log of plan.logs) credit('plan', plan.id, {
        source: 'log', id: log.id, at: log.occurredAt, title: log.content || plan.title, planId: plan.id, taskId: log.taskId,
      })
    }
  }
  return { days, goals: goals.map(row => ({ ...row, count: row.evidence.filter(Boolean).length })) }
}
