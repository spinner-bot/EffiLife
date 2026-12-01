import { onMounted, onScopeDispose, provide, shallowRef, watch, type InjectionKey, type Ref } from 'vue'
import { current } from '../../application/runtime'
import { inboxSnapshot, type InboxMessage } from '../../domain/inbox'

export const inboxKey: InjectionKey<Readonly<Ref<InboxMessage[]>>> = Symbol('inbox')

export function provideInbox() {
  const messages = shallowRef<InboxMessage[]>([])
  let timer: ReturnType<typeof setTimeout>
  function refresh() {
    clearTimeout(timer)
    const now = Date.now()
    const snapshot = inboxSnapshot(current.value, now)
    messages.value = snapshot.messages
    // The periodic check also catches wall-clock changes while the app is open.
    timer = setTimeout(refresh, Math.max(1, Math.min(30_000, snapshot.nextChange - now)))
  }
  watch(current, refresh, { immediate: true, flush: 'sync' })
  onMounted(() => {
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
  })
  onScopeDispose(() => {
    clearTimeout(timer)
    window.removeEventListener('focus', refresh)
    document.removeEventListener('visibilitychange', refresh)
  })
  provide(inboxKey, messages)
  return messages
}
