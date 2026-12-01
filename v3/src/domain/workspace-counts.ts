import type { Workspace } from './models'

export function workspaceCounts(workspace: Workspace) {
  const archivedPlans = workspace.plans.filter(plan => plan.archivedAt).length
  return {
    plans: workspace.plans.length - archivedPlans, archivedPlans,
    tasks: workspace.plans.reduce((sum, plan) => sum + plan.nodes.filter(node => node.kind === 'task').length, 0),
    logs: workspace.plans.reduce((sum, plan) => sum + plan.logs.length, 0),
    records: workspace.records.length, todos: workspace.todos.length, checkIns: workspace.checkIns?.length ?? 0,
  }
}
