<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import { activityHistory, matchesActivity, type Activity } from '../../domain/activity-history'
import { dateKey } from '../../domain/time'
import { t, calendarDate } from '../../i18n'
import PageHeader from '../../ui/PageHeader.vue'
import EmptyState from '../../ui/EmptyState.vue'
import UiButton from '../../ui/UiButton.vue'
import ActivityRow from './ActivityRow.vue'
import { historyFilters, historyQuery } from './history-route'

const route = useRoute(), router = useRouter()
const filters = computed(() => historyFilters(route.query))
const sources = ['record', 'log', 'todo'] as const
const entries = computed(() => activityHistory(current.value))
const matches = computed(() => entries.value.filter(entry => matchesActivity(entry, filters.value.q, filters.value.source || undefined)))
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
function filter(q: string, source: string, page = 1) {
  return router.replace({ name: 'history', query: historyQuery(q, source, page) })
}
const query = computed({
  get: () => filters.value.q,
  set: (q: string) => { void filter(q, filters.value.source) },
})
</script>
<template>
  <PageHeader :title="t('history.title')" back="/" />
  <div class="stack">
    <div class="history-filters">
      <label class="field"><span class="sr-only">{{ t('history.search') }}</span><input v-model="query" class="input" type="search" :placeholder="t('history.search')" /></label>
      <label class="field"><span class="sr-only">{{ t('history.source') }}</span><select class="select" :value="filters.source" @change="filter(query, ($event.target as HTMLSelectElement).value)">
        <option value="">{{ t('common.all') }}</option><option v-for="source in sources" :key="source" :value="source">{{ t('history.' + source) }}</option>
      </select></label>
      <span class="small muted" role="status">{{ t('history.count', { count: matches.length }) }}</span>
    </div>
    <section v-for="[day, rows] in days" :key="day" class="panel">
      <header class="panel-header"><h2>{{ calendarDate(day, { year: 'numeric', weekday: 'short' }) }}</h2></header>
      <ActivityRow v-for="entry in rows" :key="entry.source + ':' + entry.id" :entry="entry" :origin="{ ...historyQuery(query, filters.source, filters.page), from: 'history' }" />
    </section>
    <EmptyState v-if="!matches.length" :title="t(entries.length ? 'history.none' : 'home.emptyRecordsTitle')" icon="log">
      <UiButton v-if="query || filters.source" @click="filter('', '')">{{ t('history.reset') }}</UiButton>
    </EmptyState>
    <UiButton v-if="visibleCount < matches.length" @click="filter(query, filters.source, filters.page + 1)">{{ t('history.more') }}</UiButton>
  </div>
</template>
<style scoped>
.history-filters { display: flex; align-items: center; flex-wrap: wrap; gap: .75rem; }
.history-filters .field:first-child { flex: 1 1 16rem; }
.history-filters .field { margin: 0; }
</style>
