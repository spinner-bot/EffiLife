<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { current, dispatch } from '../../application/runtime'
import { todoAgenda, type DueTodo } from '../../domain/todo-agenda'
import { dateKey } from '../../domain/time'
import { calendarDate, clock, errorMessage, recordClock, t } from '../../i18n'
import EmptyState from '../../ui/EmptyState.vue'
import Icon from '../../ui/Icon.vue'
import PageHeader from '../../ui/PageHeader.vue'
import Panel from '../../ui/Panel.vue'
import { notify } from '../../ui/state'
import { useTimedWorkspace } from '../../ui/useTimedWorkspace'
import CategoryBadge from '../categories/CategoryBadge.vue'
import TodoDeadlineDialog from './TodoDeadlineDialog.vue'
import { useTodoDeadline } from './useTodoDeadline'
import UiButton from '../../ui/UiButton.vue'
import { useActivityReturn } from '../history/history-route'

const route = useRoute()
const fromHome = computed(() => route.query.entry === 'home')
const zone = computed(() => current.value.preferences.timeZone)
const agenda = useTimedWorkspace(todoAgenda)
const groups = computed(() => [
  { label: 'todos.dueOverdue', todos: agenda.value.overdue },
  { label: 'todos.dueLater', todos: agenda.value.later },
].filter(group => group.todos.length))
const list = ref<HTMLElement | null>(null)
const saving = ref(new Set<string>())
const { draft, openDeadline, deadlineFocus } = useTodoDeadline(() => list.value)
useActivityReturn('due-todo', () => list.value)

function dueDate(value: string) {
  const day = dateKey(value, zone.value)
  return calendarDate(day, { month: 'short', year: day.slice(0, 4) === agenda.value.day.slice(0, 4) ? undefined : 'numeric' })
}

// At a deadline the row moves between sections. Keep its active control reachable.
watch(agenda, async () => {
  const control = document.activeElement
  if (!(control instanceof HTMLElement) || !control.id || !list.value?.contains(control)) return
  if (control.id.startsWith('due-check-') && saving.value.has(control.id.slice('due-check-'.length))) return
  await nextTick()
  if (!control.isConnected && document.activeElement === document.body && list.value) {
    const replacement = document.getElementById(control.id)
    if (replacement) replacement.focus()
    else list.value.focus()
  }
}, { flush: 'pre' })

async function complete(todo: DueTodo) {
  if (saving.value.has(todo.id)) return
  const rows = [...agenda.value.overdue, ...agenda.value.later]
  const index = rows.findIndex(row => row.id === todo.id)
  const neighbor = rows[index + 1] || rows[index - 1]
  const button = document.getElementById('due-check-' + todo.id)
  const hadFocus = button === document.activeElement
  saving.value.add(todo.id)
  try {
    await dispatch({ type: 'setTodoStatus', todoId: todo.id, status: 'completed', expectedDeadline: todo.deadline })
    notify(t('common.saved'))
  } catch (failure) { notify(errorMessage(failure), 'error') }
  finally { saving.value.delete(todo.id) }
  await nextTick()
  if (hadFocus && list.value && document.activeElement === document.body) {
    const next = document.getElementById('due-check-' + todo.id) || (neighbor && document.getElementById('due-check-' + neighbor.id))
    const target = next || list.value
    target.focus()
  }
}
</script>
<template>
  <PageHeader :title="t('todos.dueAgenda')" :subtitle="calendarDate(agenda.day, { weekday: 'long', year: 'numeric' })"
    :back="fromHome ? '/' : '/todos'" />
  <div ref="list" class="stack due-agenda" role="region" :aria-label="t('todos.dueAgenda')" tabindex="-1">
    <Panel v-for="group in groups" :key="group.label" :title="t(group.label)" :aria-label="t(group.label)">
      <template #actions><span class="badge">{{ group.todos.length }}</span></template>
      <div v-for="todo in group.todos" :key="todo.id" class="list-row due-row">
        <button :id="'due-check-' + todo.id" type="button" class="todo-check" :aria-disabled="saving.has(todo.id)"
          :aria-label="t('todos.complete') + ': ' + todo.title" @click="complete(todo)" />
        <RouterLink :id="'due-todo-' + todo.id" class="due-link grow" :aria-label="todo.title"
          :to="{ name: 'todos', query: { todo: todo.id, from: 'due', entry: fromHome ? 'home' : undefined } }">
          <p class="row-title"><CategoryBadge :category-id="todo.categoryId" /> {{ todo.title }}</p>
          <div class="row-detail"><time :datetime="todo.deadline" :title="recordClock(todo.deadline, zone)">{{ dueDate(todo.deadline) }} · {{ clock(todo.deadline, zone, 'shortOffset') }}</time>
            <span v-if="todo.status === 'in-progress'" class="badge">{{ t('todos.inProgress') }}</span></div>
        </RouterLink>
        <UiButton :id="'change-deadline-' + todo.id" icon variant="ghost" :aria-label="t('todos.reschedule') + ' · ' + todo.title"
          :title="t('todos.reschedule')" @click="openDeadline(todo.id, todo.deadline)"><Icon name="calendar" :size="17" /></UiButton>
      </div>
    </Panel>
    <Panel v-if="!groups.length"><EmptyState icon="done" :title="t('todos.dueEmpty')" :description="t('todos.dueEmptyBody')" /></Panel>
  </div>
  <TodoDeadlineDialog :draft="draft" :return-focus="deadlineFocus" @close="draft = undefined" />
</template>
<style scoped>
.due-link { min-width: 0; color: var(--ink); text-decoration: none; border-radius: .35rem; }
.due-link:hover .row-title { text-decoration: underline; }
.due-row > svg { color: var(--muted); }
.due-row time { font-variant-numeric: tabular-nums; }
.due-row .row-title { overflow-wrap: anywhere; }
</style>
