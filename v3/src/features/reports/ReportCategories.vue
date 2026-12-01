<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import { dateKey } from '../../domain/time'
import type { CategorySource, weeklyReview } from '../../domain/weekly-review'
import { calendarDate, clock, exactDuration, t } from '../../i18n'
import Icon from '../../ui/Icon.vue'
import Panel from '../../ui/Panel.vue'
import UiButton from '../../ui/UiButton.vue'
import CategoryBadge from '../categories/CategoryBadge.vue'
import { useActivityReturn } from '../history/history-route'

const props = defineProps<{
  categories: ReturnType<typeof weeklyReview>['categories']
  period: { month: string } | { date: string }
}>()
const route = useRoute(), router = useRouter()
const list = ref<HTMLElement>()
const monthly = computed(() => 'month' in props.period)
const active = computed(() => props.categories.find(item => item.category.id === route.query.category))
const pages = computed(() => typeof route.query.sources === 'string' && /^[1-9]\d{0,5}$/.test(route.query.sources) ? Number(route.query.sources) : 1)
const sources = computed(() => [...(active.value?.sources || [])].sort((a, b) =>
  b.interval[1] - a.interval[1] || b.interval[0] - a.interval[0] || a.record.id.localeCompare(b.record.id)))
const zone = computed(() => current.value.preferences.timeZone)
function select(category?: string, count = 1) {
  return router.replace({ name: monthly.value ? 'monthly' : 'weekly', query: {
    ...route.query, ...props.period, category, sources: count > 1 ? String(count) : undefined,
  } })
}
function target(id: string) {
  const report = router.resolve({ name: monthly.value ? 'monthly' : 'weekly',
    query: { ...route.query, ...props.period }, hash: '#category-record-' + id }).fullPath
  return { name: 'record', params: { id }, query: { from: 'category-report', report } }
}
function intervalLabel({ interval: [from, until] }: CategorySource) {
  const start = new Date(from).toISOString(), end = new Date(until).toISOString()
  const first = dateKey(start, zone.value), last = dateKey(end, zone.value)
  const ends = (first === last ? '' : calendarDate(last) + ' · ') + clock(end, zone.value, 'shortOffset')
  return calendarDate(first) + ' · ' + clock(start, zone.value, 'shortOffset') + ' – ' + ends
}
useActivityReturn('category-record', () => list.value?.querySelector<HTMLButtonElement>('[aria-expanded=true]') || list.value || null)
</script>
<template>
  <Panel :title="t(monthly ? 'monthly.categories' : 'weekly.categories')">
    <div ref="list" class="panel-body stack" tabindex="-1">
      <div v-for="item in categories" :key="item.category.id">
        <button class="category-row category-toggle" type="button" :aria-expanded="active === item"
          :aria-controls="active === item ? 'category-sources-' + item.category.id : undefined"
          @click="select(active === item ? undefined : item.category.id)">
          <CategoryBadge :category-id="item.category.id" />
          <span class="category-total"><strong>{{ exactDuration(item.minutes) }}</strong><Icon :name="active === item ? 'expand' : 'next'" :size="16" /></span>
        </button>
        <div v-if="active === item" :id="'category-sources-' + item.category.id" class="category-sources">
          <p v-if="item.reference" class="small muted">{{ t('weekly.reference', { value: exactDuration(item.reference) }) }}</p>
          <p v-if="item.overlap" class="small muted">{{ t('reports.categoryOverlap', { duration: exactDuration(item.overlap) }) }}</p>
          <RouterLink v-for="source in sources.slice(0, pages * 20)" :id="'category-record-' + source.record.id" :key="source.record.id" class="source-link" :to="target(source.record.id)">
            <span class="source-top"><span>{{ source.record.title }}</span><strong>{{ exactDuration((source.interval[1] - source.interval[0]) / 60000) }}</strong></span>
            <small>{{ intervalLabel(source) }}<template v-if="source.record.timing === 'confirmed-reference'"> · {{ t('record.estimated') }}</template><template v-if="source.interval[0] !== Date.parse(source.record.startAt) || source.interval[1] !== Date.parse(source.record.endAt)"> · {{ t('reports.clipped') }}</template></small>
          </RouterLink>
          <UiButton v-if="sources.length > pages * 20" variant="ghost" @click="select(item.category.id, pages + 1)">{{ t('history.more') }}</UiButton>
        </div>
      </div>
      <p class="small muted">{{ t(categories.length ? 'weekly.categoryHelp' : monthly ? 'monthly.empty' : 'weekly.empty') }}</p>
    </div>
  </Panel>
</template>
<style scoped>
.category-toggle { width: 100%; min-height: 44px; border: 0; border-radius: var(--radius-sm); background: transparent; color: var(--ink); font: inherit; text-align: start; cursor: pointer; }
.category-toggle > :first-child { justify-self: start; }
.category-toggle:hover, .source-link:hover { background: var(--subtle); }
.category-toggle:focus-visible, .source-link:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.category-total, .source-top { display: flex; align-items: baseline; gap: var(--space-2); }
.category-sources { border-inline-start: 2px solid var(--line); padding-inline-start: var(--space-4); }
.source-link { display: grid; gap: .2rem; padding: var(--space-3) 0; border-radius: var(--radius-sm); color: var(--ink); text-decoration: none; overflow-wrap: anywhere; }
.source-top { justify-content: space-between; }
.source-top strong { flex: none; font-size: var(--text-sm); }
.source-link small { color: var(--muted); }
</style>
