<script setup lang="ts">
import { computed, inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { InboxMessage } from '../../domain/inbox'
import { inboxKey } from './reminder-clock'
import { current, dispatch } from '../../application/runtime'
import { dateKey } from '../../domain/time'
import { t, calendarDate, clock, duration, errorMessage } from '../../i18n'
import { notify } from '../../ui/state'
import PageHeader from '../../ui/PageHeader.vue'
import UiButton from '../../ui/UiButton.vue'
import TodoDeadlineDialog from '../todos/TodoDeadlineDialog.vue'
import { useTodoDeadline } from '../todos/useTodoDeadline'
import ReminderTimeDialog from './ReminderTimeDialog.vue'
import ActionMenu from '../../ui/ActionMenu.vue'
import Icon from '../../ui/Icon.vue'
import EmptyState from '../../ui/EmptyState.vue'
import CategoryBadge from '../categories/CategoryBadge.vue'

const router = useRouter()
const unreadOnly = ref(false)
const scheduling = ref<InboxMessage>()
const openerId = ref('')
const unreadFilter = ref<HTMLButtonElement>()
const { draft, openDeadline, deadlineFocus } = useTodoDeadline(() => unreadFilter.value || null)
function openSchedule(message: InboxMessage) {
  openerId.value = 'reminder-later-' + message.todoId
  scheduling.value = message
}
function returnToInbox() {
  return document.getElementById(openerId.value) || unreadFilter.value || null
}
const messages = inject(inboxKey)!
const unread = computed(() => messages.value.filter(message => !message.read))
const rows = computed(() => unreadOnly.value ? unread.value : messages.value)
function reminderKey({ todoId, deadline, stage, version }: InboxMessage) {
  return { todoId, deadline, stage, version }
}
function localTime(value: string, onDateOf?: string) {
  const zone = current.value.preferences.timeZone
  const day = dateKey(value, zone)
  const time = clock(value, zone, 'shortOffset')
  if (onDateOf && dateKey(onDateOf, zone) === day) return time
  return calendarDate(day, { month: 'short', year: 'numeric' }) + ' · ' + time
}
async function setReminder(message: InboxMessage, minutes?: number) {
  const reminder = reminderKey(message)
  try {
    if (minutes === undefined) await dispatch({ type: 'resumeReminder', reminder })
    else await dispatch({ type: 'snoozeReminder', reminder, minutes })
    if (unreadOnly.value && minutes !== undefined) {
      const scheduled = messages.value.find(item => item.todoId === message.todoId)?.snoozedUntil
      if (scheduled) notify(t('inbox.snoozedUntil', { when: localTime(scheduled) }))
    }
  } catch (failure) { notify(errorMessage(failure), 'error') }
}
function reminderMenu(message: InboxMessage) {
  const items = []
  const remaining = Date.parse(message.deadline) - Date.now()
  for (const minutes of [30, 120, 1440]) {
    const atDeadline = message.stage === 'upcoming' && minutes * 60_000 >= remaining
    items.push({ label: atDeadline ? t('inbox.atDeadline') : t('inbox.after', { duration: duration(minutes) }),
      action: () => setReminder(message, minutes) })
    if (atDeadline) break
  }
  items.push({ label: t('inbox.chooseTime'), action: () => openSchedule(message) })
  if (message.snoozedUntil) items.push({ label: t('inbox.resume'), action: () => setReminder(message) })
  return items
}
function finishSchedule(at?: string) {
  scheduling.value = undefined
  if (at && unreadOnly.value) notify(t('inbox.snoozedUntil', { when: localTime(at) }))
}
async function markRead(items: InboxMessage[]) {
  if (items.length) await dispatch({ type: 'readReminders', reminders: items.map(reminderKey) })
}
async function readAll() {
  try { await markRead(unread.value) } catch (failure) { notify(errorMessage(failure), 'error') }
}
async function open(message: InboxMessage) {
  try {
    if (!message.read) await markRead([message])
    await router.push({ name: 'todos', query: { todo: message.todoId, from: 'inbox' } })
  } catch (failure) { notify(errorMessage(failure), 'error') }
}
</script>
<template>
  <PageHeader :title="t('inbox.title')" back="/"><UiButton v-if="unread.length" @click="readAll">{{ t('inbox.readAll') }}</UiButton></PageHeader>
  <section class="panel">
    <header class="panel-header">
      <div class="filter-tabs">
        <button type="button" class="filter-tab" :aria-pressed="!unreadOnly" @click="unreadOnly = false">{{ t('common.all') }}</button>
        <button ref="unreadFilter" type="button" class="filter-tab" :aria-pressed="unreadOnly" @click="unreadOnly = true">{{ t('inbox.unread', { count: unread.length }) }}</button>
      </div>
    </header>
    <div v-for="message in rows" :key="message.todoId" class="inbox-item">
      <button type="button" class="list-row inbox-row" @click="open(message)">
        <span class="row-mark"><Icon :name="message.stage === 'overdue' ? 'flag' : 'calendar'" :size="18" /></span>
        <span class="grow"><span class="row-title"><CategoryBadge :category-id="message.categoryId" /> <span>{{ message.title }}</span></span>
          <span class="row-detail"><strong>{{ t('inbox.' + message.stage) }}</strong> ·
            <time :datetime="message.deadline">{{ localTime(message.deadline) }}</time>
          </span>
          <span v-if="message.snoozedUntil" class="row-detail wake-time"><Icon name="timer" :size="14" />
            <time :datetime="message.snoozedUntil" :title="localTime(message.snoozedUntil)">{{ t('inbox.snoozedUntil', { when: localTime(message.snoozedUntil, message.deadline) }) }}</time>
          </span>
        </span>
        <span v-if="!message.read" class="unread-dot"><span class="sr-only">{{ t('inbox.new') }}</span></span>
        <Icon name="next" :size="16" />
      </button>
      <UiButton :id="'change-deadline-' + message.todoId" variant="ghost" icon class="deadline-button"
        :aria-label="t('todos.reschedule') + ' · ' + message.title" :title="t('todos.reschedule')" @click="openDeadline(message.todoId, message.deadline)"><Icon name="calendar" :size="17" /></UiButton>
      <ActionMenu :items="reminderMenu(message)"><template #trigger>
        <UiButton :id="'reminder-later-' + message.todoId" variant="ghost" class="snooze-button" :aria-label="t('inbox.snooze') + ' · ' + message.title"><Icon name="timer" :size="16" /><span class="full-label">{{ t('inbox.snooze') }}</span><span class="short-label">{{ t('inbox.later') }}</span></UiButton>
      </template></ActionMenu>
    </div>
    <EmptyState v-if="!rows.length" icon="bell" :title="t(unreadOnly ? 'inbox.caughtUp' : 'inbox.empty')" :description="unreadOnly ? undefined : t('inbox.emptyHelp')" />
  </section>
  <TodoDeadlineDialog :draft="draft" :return-focus="deadlineFocus" @close="draft = undefined" />
  <ReminderTimeDialog :message="scheduling" :return-focus="returnToInbox" @close="finishSchedule()" @saved="finishSchedule" />
</template>
<style scoped>
.inbox-item { display: flex; align-items: center; gap: .25rem; padding-inline-end: var(--space-4); border-bottom: 1px solid var(--line); }
.inbox-item:last-child { border-bottom: 0; }
.deadline-button, .snooze-button { flex: none; }
.inbox-row .row-title { overflow-wrap: anywhere; }
.short-label { display: none; }
.inbox-row .row-detail { display: block; }
.wake-time svg { vertical-align: -.15em; margin-inline-end: .2rem; }
.wake-time { color: var(--accent); }
.inbox-row { flex: 1; min-width: 0; text-align: start; font: inherit; color: var(--ink); background: transparent; border: 0; cursor: pointer; }
.inbox-row:hover, .inbox-row:focus-visible { background: var(--subtle); }
.inbox-row .grow { min-width: 0; }
.unread-dot { flex: none; width: .5rem; height: .5rem; border-radius: 50%; background: var(--accent); }
@media (max-width: 520px) {
  .inbox-item { align-items: flex-start; padding-inline-end: .5rem; }
  .inbox-row { padding-inline: var(--space-4) 0; gap: .45rem; }
  .inbox-row .row-mark, .snooze-button .full-label { display: none; }
  .snooze-button .short-label { display: inline; }
  .deadline-button { margin-block: .65rem; }
  .snooze-button { margin-block: .65rem; font-size: .8rem; padding: .4rem; }
}
</style>
