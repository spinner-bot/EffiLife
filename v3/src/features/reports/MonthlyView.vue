<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import { adjacentMonth, validMonth } from '../../domain/calendar-month'
import { dateKey, validDay } from '../../domain/time'
import { monthlyReview } from '../../domain/weekly-review'
import { calendarDate, currentLocale, exactDuration, t } from '../../i18n'
import { useNow } from '../../ui/useNow'
import PageHeader from '../../ui/PageHeader.vue'
import UiButton from '../../ui/UiButton.vue'
import Panel from '../../ui/Panel.vue'
import Icon from '../../ui/Icon.vue'
import CategoryBadge from '../categories/CategoryBadge.vue'
import { useActivityReturn } from '../history/history-route'

const route = useRoute(), router = useRouter(), now = useNow()
const today = computed(() => dateKey(now.value, current.value.preferences.timeZone))
const month = computed(() => validMonth(route.query.month) || today.value.slice(0, 7))
const report = computed(() => monthlyReview(current.value, month.value))
const previous = computed(() => adjacentMonth(month.value, -1)), next = computed(() => adjacentMonth(month.value, 1))
const back = computed(() => {
  const week = validDay(route.query.week, current.value.preferences.timeZone)
  return week ? { name: 'weekly', query: { date: week, events: route.query.events } } : { name: 'home' }
})
const firstColumn = computed(() => (new Date(report.value.first + 'T12:00:00Z').getUTCDay() - current.value.preferences.weekStartsOn + 7) % 7 + 1)
const peak = computed(() => Math.max(1, ...report.value.days.map(day => day.minutes)))
const title = computed(() => new Intl.DateTimeFormat(currentLocale.value, { year: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(report.value.first + 'T12:00:00Z')))
const weekdays = computed(() => {
  const format = new Intl.DateTimeFormat(currentLocale.value, { weekday: 'short', timeZone: 'UTC' })
  // 7 January 2024 was a Sunday.
  return Array.from({ length: 7 }, (_, offset) => format.format(Date.UTC(2024, 0, 7 + current.value.preferences.weekStartsOn + offset)))
})
function selectMonth(value?: string) {
  return router.push({ name: 'monthly', query: { ...route.query, month: value } })
}
function changeMonth(event: Event) {
  const input = event.target as HTMLInputElement
  const selected = validMonth(input.value)
  if (selected) void selectMonth(selected)
  else input.value = month.value
}
function compactTime(minutes: number) {
  if (minutes < 1) return [t('monthly.underMinute')]
  const rounded = Math.round(minutes), hours = Math.floor(rounded / 60), rest = rounded % 60
  return [hours && t('monthly.shortHours', { value: hours }), rest && t('monthly.shortMinutes', { value: rest })].filter(Boolean)
}
function dayTarget(date: string) {
  const origin = router.resolve({ name: 'monthly', query: { ...route.query, month: month.value }, hash: '#month-day-' + date }).fullPath
  return { name: 'time', query: { date, report: origin } }
}
useActivityReturn('month-day')
</script>
<template>
  <PageHeader :title="t('monthly.title')" :subtitle="title" :back="back">
    <div class="cluster month-controls">
      <UiButton icon :disabled="!previous" :aria-label="t('monthly.previous')" @click="selectMonth(previous)"><Icon name="previous" :size="16" /></UiButton>
      <label class="field"><span class="sr-only">{{ t('monthly.month') }}</span><input type="month" class="input" min="0001-01" max="9999-12" :value="month" @change="changeMonth" /></label>
      <UiButton icon :disabled="!next" :aria-label="t('monthly.next')" @click="selectMonth(next)"><Icon name="next" :size="16" /></UiButton>
      <UiButton variant="ghost" @click="selectMonth()">{{ t('monthly.current') }}</UiButton>
    </div>
  </PageHeader>
  <div class="stack">
    <div class="stats-grid">
      <section class="panel stat"><div><p class="stat-label">{{ t('stats.recorded') }}</p><strong class="stat-value">{{ exactDuration(report.minutes) }}</strong></div><Icon name="time" /></section>
      <section class="panel stat"><div><p class="stat-label">{{ t('history.log') }}</p><strong class="stat-value">{{ report.logs }}</strong></div><Icon name="log" /></section>
      <section class="panel stat"><div><p class="stat-label">{{ t('history.todo') }}</p><strong class="stat-value">{{ report.todos }}</strong></div><Icon name="done" /></section>
    </div>
    <Panel :title="t('monthly.days')">
      <div class="panel-body month-body">
        <div class="month-calendar">
          <span v-for="weekday in weekdays" :key="weekday" class="weekday" aria-hidden="true">{{ weekday }}</span>
          <div v-for="(day, index) in report.days" :key="day.date" :data-date="day.date" :style="{ gridColumnStart: index === 0 ? firstColumn : undefined }">
            <RouterLink v-if="day.exists" :id="'month-day-' + day.date" :to="dayTarget(day.date)" class="month-day"
              :aria-current="day.date === today ? 'date' : undefined"
              :aria-label="calendarDate(day.date, { year: 'numeric' }) + ' · ' + exactDuration(day.minutes) + ' · ' + t('weekly.counts', { logs: day.logs, todos: day.todos })">
              <span class="day-top"><strong>{{ Number(day.date.slice(-2)) }}</strong><span class="day-marks"><Icon v-if="day.logs" name="log" :size="12" /><Icon v-if="day.todos" name="done" :size="12" /></span></span>
              <small v-if="day.minutes" class="calendar-time" :title="exactDuration(day.minutes)"><span v-for="unit in compactTime(day.minutes)" :key="unit">{{ unit }}</span></small>
              <i v-if="day.minutes" class="day-bar" :style="{ width: (100 * day.minutes / peak) + '%' }" aria-hidden="true"></i>
            </RouterLink>
            <span v-else class="month-day skipped" :title="t('weekly.skipped')">{{ Number(day.date.slice(-2)) }}<span class="sr-only">{{ t('weekly.skipped') }}</span></span>
          </div>
        </div>
        <div class="cluster small muted month-legend"><span><Icon name="log" :size="14" />{{ t('monthly.logDays') }}</span><span><Icon name="done" :size="14" />{{ t('monthly.todoDays') }}</span></div>
        <p class="small muted">{{ t('weekly.timeHelp') }} <span v-if="report.reference">{{ t('weekly.reference', { value: exactDuration(report.reference) }) }}</span></p>
      </div>
    </Panel>
    <Panel :title="t('monthly.categories')"><div class="panel-body stack">
      <div v-for="entry in report.categories" :key="entry.category.id" class="category-row"><CategoryBadge :category-id="entry.category.id" /><strong>{{ exactDuration(entry.minutes) }}</strong></div>
      <p class="small muted">{{ t(report.categories.length ? 'weekly.categoryHelp' : 'monthly.empty') }}</p>
    </div></Panel>
  </div>
</template>
<style scoped>
.month-controls { gap: .3rem; }.month-controls .field { margin: 0; }
.month-calendar { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: .35rem; }
.weekday { text-align: center; color: var(--muted); font-size: .78rem; padding-bottom: .4rem; }
.month-day { display: flex; flex-direction: column; height: 100%; box-sizing: border-box; min-height: 4.4rem; padding: .45rem .55rem; gap: .2rem; border: 1px solid var(--line); border-radius: var(--radius-sm); color: var(--ink); text-decoration: none; }
.month-day:hover, .month-day:focus-visible, .month-day[aria-current] { border-color: var(--accent); background: var(--subtle); }
.month-day small { color: var(--muted); font-variant-numeric: tabular-nums; line-height: 1.2; }
.calendar-time { display: flex; flex-wrap: wrap; gap: 0 .18rem; }
.calendar-time span { white-space: nowrap; }
.day-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .1rem; }
.day-marks, .month-legend span { display: inline-flex; align-items: center; gap: .3rem; }
.day-marks, .month-legend svg { color: var(--accent); }
.day-bar { display: block; margin-top: auto; min-width: 2px; height: 3px; background: var(--accent); border-radius: 3px; }
.skipped { color: var(--muted); text-decoration: line-through; border-style: dashed; }
.month-legend { margin: .9rem 0 .5rem; }
.category-row > :first-child { justify-self: start; }
@media(max-width:600px) {
  .month-body { padding-inline: .5rem; }
  .month-calendar { gap: .18rem; }
  .month-day { padding: .25rem; min-height: 3.7rem; scroll-margin-bottom: calc(76px + env(safe-area-inset-bottom)); }
  .month-day small { font-size: .65rem; }
  .day-marks { gap: .04rem; }
}
</style>
