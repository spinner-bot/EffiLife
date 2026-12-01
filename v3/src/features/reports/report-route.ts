import type { Router } from 'vue-router'

export function categoryReportReturn(router: Router, value: unknown): string | undefined {
  if (typeof value !== 'string' || !/^\/(monthly|weekly)\?/.test(value)) return undefined
  const target = router.resolve(value)
  if ((target.name === 'monthly' || target.name === 'weekly') && typeof target.query.category === 'string' && target.hash.startsWith('#category-record-')) return target.fullPath
}

export function planReportReturn(router: Router, value: unknown, planId: unknown, source: 'log' | 'record', id: unknown) {
  if (typeof value !== 'string' || !/^\/(monthly|weekly)\?/.test(value) || typeof id !== 'string') return undefined
  const target = router.resolve(value)
  if (target.name !== 'monthly' && target.name !== 'weekly') return undefined
  if (typeof target.query.plan !== 'string' || (planId && target.query.plan !== planId) || target.hash !== '#plan-evidence-' + source + '-' + id) return undefined
  return { name: target.name, query: target.query, hash: target.hash }
}

export function reportReturn(router: Router, value: unknown): string | undefined {
  if (typeof value !== 'string' || (!value.startsWith('/todos/') && !value.startsWith('/monthly'))) return undefined
  const target = router.resolve(value)
  if (target.name === 'todo-time' || target.name === 'monthly') return target.fullPath
}
