<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { inboxMessages, type InboxMessage } from '../../domain/inbox'
import { current, dispatch } from '../../application/runtime'
import { dateKey } from '../../domain/time'
import { t, calendarDate, clock, errorMessage } from '../../i18n'
import { useNow } from '../../ui/useNow'
import { notify } from '../../ui/state'
import PageHeader from '../../ui/PageHeader.vue'
import UiButton from '../../ui/UiButton.vue'
import Icon from '../../ui/Icon.vue'
import EmptyState from '../../ui/EmptyState.vue'
import CategoryBadge from '../categories/CategoryBadge.vue'

const router = useRouter(), now = useNow()
const unreadOnly = ref(false)
const messages = computed(() => inboxMessages(current.value, now.value))
const unread = computed(() => messages.value.filter(message => !message.read))
const rows = computed(() => unreadOnly.value ? unread.value : messages.value)
async function markRead(items: InboxMessage[]) {
  if (items.length) await dispatch({ type: 'readReminders', reminders: items.map(({ todoId, deadline, stage }) => ({ todoId, deadline, stage })) })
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
        <button type="button" class="filter-tab" :aria-pressed="unreadOnly" @click="unreadOnly = true">{{ t('inbox.unread', { count: unread.length }) }}</button>
      </div>
    </header>
    <button v-for="message in rows" :key="message.todoId" type="button" class="list-row inbox-row" @click="open(message)">
      <span class="row-mark"><Icon :name="message.stage === 'overdue' ? 'flag' : 'calendar'" :size="18" /></span>
      <span class="grow"><span class="row-title"><CategoryBadge :category-id="message.categoryId" />{{ message.title }}</span>
        <span class="row-detail"><strong>{{ t('inbox.' + message.stage) }}</strong>
          <span>{{ calendarDate(dateKey(message.deadline, current.preferences.timeZone), { year: 'numeric' }) }} · {{ clock(message.deadline, current.preferences.timeZone) }}</span>
        </span>
      </span>
      <span v-if="!message.read" class="unread-dot"><span class="sr-only">{{ t('inbox.new') }}</span></span>
      <Icon name="next" :size="16" />
    </button>
    <EmptyState v-if="!rows.length" icon="bell" :title="t(unreadOnly ? 'inbox.caughtUp' : 'inbox.empty')" :description="unreadOnly ? undefined : t('inbox.emptyHelp')" />
  </section>
</template>
<style scoped>
.inbox-row { width: 100%; text-align: start; font: inherit; color: var(--ink); background: transparent; border: 0; border-bottom: 1px solid var(--line); cursor: pointer; }
.inbox-row:hover, .inbox-row:focus-visible { background: var(--subtle); }
.inbox-row .grow { min-width: 0; }
.unread-dot { flex: none; width: .5rem; height: .5rem; border-radius: 50%; background: var(--accent); }
</style>
