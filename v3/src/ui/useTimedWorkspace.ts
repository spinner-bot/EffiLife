import { onMounted, onScopeDispose, shallowRef, watch } from 'vue'
import { current } from '../application/runtime'
import type { Workspace } from '../domain/models'

/** Keep time-dependent workspace queries current at their next transition and after sleep. */
export function useTimedWorkspace<T extends { nextChange: number }>(read: (workspace: Workspace, now: number) => T) {
  const result = shallowRef<T>(read(current.value, Date.now()))
  let timer: ReturnType<typeof setTimeout>
  function refresh() {
    clearTimeout(timer)
    const now = Date.now()
    result.value = read(current.value, now)
    // Recheck the local clock periodically in case the user changes the system time.
    timer = setTimeout(refresh, Math.max(1, Math.min(30_000, result.value.nextChange - now)))
  }
  watch(current, refresh, { flush: 'sync' })
  onMounted(() => {
    refresh()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
  })
  onScopeDispose(() => {
    clearTimeout(timer)
    window.removeEventListener('focus', refresh)
    document.removeEventListener('visibilitychange', refresh)
  })
  return result
}
