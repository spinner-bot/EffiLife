<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, type LocationQueryRaw } from 'vue-router'
import type { Activity } from '../../domain/activity-history'
import { current } from '../../application/runtime'
import { t, calendarDate, duration, clock } from '../../i18n'
import { dateKey } from '../../domain/time'
import CategoryBadge from '../categories/CategoryBadge.vue'
import Icon from '../../ui/Icon.vue'
import { activityTarget } from './history-route'

const props = defineProps<{ entry: Activity; origin?: LocationQueryRaw; today?: string; showDate?: boolean }>()
const timeLabel = computed(() => {
  const day = props.today || props.showDate ? dateKey(props.entry.at, current.value.preferences.timeZone) : ''
  const prefix = day && day !== props.today ? calendarDate(day) : ''
  if (props.entry.precision === 'date') return prefix
  const value = clock(props.entry.at, current.value.preferences.timeZone)
  const time = props.entry.precision === 'hour' ? t('common.approxHour', { hour: value.split(':')[0]! }) : value
  return [prefix, time].filter(Boolean).join(' · ')
})
</script>
<template>
  <RouterLink class="list-row activity-row" :to="activityTarget(entry, origin)">
    <span class="row-mark"><Icon :name="entry.source === 'record' ? 'time' : entry.source === 'todo' ? 'todos' : 'log'" :size="18" /></span>
    <div class="grow">
      <p class="row-title"><CategoryBadge v-if="entry.categoryId" :category-id="entry.categoryId" /> <span>{{ entry.title }}</span></p>
      <div class="row-detail">
        <strong v-if="timeLabel">{{ timeLabel }}</strong>
        <span>{{ entry.minutes === undefined ? t('history.' + entry.source) : duration(entry.minutes) }}</span>
        <span v-if="entry.timing === 'confirmed-reference'">{{ t('record.estimated') }}</span>
        <span v-if="!today && entry.context.length">{{ entry.context.join(' · ') }}</span>
      </div>
      <p v-if="!today && entry.content && entry.content !== entry.title" class="activity-note">{{ entry.content }}</p>
      <p v-if="!today && entry.logContent" class="activity-note">{{ entry.logContent }}</p>
    </div>
    <Icon name="next" :size="16" />
  </RouterLink>
</template>
<style scoped>
.activity-row { color: var(--ink); text-decoration: none; }
.activity-row:hover, .activity-row:focus-visible { background: var(--subtle); }
.activity-row .grow { min-width: 0; }
.activity-note { color: var(--muted); font-size: .85rem; margin: .35rem 0 0; overflow-wrap: anywhere; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
</style>
