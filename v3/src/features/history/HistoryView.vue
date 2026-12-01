<script setup lang="ts">
import { computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import { activityHistory, historyDateBounds, matchesActivity, type Activity, type ActivitySource } from '../../domain/activity-history'
import { dateKey } from '../../domain/time'
import { t, calendarDate } from '../../i18n'
import PageHeader from '../../ui/PageHeader.vue'
import EmptyState from '../../ui/EmptyState.vue'
import UiButton from '../../ui/UiButton.vue'
import ActivityRow from './ActivityRow.vue'
import HistoryDateControls from './HistoryDateControls.vue'
import { historyFilters, historyQuery, historyRowId, type HistoryFilters } from './history-route'

const route = useRoute(), router = useRouter()
const filters = computed(() => historyFilters(route.query))
const sources = ['record', 'log', 'todo'] as const
const entries = computed(() => activityHistory(current.value))
const bounds = computed(() => historyDateBounds(filters.value.since, filters.value.until, current.value.preferences.timeZone))
const matches = computed(() => {
  const range = bounds.value
  if (!range) return []
  const { q, source, since, until } = filters.value
  return entries.value.filter(entry => {
    if (since || until) {
      const at = Date.parse(entry.at)
      if (at < range[0] || at >= range[1]) return false
    }
    return matchesActivity(entry, q, source || undefined)
  })
})
const visibleCount = computed(() => Math.min(matches.value.length, 30 * filters.value.page))
const days = computed(() => {
  const groups = new Map<string, Activity[]>()
  for (const entry of matches.value.slice(0, visibleCount.value)) {
    const day = dateKey(entry.at, current.value.preferences.timeZone)
    const group = groups.get(day)
    if (group) group.push(entry)
    else groups.set(day, [entry])
  }
  return groups
})
function filter(changes: Partial<HistoryFilters>) {
  return router.replace({ name: 'history', query: historyQuery({ ...filters.value, page: 1, ...changes }) })
}
function restoreRow() {
  if (!route.hash.startsWith('#history-')) return
  const row = document.getElementById(route.hash.slice(1))
  if (row) {
    row.focus({ preventScroll: true })
    row.scrollIntoView({ block: 'center' })
  } else {
    window.scrollTo({ top: 0 })
  }
}
onMounted(restoreRow)
watch(() => route.hash, restoreRow, { flush: 'post' })
const query = computed({
  get: () => filters.value.q,
  set: (q: string) => { void filter({ q }) },
})
</script>
<template>
  <PageHeader :title="t('history.title')" back="/" />
  <div class="stack">
    <div class="history-filters">
      <label class="field"><span class="sr-only">{{ t('history.search') }}</span><input v-model="query" class="input" type="search" :placeholder="t('history.search')" /></label>
      <label class="field"><span class="sr-only">{{ t('history.source') }}</span><select class="select" :value="filters.source" @change="filter({ source: ($event.target as HTMLSelectElement).value as ActivitySource | '' })">
        <option value="">{{ t('common.all') }}</option><option v-for="source in sources" :key="source" :value="source">{{ t('history.' + source) }}</option>
      </select></label>
      <span class="small muted" role="status">{{ t('history.count', { count: matches.length }) }}</span>
    </div>
    <HistoryDateControls :since="filters.since" :until="filters.until" @change="filter" />
    <p v-if="!bounds" role="alert" class="form-error">{{ t('history.invalidDates') }}</p>
    <section v-for="[day, rows] in days" :key="day" class="panel">
      <header class="panel-header"><h2>{{ calendarDate(day, { year: 'numeric', weekday: 'short' }) }}</h2></header>
      <ActivityRow v-for="entry in rows" :id="historyRowId(entry)" :key="historyRowId(entry)" :entry="entry" :origin="{ ...historyQuery(filters), from: 'history' }" />
    </section>
    <EmptyState v-if="bounds && !matches.length" :title="t(entries.length ? 'history.none' : 'home.emptyRecordsTitle')" icon="log">
      <UiButton v-if="query || filters.source || filters.since || filters.until" @click="filter({ q: '', source: '', since: '', until: '' })">{{ t('history.reset') }}</UiButton>
    </EmptyState>
    <UiButton v-if="visibleCount < matches.length" @click="filter({ page: filters.page + 1 })">{{ t('history.more') }}</UiButton>
  </div>
</template>
<style scoped>
.history-filters { display: flex; align-items: center; flex-wrap: wrap; gap: .75rem; }
.history-filters .field:first-child { flex: 1 1 16rem; }
.history-filters .field { margin: 0; }
</style>
