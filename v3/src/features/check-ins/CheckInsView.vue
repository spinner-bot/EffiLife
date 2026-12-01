<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import type { CheckInGoal } from '../../domain/models'
import { checkInWeek, goalKey } from '../../domain/check-ins'
import { dateKey, validDay } from '../../domain/time'
import { shiftDate } from '../../domain/calendar-week'
import { current, dispatch } from '../../application/runtime'
import { t, calendarDate, categoryName, errorMessage } from '../../i18n'
import { useNow } from '../../ui/useNow'
import { openRecord, confirmAction, notify } from '../../ui/state'
import { activityTarget, useActivityReturn } from '../history/history-route'
import PageHeader from '../../ui/PageHeader.vue'
import UiButton from '../../ui/UiButton.vue'
import Panel from '../../ui/Panel.vue'
import EmptyState from '../../ui/EmptyState.vue'
import Icon from '../../ui/Icon.vue'
import ActionMenu from '../../ui/ActionMenu.vue'
import CheckInHistory from './CheckInHistory.vue'
import GoalEditor from './GoalEditor.vue'

const route = useRoute(), router = useRouter(), now = useNow()
const zone = computed(() => current.value.preferences.timeZone)
const today = computed(() => dateKey(now.value, zone.value))
const anchor = computed(() => validDay(route.query.date, zone.value) || today.value)
const week = computed(() => checkInWeek(current.value, anchor.value))
useActivityReturn('checkin-goal')
useActivityReturn('checkin-day')
function dayId(goal: CheckInGoal, date: string) { return 'checkin-day-' + goalKey(goal.kind, goal.targetId) + '-' + date }
const editing = ref<CheckInGoal>(), editorOpen = ref(false)
function edit(goal?: CheckInGoal) { editing.value = goal; editorOpen.value = true }
function name(goal: CheckInGoal) {
  if (goal.kind === 'category') return categoryName(current.value.categories.find(item => item.id === goal.targetId)!)
  return current.value.plans.find(plan => plan.id === goal.targetId)!.title
}
function archived(goal: CheckInGoal) {
  return goal.kind === 'plan' && Boolean(current.value.plans.find(plan => plan.id === goal.targetId)?.archivedAt)
}
function record(goal: CheckInGoal, date: string) {
  openRecord(goal.kind === 'plan' ? { planId: goal.targetId, date } : { categoryId: goal.targetId, date })
}
async function remove(goal: CheckInGoal) {
  if (!await confirmAction(t('checkins.remove'), t('checkins.removeHelp'))) return
  try { await dispatch({ type: 'removeCheckInGoal', kind: goal.kind, targetId: goal.targetId }) }
  catch (failure) { notify(errorMessage(failure), 'error') }
}
function menu(goal: CheckInGoal) {
  return [
    { label: t('checkins.edit'), icon: 'edit', action: () => edit(goal) },
    { label: t('common.delete'), icon: 'delete', danger: true, action: () => remove(goal) },
  ]
}
function moveWeek(direction: number) {
  const next = shiftDate(anchor.value, direction * 7)
  return router.push({ name: 'checkins', query: { date: validDay(next, zone.value) || shiftDate(next, 1) } })
}
</script>
<template>
  <PageHeader :title="t('checkins.title')" back="/" :subtitle="calendarDate(week.days[0]!.date, { year: 'numeric' }) + ' — ' + calendarDate(week.days[6]!.date)">
    <div class="cluster"><UiButton icon :aria-label="t('weekly.previous')" @click="moveWeek(-1)"><Icon name="previous" :size="16" /></UiButton><UiButton variant="ghost" @click="router.push({ name: 'checkins' })">{{ t('weekly.current') }}</UiButton><UiButton icon :aria-label="t('weekly.next')" @click="moveWeek(1)"><Icon name="next" :size="16" /></UiButton></div>
    <UiButton variant="primary" @click="edit()"><Icon name="plus" :size="16" />{{ t('checkins.add') }}</UiButton>
  </PageHeader>
  <div class="stack">
    <Panel v-for="row in week.goals" :key="goalKey(row.goal.kind, row.goal.targetId)" :title="name(row.goal)" :subtitle="t(row.goal.kind === 'category' ? 'form.category' : 'nav.plans')">
      <template #actions><ActionMenu :items="menu(row.goal)" /></template>
      <div class="panel-body stack">
        <div class="cluster"><strong>{{ t('checkins.count', { count: row.count, goal: row.goal.daysPerWeek }) }}</strong><span v-if="row.count >= row.goal.daysPerWeek" class="badge success">{{ t('checkins.met') }}</span></div>
        <div class="checkin-week">
          <div v-for="(day, index) in week.days" :key="day.date" class="checkin-column">
            <span class="small muted">{{ t('weekday.' + ((index + current.preferences.weekStartsOn) % 7 || 7)) }}</span>
            <RouterLink v-if="row.evidence[index]" :id="dayId(row.goal, day.date)" class="checkin-day credited" :to="activityTarget(row.evidence[index]!, { from: 'checkins', date: anchor, trend: route.query.trend, returnRow: dayId(row.goal, day.date) })" :aria-label="t('checkins.credit', { date: day.date, title: row.evidence[index]!.title })"><Icon name="check" :size="16" /></RouterLink>
            <button v-else :id="dayId(row.goal, day.date)" type="button" class="checkin-day" :aria-label="t('checkins.record', { date: day.date })" :disabled="!day.bounds || day.date > today || archived(row.goal)" @click="record(row.goal, day.date)">{{ Number(day.date.slice(-2)) }}</button>
          </div>
        </div>
        <CheckInHistory :goal="row.goal" :label="name(row.goal)" :anchor="anchor" :today="today" />
      </div>
    </Panel>
    <EmptyState v-if="!week.goals.length" icon="calendar" :title="t('checkins.empty')" :description="t('checkins.help')" />
  </div>
  <GoalEditor :goal="editing" :open="editorOpen" @close="editorOpen = false" />
</template>
<style scoped>
.checkin-week { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: .2rem; max-width: 40rem; }
.checkin-column { display: grid; justify-items: center; gap: .5rem; }
.checkin-day { width: min(100%, 2.7rem); min-height: 2.55rem; border-radius: .7rem; border: 1px solid var(--line); display: grid; place-items: center; background: var(--subtle); color: var(--ink); font: inherit; cursor: pointer; text-decoration: none; }
.checkin-day:disabled { opacity: .55; cursor: default; }
.credited { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
</style>
