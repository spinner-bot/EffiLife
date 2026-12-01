import { shallowRef } from 'vue'
import { current } from '../../application/runtime'
import { activeTodo } from '../../domain/todos'
import { todoDeadlineKey, type TodoDeadlineKey } from '../../domain/todo-deadline'
import { t } from '../../i18n'
import { notify } from '../../ui/state'

export interface DeadlineDraft {
  key: TodoDeadlineKey
  title: string
  original: string
  zone: string
  operationId: string
}

export function useTodoDeadline(fallback: () => HTMLElement | null) {
  const draft = shallowRef<DeadlineDraft>()
  let opener = ''
  function openDeadline(id: string, shown: string) {
    const todo = current.value.todos.find(item => item.id === id)
    if (!todo || !activeTodo(todo) || todo.deadline !== shown) {
      notify(t('validation.todoDeadlineChanged'), 'error')
      return
    }
    opener = 'change-deadline-' + id
    draft.value = { key: todoDeadlineKey(todo), title: todo.title, original: shown,
      zone: current.value.preferences.timeZone, operationId: crypto.randomUUID() }
  }
  function deadlineFocus() { return document.getElementById(opener) || fallback() }
  return { draft, openDeadline, deadlineFocus }
}
