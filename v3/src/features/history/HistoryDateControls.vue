<script setup lang="ts">
import { computed } from 'vue'
import { current } from '../../application/runtime'
import { calendarWeek, shiftDate } from '../../domain/calendar-week'
import { dateKey } from '../../domain/time'
import { t } from '../../i18n'
import { useNow } from '../../ui/useNow'

defineProps<{ since: string; until: string }>()
const emit = defineEmits<{ change: [range: { since: string; until: string }] }>()
const now = useNow()
const today = computed(() => dateKey(now.value, current.value.preferences.timeZone))
const presets = computed(() => {
  const { timeZone, weekStartsOn } = current.value.preferences
  return [
    { label: 'history.allDates', since: '', until: '' },
    ...[{ label: 'weekly.current', anchor: today.value }, { label: 'history.lastWeek', anchor: shiftDate(today.value, -7) }].map(({ label, anchor }) => {
      const days = calendarWeek(anchor, weekStartsOn, timeZone).filter(day => day.bounds)
      return { label, since: days[0]!.date, until: days.at(-1)!.date }
    }),
  ]
})
</script>
<template>
  <div class="history-dates">
    <div class="date-inputs">
      <label class="field"><span>{{ t('history.since') }}</span>
        <input type="date" class="input" :value="since" @change="emit('change', { since: ($event.target as HTMLInputElement).value, until })">
      </label>
      <label class="field"><span>{{ t('history.until') }}</span>
        <input type="date" class="input" :value="until" @change="emit('change', { since, until: ($event.target as HTMLInputElement).value })">
      </label>
    </div>
    <div class="filter-tabs" role="group" :aria-label="t('history.range')">
      <button v-for="item in presets" :key="item.label" class="filter-tab" type="button"
        :aria-pressed="since === item.since && until === item.until" @click="emit('change', { since: item.since, until: item.until })">{{ t(item.label) }}</button>
    </div>
  </div>
</template>
<style scoped>
.history-dates { display: flex; flex-wrap: wrap; align-items: end; gap: .75rem 1rem; }
.date-inputs { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .65rem; max-width: 100%; }
.date-inputs .field, .date-inputs input { margin: 0; min-width: 0; }
@media (max-width: 480px) { .date-inputs { width: 100%; } }
</style>
