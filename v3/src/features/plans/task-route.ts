import type { LocationQuery, RouteLocationNormalizedLoaded, Router } from 'vue-router'

export function planTaskFilters(query: LocationQuery) {
  const find = typeof query.find === 'string' ? query.find : ''
  const unfinished = query.unfinished === '1'
  const page = typeof query.treePage === 'string' && /^[1-9]\d{0,5}$/.test(query.treePage) ? Number(query.treePage) : 1
  return { find, unfinished, page, active: Boolean(find.trim() || unfinished) }
}

export function planTaskTarget(router: Router, route: RouteLocationNormalizedLoaded, taskId: string, logId?: string) {
  const id = route.params.id
  const origin = logId || Object.keys(route.query).length
    ? router.resolve({ name: 'plan', params: { id }, query: route.query,
        hash: logId ? '#plan-row-log-' + logId : '#plan-row-task-' + taskId }).fullPath
    : undefined
  return { name: 'plan-task', params: { id, taskId }, query: { origin } }
}

export function planReturn(router: Router, value: unknown, name: 'plan' | 'plan-task', planId?: string) {
  if (typeof value !== 'string' || !value.startsWith('/plans/')) return undefined
  const resolved = router.resolve(value)
  if (resolved.name === name && (!planId || resolved.params.id === planId)) return resolved.fullPath
}
