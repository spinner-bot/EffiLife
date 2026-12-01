import type { Workspace, Plan } from './models'
import { recordedMinutes, recordInterval, recordTimeTotals, unionMinutes, dayBounds } from './time'

export function daySummary(workspace: Workspace, date: string) {
  const zone = workspace.preferences.timeZone
  const bounds = dayBounds(date, zone)
  const categories = workspace.categories.map(category => ({
    category,
    minutes: recordedMinutes(workspace.records.filter(record => record.categoryId === category.id), date, zone),
  })).filter(item => item.minutes > 0)
  return {
    total: recordedMinutes(workspace.records, date, zone),
    dayMinutes: (bounds[1] - bounds[0]) / 60000,
    categories,
  }
}
function planRecords(workspace: Workspace, plan: Plan, taskId?: string) {
  return workspace.records.filter(record => record.planId === plan.id && (taskId === undefined || record.taskId === taskId))
}

export function planMinutes(workspace: Workspace, plan: Plan, taskId?: string) {
  return unionMinutes(planRecords(workspace, plan, taskId).map(recordInterval))
}

export function planTaskReview(workspace: Workspace, plan: Plan, taskId: string) {
  const records = planRecords(workspace, plan, taskId).sort((a, b) => Date.parse(b.startAt) - Date.parse(a.startAt))
  const logs = plan.logs.filter(log => log.taskId === taskId).sort((a, b) => Date.parse(b.occurredAt) - Date.parse(a.occurredAt))
  return { records, logs, ...recordTimeTotals(records) }
}
