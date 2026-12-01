<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import { current } from '../../application/runtime'
import { dateKey } from '../../domain/time'
import type { PeriodRecordSource } from '../../domain/weekly-review'
import { calendarDate, clock, exactDuration, t } from '../../i18n'

const props = defineProps<{ sources: PeriodRecordSource[]; limit: number; idPrefix: string; to: (id: string) => RouteLocationRaw }>()
const sources = computed(() => [...props.sources].sort((a, b) =>
  b.interval[1] - a.interval[1] || b.interval[0] - a.interval[0] || a.record.id.localeCompare(b.record.id)))
const zone = computed(() => current.value.preferences.timeZone)
function intervalLabel({ interval: [from, until] }: PeriodRecordSource) {
  const start = new Date(from).toISOString(), end = new Date(until).toISOString()
  const first = dateKey(start, zone.value), last = dateKey(end, zone.value)
  const ends = (first === last ? '' : calendarDate(last) + ' · ') + clock(end, zone.value, 'shortOffset')
  return calendarDate(first) + ' · ' + clock(start, zone.value, 'shortOffset') + ' – ' + ends
}
</script>
<template>
  <RouterLink v-for="source in sources.slice(0, limit)" :id="idPrefix + source.record.id" :key="source.record.id" class="source-link" :to="to(source.record.id)">
    <span class="source-top"><span>{{ source.record.title }}</span><strong>{{ exactDuration((source.interval[1] - source.interval[0]) / 60000) }}</strong></span>
    <small>{{ intervalLabel(source) }}<template v-if="source.record.timing === 'confirmed-reference'"> · {{ t('record.estimated') }}</template><template v-if="source.interval[0] !== Date.parse(source.record.startAt) || source.interval[1] !== Date.parse(source.record.endAt)"> · {{ t('reports.clipped') }}</template></small>
  </RouterLink>
</template>
<style scoped>
.source-link:hover { background: var(--subtle); }
.source-link:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.source-top { display: flex; align-items: baseline; gap: var(--space-2); }
.source-link { display: grid; gap: .2rem; padding: var(--space-3) 0; border-radius: var(--radius-sm); color: var(--ink); text-decoration: none; overflow-wrap: anywhere; }
.source-top { justify-content: space-between; }
.source-top strong { flex: none; font-size: var(--text-sm); }
.source-link small { color: var(--muted); }
</style>
