import type { Router } from 'vue-router'

export function todoTimeReturn(router: Router, value: unknown): string | undefined {
  if (typeof value !== 'string' || !value.startsWith('/todos/')) return undefined
  const target = router.resolve(value)
  if (target.name === 'todo-time') return target.fullPath
}
