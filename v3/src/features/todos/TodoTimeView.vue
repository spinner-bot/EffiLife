<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import type { TimeRecord } from '../../domain/models'
import { todoTimeReview } from '../../domain/todos'
import { dateKey, minutesBetween } from '../../domain/time'
import { calendarDate, clock, exactDuration, recordClock, t } from '../../i18n'
import EmptyState from '../../ui/EmptyState.vue'
import Icon from '../../ui/Icon.vue'
import PageHeader from '../../ui/PageHeader.vue'
import Panel from '../../ui/Panel.vue'
import UiButton from '../../ui/UiButton.vue'
import CategoryBadge from '../categories/CategoryBadge.vue'
import { useActivityReturn } from '../history/history-route'

const route = useRoute(), router = useRouter()
const todo = computed(() => current.value.todos.find(item => item.id === route.params.id))
const review = computed(() => todo.value && todoTimeReview(current.value, todo.value))
const zone = computed(() => current.value.preferences.timeZone)
const page = computed(() => typeof route.query.sessions === 'string' && /^[1-9]\d{0,5}$/.test(route.query.sessions) ? Number(route.query.sessions) : 1)
const days = computed(() => {
  const groups = new Map<string, TimeRecord[]>()
  for (const record of review.value?.records.slice(0, page.value * 30) || []) {
    const day = dateKey(record.startAt, zone.value)
    const group = groups.get(day)
    if (group) group.push(record)
    else groups.set(day, [record])
  }
  return groups
})
const back = computed(() => {
  if (!todo.value) return { name: 'todos' }
  const { sessions, ...query } = route.query
  return { name: 'todos', query: { ...query, todo: todo.value.id }, hash: '#todo-total-' + todo.value.id }
})
function returnTo(record: TimeRecord) {
  return router.resolve({ name: 'todo-time', params: { id: todo.value!.id }, query: route.query, hash: '#todo-time-' + record.id }).fullPath
}
function endLabel(record: TimeRecord, startDay: string) {
  const endDay = dateKey(record.endAt, zone.value)
  const end = clock(record.endAt, zone.value, 'shortOffset')
  return endDay === startDay ? end : calendarDate(endDay, { month: 'short', year: 'numeric' }) + ' · ' + end
}
const summary = ref<HTMLElement | null>(null)
useActivityReturn('todo-time', () => summary.value)
</script>
<template>
  <template v-if="todo && review">
    <PageHeader :title="todo.title" :eyebrow="t('todos.timeTitle')" :back="back" />
    <div class="stack">
      <section ref="summary" class="panel panel-body task-time-summary" tabindex="-1" :aria-label="t('stats.recorded')">
        <div class="cluster spread"><div><p class="stat-label">{{ t('stats.recorded') }}</p><strong class="stat-value">{{ exactDuration(review.minutes) }}</strong></div>
          <span class="muted small">{{ t('todos.timeCount', { count: review.records.length }) }}</span></div>
        <p v-if="review.overlap" class="muted small">{{ t('todos.timeOverlap', { value: exactDuration(review.overlap) }) }}</p>
        <p v-if="review.reference" class="muted small">{{ t('todos.timeReference', { value: exactDuration(review.reference) }) }}</p>
      </section>
      <Panel v-for="[day, records] in days" :key="day" :title="calendarDate(day, { weekday: 'short', year: 'numeric' })">
        <template #actions><RouterLink class="text-link small day-link" :to="{ name: 'time', query: { date: day, report: returnTo(records[0]!) } }">{{ t('todos.timeDay') }}<Icon name="next" :size="14" /></RouterLink></template>
        <RouterLink v-for="record in records" :id="'todo-time-' + record.id" :key="record.id" class="list-row task-session"
          :to="{ name: 'record', params: { id: record.id }, query: { from: 'todo-time', report: returnTo(record) } }">
          <div class="grow"><div class="session-heading">
            <p class="row-title"><CategoryBadge :category-id="record.categoryId" /> <span>{{ record.title }}</span></p>
            <strong class="session-length">{{ exactDuration(minutesBetween(record.startAt, record.endAt)) }}</strong>
          </div>
          <div class="row-detail"><span><time :datetime="record.startAt" :title="recordClock(record.startAt, zone)">{{ clock(record.startAt, zone, 'shortOffset') }}</time>
            — <time :datetime="record.endAt" :title="recordClock(record.endAt, zone)">{{ endLabel(record, day) }}</time></span>
            <span v-if="record.timing === 'confirmed-reference'">{{ t('record.estimated') }}</span><span v-if="record.note" class="session-note" :title="record.note">{{ record.note }}</span>
          </div></div><Icon name="next" :size="16" />
        </RouterLink>
      </Panel>
      <UiButton v-if="page * 30 < review.records.length" @click="router.replace({ name: 'todo-time', params: { id: todo.id }, query: { ...route.query, sessions: String(page + 1) } })">{{ t('history.more') }}</UiButton>
      <EmptyState v-if="!review.records.length" icon="time" :title="t('todos.timeEmpty')" />
    </div>
  </template>
  <template v-else><PageHeader :title="t('todos.timeMissing')" :back="back" /></template>
</template>
<style scoped>
.task-time-summary > p { margin: .45rem 0 0; }
.task-session { color: var(--ink); text-decoration: none; }
.task-session:hover, .task-session:focus-visible { background: var(--subtle); }
.task-session .grow { min-width: 0; }
.session-heading { display: flex; align-items: baseline; flex-wrap: wrap; justify-content: space-between; gap: .2rem .75rem; }
.session-length { font-variant-numeric: tabular-nums; font-size: .95rem; }
.session-note { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }
.day-link { white-space: nowrap; }
</style>
