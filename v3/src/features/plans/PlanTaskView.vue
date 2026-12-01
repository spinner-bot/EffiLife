<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import { effectivePlanCategory } from '../../domain/plans'
import { planTaskReview } from '../../domain/selectors'
import { dateKey, minutesBetween } from '../../domain/time'
import { calendarDate, exactDuration, recordClock, t } from '../../i18n'
import { openRecord } from '../../ui/state'
import PageHeader from '../../ui/PageHeader.vue'
import Panel from '../../ui/Panel.vue'
import UiButton from '../../ui/UiButton.vue'
import Icon from '../../ui/Icon.vue'
import CategoryBadge from '../categories/CategoryBadge.vue'
import { useActivityReturn } from '../history/history-route'
import { logDateLabel } from './log-date'
import { planReturn } from './task-route'

const route = useRoute(), router = useRouter()
const plan = computed(() => current.value.plans.find(item => item.id === route.params.id))
const task = computed(() => plan.value?.nodes.find(node => node.id === route.params.taskId && node.kind === 'task' && !node.deletedAt))
const review = computed(() => plan.value && task.value && planTaskReview(current.value, plan.value, task.value.id))
const recordById = computed(() => new Map(review.value?.records.map(record => [record.id, record])))
const zone = computed(() => current.value.preferences.timeZone)
const summary = ref<HTMLElement | null>(null)
useActivityReturn('task-record', () => summary.value)
const back = computed(() => {
  if (!plan.value) return { name: 'plans' }
  return planReturn(router, route.query.origin, 'plan', plan.value.id) ||
    { name: 'plan', params: { id: plan.value.id }, hash: task.value ? '#plan-row-task-' + task.value.id : '' }
})
function recordLink(id: string, row: 'entry' | 'log') {
  const origin = router.resolve({ name: 'plan-task', params: route.params, query: route.query, hash: '#task-record-' + row + '-' + id }).fullPath
  return { name: 'record', params: { id }, query: { from: 'plan-task', origin } }
}
function pageNumber(key: 'logs' | 'sessions') {
  const value = route.query[key]
  return typeof value === 'string' && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : 1
}
function showMore(key: 'logs' | 'sessions') {
  return router.replace({ name: 'plan-task', params: route.params, query: { ...route.query, [key]: String(pageNumber(key) + 1) } })
}
</script>
<template>
  <template v-if="plan && task && review">
    <PageHeader :title="task.title" :eyebrow="plan.title" :subtitle="task.description" :back="back">
      <UiButton v-if="!plan.archivedAt" variant="primary" @click="openRecord({ planId: plan.id, taskId: task.id })">
        <Icon name="log" :size="17" />{{ t('plans.recordProgress') }}
      </UiButton>
    </PageHeader>
    <div class="stack">
      <section ref="summary" class="panel panel-body task-summary" tabindex="-1" :aria-label="t('plans.totalTime')">
        <div class="cluster spread">
          <div><p class="stat-label">{{ t('plans.totalTime') }}</p><strong class="stat-value">{{ exactDuration(review.minutes) }}</strong></div>
          <div class="cluster"><CategoryBadge :category-id="effectivePlanCategory(current, plan, task.id)" />
            <span class="badge" :class="{ success: task.completedAt }">{{ t(task.completedAt ? 'plans.completed' : 'plans.pending') }}</span>
            <span v-if="plan.archivedAt" class="badge">{{ t('plans.archived') }}</span>
          </div>
        </div>
        <p v-if="task.estimatedMinutes" class="muted small">{{ t('plans.taskEstimate', { value: exactDuration(task.estimatedMinutes) }) }}</p>
        <p v-if="review.overlap" class="muted small">{{ t('todos.timeOverlap', { value: exactDuration(review.overlap) }) }}</p>
        <p v-if="review.reference" class="muted small">{{ t('todos.timeReference', { value: exactDuration(review.reference) }) }}</p>
      </section>
      <div class="plan-detail-grid">
        <Panel :title="t('plans.logs')">
          <template #actions><span class="muted small">{{ review.logs.length }}</span></template>
          <div class="panel-body">
            <article v-for="log in review.logs.slice(0, pageNumber('logs') * 30)" :key="log.id" class="log-entry" :data-log-id="log.id">
              <div class="cluster spread small muted"><time :datetime="log.timePrecision === 'date' ? dateKey(log.occurredAt, zone) : log.timePrecision === 'hour' ? undefined : log.occurredAt">{{ logDateLabel(log, zone) }}</time>
                <span v-if="log.kind === 'completion'" class="badge success">{{ t('plans.completed') }}</span>
              </div>
              <p class="log-content">{{ log.content }}</p>
              <RouterLink v-for="id in log.recordIds" :id="'task-record-log-' + id" :key="id" :to="recordLink(id, 'log')" class="text-link small log-source">
                <Icon name="time" :size="15" />{{ t('home.viewTime') }} · {{ recordById.get(id)?.title }}
              </RouterLink>
              <p v-if="log.timingReference && !log.recordIds.length" class="small muted">{{ t('record.referencePrecise', { duration: exactDuration(log.timingReference.minutes) }) }}</p>
            </article>
            <p v-if="!review.logs.length" class="muted small">{{ t('plans.noLogs') }}</p>
            <UiButton v-if="pageNumber('logs') * 30 < review.logs.length" @click="showMore('logs')">{{ t('history.more') }}</UiButton>
          </div>
        </Panel>
        <Panel :title="t('time.records')">
          <template #actions><span class="muted small">{{ review.records.length }}</span></template>
          <RouterLink v-for="record in review.records.slice(0, pageNumber('sessions') * 30)" :id="'task-record-entry-' + record.id" :key="record.id" class="list-row task-session" :to="recordLink(record.id, 'entry')">
            <div class="grow"><div class="cluster spread"><p class="row-title">{{ record.title }}</p><strong class="session-length">{{ exactDuration(minutesBetween(record.startAt, record.endAt)) }}</strong></div>
              <p class="row-detail"><time :datetime="record.startAt">{{ calendarDate(dateKey(record.startAt, zone), { year: 'numeric' }) }} · {{ recordClock(record.startAt, zone) }}</time>
                <span>{{ t(record.timing === 'confirmed-reference' ? 'record.estimated' : 'record.actual') }}</span></p>
            </div><Icon name="next" :size="16" />
          </RouterLink>
          <div v-if="!review.records.length || pageNumber('sessions') * 30 < review.records.length" class="panel-body">
            <p v-if="!review.records.length" class="muted small">{{ t('plans.taskNoTime') }}</p>
            <UiButton v-else @click="showMore('sessions')">{{ t('history.more') }}</UiButton>
          </div>
        </Panel>
      </div>
    </div>
  </template>
  <PageHeader v-else :title="t('plans.taskMissing')" :back="back" />
</template>
<style scoped>
.task-summary > p { margin: .45rem 0 0; }
.task-session { color: var(--ink); text-decoration: none; }
.task-session:hover, .task-session:focus-visible { background: var(--subtle); }
.session-length { font-variant-numeric: tabular-nums; font-size: .9rem; }
.task-session .grow { min-width: 0; overflow-wrap: anywhere; }
.log-source { display: flex; width: fit-content; gap: .35rem; margin-top: .35rem; }
.log-content { white-space: pre-wrap; overflow-wrap: anywhere; }
</style>
