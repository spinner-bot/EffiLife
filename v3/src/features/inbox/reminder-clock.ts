import { computed, provide, type InjectionKey, type Ref } from 'vue'
import { inboxSnapshot, type InboxMessage } from '../../domain/inbox'
import { useTimedWorkspace } from '../../ui/useTimedWorkspace'

export const inboxKey: InjectionKey<Readonly<Ref<InboxMessage[]>>> = Symbol('inbox')

export function provideInbox() {
  const snapshot = useTimedWorkspace(inboxSnapshot)
  const messages = computed(() => snapshot.value.messages)
  provide(inboxKey, messages)
  return messages
}
