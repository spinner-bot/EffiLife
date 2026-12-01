import type { CheckInGoal, Workspace } from './models'
import type { Activity } from './activity-history'
import { calendarDays, calendarWeek, shiftDate, weekStart } from './calendar-week'

export function goalKey(kind: CheckInGoal['kind'], targetId: string) { return kind + ':' + targetId }
export type CheckInEvidence = Pick<Activity, 'source' | 'id' | 'planId' | 'taskId' | 'title' | 'at'>

function goalEvidence(workspace: Workspace, selected: CheckInGoal[], days: ReturnType<typeof calendarDays>) {
  const goals = selected.map(goal => ({
    goal, evidence: days.map((): CheckInEvidence | undefined => undefined),
  }))
  const bounds = days.flatMap(day => day.bounds ? [day.bounds] : [])
  const first = bounds[0]?.[0] ?? Infinity, end = bounds.at(-1)?.[1] ?? -Infinity
  const targets = new Map(goals.map(row => [goalKey(row.goal.kind, row.goal.targetId), row]))
  function credit(kind: CheckInGoal['kind'], targetId: string, action: CheckInEvidence) {
    const row = targets.get(goalKey(kind, targetId))
    if (!row) return
    const at = Date.parse(action.at)
    if (at < first || at >= end) return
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
  return goals
}

export function checkInWeek(workspace: Workspace, anchor: string) {
  const days = calendarWeek(anchor, workspace.preferences.weekStartsOn, workspace.preferences.timeZone)
  const goals = goalEvidence(workspace, workspace.checkIns || [], days)
  return { days, goals: goals.map(row => ({ ...row, count: row.evidence.filter(Boolean).length })) }
}

export function previousCheckInWeeks(workspace: Workspace, goal: CheckInGoal, anchor: string) {
  const { weekStartsOn, timeZone } = workspace.preferences
  const first = shiftDate(weekStart(anchor, weekStartsOn), -42)
  const days = calendarDays(first, 42, timeZone)
  const evidence = goalEvidence(workspace, [goal], days)[0]!.evidence
  return Array.from({ length: 6 }, (_, index) => {
    const offset = (5 - index) * 7
    const week = days.slice(offset, offset + 7)
    const credited = evidence.slice(offset, offset + 7).map(Boolean)
    return { first: week[0]!.date, last: week[6]!.date, anchor: week.find(day => day.bounds)?.date,
      credited, count: credited.filter(Boolean).length }
  })
}
