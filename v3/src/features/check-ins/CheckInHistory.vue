<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { current } from '../../application/runtime'
import { goalKey, previousCheckInWeeks } from '../../domain/check-ins'
import type { CheckInGoal } from '../../domain/models'
import { calendarDate, t } from '../../i18n'
import Icon from '../../ui/Icon.vue'
import UiButton from '../../ui/UiButton.vue'

const props = defineProps<{ goal: CheckInGoal; label: string; anchor: string; today: string }>()
const route = useRoute(), router = useRouter()
const key = computed(() => goalKey(props.goal.kind, props.goal.targetId))
const open = computed(() => route.query.trend === key.value)
const weeks = computed(() => open.value ? previousCheckInWeeks(current.value, props.goal, props.anchor > props.today ? props.today : props.anchor) : [])
const met = computed(() => weeks.value.filter(week => week.count >= props.goal.daysPerWeek).length)
function toggle() {
  return router.replace({ name: 'checkins', query: { ...route.query, trend: open.value ? undefined : key.value } })
}
</script>
<template>
  <div class="habit-history">
    <UiButton :id="'checkin-goal-' + key" variant="ghost" :aria-label="t('checkins.previousSix') + ' · ' + label" :aria-expanded="open"
      :aria-controls="open ? 'habit-history-' + key : undefined" @click="toggle">
      {{ t('checkins.previousSix') }}<Icon :name="open ? 'expand' : 'next'" :size="15" />
    </UiButton>
    <div v-if="open" :id="'habit-history-' + key" class="history-body">
      <p class="small muted">{{ t('checkins.historyHelp', { count: met, target: goal.daysPerWeek }) }}</p>
      <ul class="habit-weeks" :aria-label="t('checkins.historyWeeks')">
        <li v-for="week in weeks" :key="week.first">
          <RouterLink v-if="week.anchor" class="habit-week" :to="{ name: 'checkins', query: { date: week.anchor }, hash: '#checkin-goal-' + key }">
            <span>{{ calendarDate(week.first) }} – {{ calendarDate(week.last) }}</span>
            <span class="week-marks" aria-hidden="true"><i v-for="(credited, day) in week.credited" :key="day" :class="{ credited }" /></span>
            <strong>{{ t('checkins.count', { count: week.count, goal: goal.daysPerWeek }) }}</strong>
            <Icon name="next" :size="14" />
          </RouterLink>
          <span v-else class="small muted">{{ calendarDate(week.first) }} – {{ calendarDate(week.last) }}</span>
        </li>
      </ul>
    </div>
  </div>
</template>
<style scoped>
.habit-history { border-top: 1px solid var(--line); padding-top: var(--space-2); }
.history-body { display: grid; gap: var(--space-2); }
.habit-weeks { list-style: none; margin: 0; padding: 0; }
.habit-week { min-height: 44px; display: grid; align-items: center; grid-template-columns: minmax(0, 1fr) auto auto auto; gap: .6rem; padding: .4rem .2rem; color: var(--ink); text-decoration: none; font-size: var(--text-sm); border-radius: var(--radius-sm); }
.habit-week:hover, .habit-week:focus-visible { background: var(--subtle); }
.habit-week strong { font-variant-numeric: tabular-nums; }
.week-marks { display: flex; gap: 2px; }
.week-marks i { width: .35rem; height: .55rem; border-radius: 2px; background: var(--line); }
.week-marks .credited { background: var(--accent); }
@media (max-width: 400px) { .habit-week { gap: .35rem; } }
</style>
