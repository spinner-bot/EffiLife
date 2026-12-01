import type { Router } from 'vue-router'

export function reportReturn(router: Router, value: unknown): string | undefined {
  if (typeof value !== 'string' || (!value.startsWith('/todos/') && !value.startsWith('/monthly'))) return undefined
  const target = router.resolve(value)
  if (target.name === 'todo-time' || target.name === 'monthly') return target.fullPath
}
