import type { Workspace, Plan } from './models'
import { recordedMinutes, unionMinutes, dayBounds } from './time'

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
export function planMinutes(workspace: Workspace, plan: Plan, taskId?: string) {
  return unionMinutes(workspace.records.filter(record => record.planId === plan.id && (!taskId || record.taskId === taskId))
    .map(record => [Date.parse(record.startAt), Date.parse(record.endAt)]))
}
