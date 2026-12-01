<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import { dateKey, validDay } from '../../domain/time'
import { shiftDate } from '../../domain/calendar-week'
import { weeklyReview } from '../../domain/weekly-review'
import { calendarDate, duration, t } from '../../i18n'
import { useNow } from '../../ui/useNow'
import UiButton from '../../ui/UiButton.vue'
import PageHeader from '../../ui/PageHeader.vue'
import Panel from '../../ui/Panel.vue'
import Icon from '../../ui/Icon.vue'
import ActivityRow from '../history/ActivityRow.vue'
import CategoryBadge from '../categories/CategoryBadge.vue'

const route = useRoute(), router = useRouter(), now = useNow()
const zone = computed(() => current.value.preferences.timeZone)
const today = computed(() => dateKey(now.value, zone.value))
const anchor = computed(() => validDay(route.query.date, zone.value) || today.value)
const review = computed(() => weeklyReview(current.value, anchor.value))
const peak = computed(() => Math.max(1, ...review.value.days.map(day => day.minutes)))
const eventPage = computed(() => typeof route.query.events === 'string' && /^[1-9]\d{0,5}$/.test(route.query.events) ? Number(route.query.events) : 0)
function eventPages(pages: number) {
  return router.replace({ name: 'weekly', query: { ...route.query, events: pages ? String(pages) : undefined } })
}
function openWeek(date?: string) {
  return router.push({ name: 'weekly', query: date ? { date } : {} })
}
function shiftWeek(direction: number) {
  // Keep the same weekday if it exists; some zones skip a whole date.
  const candidate = shiftDate(anchor.value, direction * 7)
  return openWeek(validDay(candidate, zone.value) || shiftDate(candidate, 1))
}
function changeDate(event: Event) {
  const input = event.target as HTMLInputElement
  const date = validDay(input.value, zone.value)
  if (date) void openWeek(date)
  else input.value = anchor.value
}
</script>
<template>
  <PageHeader :title="t('weekly.title')" back="/" :subtitle="calendarDate(review.first, { year: 'numeric' }) + ' — ' + calendarDate(review.last, { year: 'numeric' })">
    <div class="cluster week-controls">
      <RouterLink :to="{ name: 'monthly', query: { month: anchor.slice(0, 7), week: anchor, events: route.query.events } }" class="text-link">{{ t('monthly.title') }}</RouterLink>
      <UiButton icon :aria-label="t('weekly.previous')" @click="shiftWeek(-1)"><Icon name="previous" :size="16" /></UiButton>
      <label class="field"><span class="sr-only">{{ t('form.date') }}</span><input type="date" class="input" :value="anchor" @change="changeDate" /></label>
      <UiButton icon :aria-label="t('weekly.next')" @click="shiftWeek(1)"><Icon name="next" :size="16" /></UiButton>
      <UiButton variant="ghost" @click="openWeek()">{{ t('weekly.current') }}</UiButton>
    </div>
  </PageHeader>
  <div class="stack">
    <div class="stats-grid">
      <section class="panel stat"><div><p class="stat-label">{{ t('stats.recorded') }}</p><strong class="stat-value">{{ duration(review.minutes) }}</strong></div><Icon name="time" /></section>
      <section class="panel stat"><div><p class="stat-label">{{ t('history.log') }}</p><strong class="stat-value">{{ review.logs }}</strong></div><Icon name="log" /></section>
      <section class="panel stat"><div><p class="stat-label">{{ t('history.todo') }}</p><strong class="stat-value">{{ review.todos }}</strong></div><Icon name="todos" /></section>
    </div>
    <Panel :title="t('weekly.days')">
      <div class="panel-body stack">
        <div class="week-days"><template v-for="day in review.days" :key="day.date">
          <RouterLink v-if="day.exists" class="week-day" :to="{ name: 'time', query: { date: day.date, week: anchor } }">
            <span>{{ calendarDate(day.date, { weekday: 'short', month: 'numeric' }) }}<small v-if="day.logs || day.todos" class="day-events">{{ t('weekly.counts', { logs: day.logs, todos: day.todos }) }}</small></span>
            <span class="week-track" aria-hidden="true"><i :style="{ width: (day.minutes / peak * 100) + '%' }" /></span>
            <strong>{{ duration(day.minutes) }}</strong><Icon name="next" :size="15" />
          </RouterLink>
          <p v-else class="small muted skipped-day">{{ calendarDate(day.date) }} · {{ t('weekly.skipped') }}</p>
        </template></div>
        <p class="small muted">{{ t('weekly.timeHelp') }} <span v-if="review.reference">{{ t('weekly.reference', { value: duration(review.reference) }) }}</span></p>
      </div>
    </Panel>
    <Panel v-if="review.events.length" :title="t('weekly.events')">
      <template #actions><UiButton variant="ghost" :aria-expanded="Boolean(eventPage)" @click="eventPages(eventPage ? 0 : 1)">{{ t(eventPage ? 'weekly.hide' : 'weekly.show') }}</UiButton></template>
      <template v-if="eventPage">
        <ActivityRow v-for="entry in review.events.slice(0, eventPage * 20)" :key="entry.source + ':' + entry.id" :entry="entry" :origin="{ from: 'weekly', date: anchor, events: String(eventPage) }" show-date />
        <UiButton v-if="eventPage * 20 < review.events.length" @click="eventPages(eventPage + 1)">{{ t('history.more') }}</UiButton>
      </template>
    </Panel>
    <Panel :title="t('weekly.categories')"><div class="panel-body stack">
      <div v-for="item in review.categories" :key="item.category.id" class="category-row"><CategoryBadge :category-id="item.category.id" /><strong>{{ duration(item.minutes) }}</strong></div>
      <p class="small muted">{{ t(review.categories.length ? 'weekly.categoryHelp' : 'weekly.empty') }}</p>
    </div></Panel>
  </div>
</template>
<style scoped>
.week-controls { gap: .35rem; }
.week-days { display: grid; grid-template-columns: minmax(4.5rem, auto) minmax(1rem, 1fr) auto 1rem; column-gap: .65rem; row-gap: .6rem; }
.week-day, .skipped-day { grid-column: 1 / -1; }
.week-day { display: grid; grid-template-columns: subgrid; align-items: center; gap: .65rem; color: var(--ink); text-decoration: none; min-height: 2.6rem; }
.category-row > :first-child { justify-self: start; }
.week-day:hover, .week-day:focus-visible { color: var(--accent); }
.day-events { display: block; color: var(--muted); font-size: .75rem; }
.week-day strong { text-align: end; font-variant-numeric: tabular-nums; }
.week-track { display: block; height: .5rem; background: var(--subtle); border-radius: 100px; overflow: hidden; }
.week-track i { height: 100%; display: block; background: var(--accent); border-radius: inherit; }
</style>
